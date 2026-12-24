<script setup>
// แถบนำทางเหนือชื่อหน้า เช่น 👋 Home › Projects (ดึงจากเมนูซ้ายของภาษานั้นใน config.mjs)
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { useText } from '../i18n'

const { theme, page } = useData()
const t = useText()

const trail = computed(() => {
  const path = '/' + page.value.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
  const groups = theme.value.sidebar || []

  // ลิงก์แรกของเมนู = หน้าแรกของภาษานั้น (/ หรือ /th/) ถ้าอยู่หน้าแรกอยู่แล้วก็ไม่ต้องแสดง
  const home = groups[0]?.items?.[0]
  if (!home || path === home.link) return null

  const group = groups.find((g) => (g.items || []).some((item) => item.link === path))
  if (!group) return null

  return { home, group: group.text }
})
</script>

<template>
  <nav v-if="trail" class="Breadcrumb" :aria-label="t.breadcrumb">
    <a :href="withBase(trail.home.link)">{{ trail.home.text }}</a>
    <span class="sep" aria-hidden="true">›</span>
    <span>{{ trail.group }}</span>
  </nav>
</template>

<style scoped>
.Breadcrumb {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 16px;
  color: var(--vp-c-brand-1);
  font-size: 14px;
  font-weight: 500;
}

.Breadcrumb a {
  color: inherit;
  text-decoration: none;
}

.Breadcrumb a:hover {
  text-decoration: underline;
}

.sep {
  color: var(--vp-c-text-2);
}
</style>
