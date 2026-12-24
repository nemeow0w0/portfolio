<script setup>
// ช่องค้นหาบนแถบบน: พิมพ์แล้วผลขึ้นเป็นกล่องใต้ช่องค้นหา
// ค้นแบบหาข้อความตรงๆ (ไม่ตัดคำ) จึงเจอคำไทยที่อยู่กลางประโยคได้
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useData, useRouter } from 'vitepress'
import localSearchIndex from '@localSearchIndex'
import { useText } from '../i18n'

const { theme, localeIndex } = useData()
const router = useRouter()
const t = useText()

const root = ref(null)
const input = ref(null)
const query = ref('')
const open = ref(false)
const expanded = ref(false) // จอเล็ก: กดไอคอนแล้วช่องค้นหาถึงจะโผล่
const active = ref(0)
const docs = shallowRef([])

// ข้อมูลค้นหาแยกตามภาษา (หน้าอังกฤษค้นเฉพาะหน้าอังกฤษ หน้าไทยค้นเฉพาะหน้าไทย)
async function loadIndex() {
  if (docs.value.length) return
  const locale = localeIndex.value
  const mod = await localSearchIndex[locale]?.()
  if (!mod || locale !== localeIndex.value) return // ระหว่างรอโหลด ผู้ใช้สลับภาษาไปแล้ว
  const data = JSON.parse(mod.default)
  docs.value = Object.entries(data.documentIds).map(([key, id]) => {
    const f = data.storedFields[key] || {}
    return {
      id,
      title: f.title || '',
      titles: f.titles || [],
      text: (f.text || '').replace(/\s+/g, ' ').trim()
    }
  })
}

// ชื่อกลุ่มในเมนูซ้ายของแต่ละหน้า เช่น /projects/headercheck → ผลงาน
const groupOf = computed(() => {
  const map = {}
  for (const group of theme.value.sidebar || []) {
    for (const item of group.items || []) map[item.link] = group.text
  }
  return map
})

const words = computed(() => query.value.trim().toLowerCase().split(/\s+/).filter(Boolean))

const results = computed(() => {
  const ws = words.value
  if (!ws.length) return []
  const out = []
  for (const d of docs.value) {
    const title = d.title.toLowerCase()
    const all = [title, d.titles.join(' ').toLowerCase(), d.text.toLowerCase()].join(' ')
    if (!ws.every((w) => all.includes(w))) continue
    const score = ws.reduce((s, w) => s + (title.includes(w) ? 4 : 0) + (d.text.toLowerCase().includes(w) ? 1 : 0), 0)
    out.push({ ...d, score })
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 20)
})

const showPanel = computed(() => open.value && words.value.length > 0)

watch(query, () => {
  active.value = 0
  open.value = true
})

// สลับภาษาแล้ว ล้างข้อมูลค้นหาของภาษาเดิมทิ้ง แล้วโหลดของภาษาใหม่
watch(localeIndex, () => {
  docs.value = []
  if (open.value) loadIndex()
})

function crumbs(r) {
  const group = groupOf.value[r.id.split('#')[0]]
  return [group, ...r.titles].filter(Boolean).join(' › ')
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

// ใส่แถบสีให้คำที่ค้น (escape ก่อน จึงไม่มี HTML จากเนื้อหาหลุดเข้ามา)
function highlight(s) {
  let html = escapeHtml(s)
  for (const w of words.value) {
    const pattern = escapeHtml(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    html = html.replace(new RegExp(pattern, 'gi'), (m) => `<mark>${m}</mark>`)
  }
  return html
}

function snippet(text) {
  const lower = text.toLowerCase()
  const hits = words.value.map((w) => lower.indexOf(w)).filter((i) => i >= 0)
  const start = hits.length ? Math.max(0, Math.min(...hits) - 30) : 0
  const cut = text.slice(start, start + 120)
  return (start > 0 ? '…' : '') + cut + (start + 120 < text.length ? '…' : '')
}

function focusInput() {
  expanded.value = true
  open.value = true
  loadIndex()
  input.value?.focus()
  nextTick(() => input.value?.focus()) // จอเล็ก: รอให้ช่องค้นหาโผล่ก่อน
}

function close() {
  open.value = false
  expanded.value = false
}

function go(r) {
  close()
  query.value = ''
  input.value?.blur()
  router.go(r.id)
}

function onKeydown(e) {
  const n = results.value.length
  if (e.key === 'ArrowDown' && n) {
    e.preventDefault()
    active.value = (active.value + 1) % n
  } else if (e.key === 'ArrowUp' && n) {
    e.preventDefault()
    active.value = (active.value - 1 + n) % n
  } else if (e.key === 'Enter' && n) {
    e.preventDefault()
    go(results.value[active.value])
  } else if (e.key === 'Escape') {
    close()
    input.value?.blur()
  }
}

function isTyping(e) {
  const el = e.target
  return el instanceof HTMLElement && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))
}

