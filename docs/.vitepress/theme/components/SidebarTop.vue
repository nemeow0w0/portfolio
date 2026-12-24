<script setup>
// โลโก้ + ชื่อเว็บ บนสุดของเมนูด้านข้าง (แสดงเฉพาะจอเล็ก เพราะจอใหญ่มีอยู่ในแถบบนแล้ว)
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { site, theme, localeIndex } = useData()

// หน้าแรกของภาษาที่เปิดอยู่: อังกฤษ = / ไทย = /th/
const home = computed(() => site.value.locales[localeIndex.value]?.link || '/')
</script>

<template>
  <a class="SidebarTop" :href="withBase(home)">
    <img v-if="theme.logo" :src="withBase(theme.logo)" alt="" width="32" height="32" />
    <span>{{ site.title }}</span>
  </a>
</template>

<style scoped>
.SidebarTop {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 20px;
  color: var(--vp-c-text-1);
  font-size: 18px;
  font-weight: 700;
  text-decoration: none;
}

.SidebarTop img {
  width: 32px;
  height: 32px;
}

@media (min-width: 960px) {
  .SidebarTop {
    display: none;
  }
}
</style>
