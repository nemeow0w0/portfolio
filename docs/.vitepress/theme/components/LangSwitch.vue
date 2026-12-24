<script setup>
// ปุ่มสลับภาษา ข้างไอคอน GitHub แสดงทุกขนาดจอ
// กดแล้วไปหน้าเดียวกันในอีกภาษา เช่น /projects/shortlink ↔ /th/projects/shortlink
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { useText } from '../i18n'

const { page, localeIndex } = useData()
const t = useText()

const target = computed(() => {
  // หน้าไทยอยู่ใน docs/th/ หน้าอังกฤษอยู่ใน docs/ และใช้ชื่อไฟล์เดียวกัน
  const rel = page.value.relativePath
  const other = localeIndex.value === 'th' ? rel.replace(/^th\//, '') : 'th/' + rel
  return withBase('/' + other.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, ''))
})
</script>

<template>
  <a class="LangSwitch" :href="target" :hreflang="t.switchLang" :aria-label="t.switchLabel" :title="t.switchLabel">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
    </svg>
    <span :lang="t.switchLang">{{ t.switchText }}</span>
  </a>
</template>

<style scoped>
.LangSwitch {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  margin-left: 8px;
  padding: 0 8px;
  border-radius: 8px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.2s;
}

.LangSwitch:hover {
  color: var(--vp-c-brand-1);
}

svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
}

/* มือถือ: ชิดกันขึ้นอีกนิด */
@media (max-width: 767px) {
  .LangSwitch {
    margin-left: 4px;
    padding: 0 6px;
  }
}

/* จอแคบ: เหลือแค่ตัวอักษร TH / EN ไม่ให้ไอคอน GitHub ล้นจอ */
@media (max-width: 400px) {
  svg {
    display: none;
  }
}
</style>