// Ctrl+K / ⌘K / "/" เปิดช่องค้นหา
// ใช้ e.code (ตำแหน่งปุ่ม) เพราะถ้าแป้นเป็นภาษาไทย e.key จะเป็น "า" ไม่ใช่ "k"
function onGlobalKeydown(e) {
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') {
    e.preventDefault()
    focusInput()
  } else if (e.key === '/' && !isTyping(e)) {
    e.preventDefault()
    focusInput()
  }
}

function onPointerDown(e) {
  if (root.value && !root.value.contains(e.target)) close()
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown)
  document.addEventListener('pointerdown', onPointerDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
  document.removeEventListener('pointerdown', onPointerDown)
})
</script>

<template>
  <div ref="root" class="NavSearch" :class="{ expanded }">
    <button class="open-btn" type="button" :aria-label="t.search" @click="focusInput">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
    </button>

    <div class="box">
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
      <input
        ref="input"
        v-model="query"
        type="text"
        :placeholder="t.searchPlaceholder"
        :aria-label="t.searchLabel"
        autocomplete="off"
        spellcheck="false"
        role="combobox"
        aria-controls="nav-search-results"
        :aria-expanded="showPanel"
        @focus="focusInput"
        @keydown="onKeydown"
      />
      <span v-if="words.length" class="count">{{ t.resultCount(results.length) }}</span>
      <span v-else class="keys" aria-hidden="true"><kbd>Ctrl</kbd><kbd>K</kbd></span>
    </div>

    <div v-if="showPanel" id="nav-search-results" class="panel" role="listbox" :aria-label="t.resultsLabel">
      <a
        v-for="(r, i) in results"
        :key="r.id"
        :href="r.id"
        class="result"
        :class="{ active: i === active }"
        role="option"
        :aria-selected="i === active"
        @mouseenter="active = i"
        @click.prevent="go(r)"
      >
        <span class="text">
          <span v-if="crumbs(r)" class="crumbs">{{ crumbs(r) }}</span>
          <span class="title" v-html="highlight(r.title)" />
          <span v-if="r.text" class="snippet" v-html="highlight(snippet(r.text))" />
        </span>
        <span class="chev" aria-hidden="true">›</span>
      </a>
      <p v-if="!results.length" class="empty">{{ t.noResults }}</p>
    </div>
  </div>
</template>

<style scoped>
.NavSearch {
  position: relative;
  display: flex;
  flex-grow: 1;
  justify-content: flex-end;
  align-items: center;
  padding-left: 32px;
}

svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

.open-btn {
  display: none;
  width: 44px;
  height: 44px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  color: var(--vp-c-text-1);
  transition: border-color 0.2s;
}

.open-btn:hover {
  border-color: var(--vp-c-brand-1);
}

.open-btn svg {
  width: 20px;
  height: 20px;
  margin: auto;
}

.box {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 280px;
  height: 44px;
  padding: 0 10px 0 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
  transition: border-color 0.2s;
}

.box:hover,
.box:focus-within {
  border-color: var(--vp-c-brand-1);
}

.icon {
  flex: none;
  width: 18px;
  height: 18px;
  color: var(--vp-c-text-2);
}

input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 15px;
}

input::placeholder {
  color: var(--vp-c-text-2);
}

.count {
  flex: none;
  color: var(--vp-c-text-2);
  font-size: 14px;
}

.keys {
  display: flex;
  gap: 4px;
}

kbd {
  padding: 0 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 5px;
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  line-height: 20px;
}

.panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 100;
  width: min(640px, calc(100vw - 32px));
  max-height: min(70vh, 560px);
  overflow-y: auto;
  padding: 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
  white-space: normal;
}

.result {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 10px;
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.result.active {
  background: var(--vp-c-default-soft);
}

.result .text {
  display: grid;
  flex: 1;
  min-width: 0;
  gap: 2px;
}

.crumbs {
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.title {
  font-size: 16px;
  font-weight: 700;
}

.snippet {
  overflow: hidden;
  color: var(--vp-c-text-2);
  font-size: 14px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.chev {
  flex: none;
  color: var(--vp-c-text-2);
  font-size: 20px;
}

.title :deep(mark),
.snippet :deep(mark) {
  border-radius: 3px;
  background: var(--vp-c-brand-soft);
  color: inherit;
}

.empty {
  margin: 0;
  padding: 16px;
  color: var(--vp-c-text-2);
}

/* จอเล็ก: เหลือแค่ไอคอน กดแล้วช่องค้นหาขยายเต็มแถบ */
@media (max-width: 767px) {
  .NavSearch {
    position: static;
    flex-grow: 0;
    padding-left: 0;
  }

  .open-btn {
    display: flex;
  }

  /* ตอนช่องค้นหาขยายเต็มแถบ ซ่อนปุ่มแว่นขยาย ไม่ให้กรอบโผล่ซ้อนอยู่ข้างหลัง */
  .NavSearch.expanded .open-btn {
    visibility: hidden;
  }

  .box {
    display: none;
  }

  .NavSearch.expanded .box {
    position: absolute;
    top: 10px;
    right: 16px;
    left: 16px;
    z-index: 101;
    display: flex;
    width: auto;
  }

  .keys {
    display: none;
  }

  .panel {
    top: 62px;
    right: 16px;
  }
}
</style>
