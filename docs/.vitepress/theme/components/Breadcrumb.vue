<script setup>
// แถบนำทางเหนือชื่อหน้า เช่น 👋 หน้าแรก › ผลงาน (ดึงจากเมนูซ้ายใน config.mjs)
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { theme, page } = useData()

const trail = computed(() => {
  const path = '/' + page.value.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
  if (path === '/') return null

  const groups = theme.value.sidebar || []
  const home = groups.flatMap((g) => g.items || []).find((item) => item.link === '/')
  const group = groups.find((g) => (g.items || []).some((item) => item.link === path))
  if (!group) return null

  return { home: home?.text || 'หน้าแรก', group: group.text }
})
</script>

<template>
  <nav v-if="trail" class="Breadcrumb" aria-label="เส้นทาง">
    <a :href="withBase('/')">{{ trail.home }}</a>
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
