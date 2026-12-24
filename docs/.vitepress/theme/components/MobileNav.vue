<script setup>
// ใช้แทนแถบ "เมนู / ในหน้านี้" ของ VitePress (VPLocalNav) บนจอเล็ก
// - ปุ่ม ☰ อยู่ซ้ายสุดของแถบบน กดแล้วเปิดเมนูด้านข้าง
// - ปุ่ม ✕ ลอยอยู่ขวามือของเมนูตอนเปิด
// Layout ของ VitePress ส่ง open มาให้ และรอฟัง open-menu อยู่แล้ว
import { useSidebar } from 'vitepress/theme'
import { useText } from '../i18n'

defineProps({ open: Boolean })
const emit = defineEmits(['open-menu'])

const { hasSidebar } = useSidebar()
const t = useText()

// Layout ไม่ได้ส่งฟังก์ชันปิดมาให้ จึงปิดด้วยการกดพื้นหลังมืด ซึ่ง VitePress ปิดเมนูให้อยู่แล้ว
function close() {
  document.querySelector('.VPBackdrop')?.click()
}
</script>

<template>
  <div v-if="hasSidebar" class="MobileNav">
    <button
      class="menu"
      type="button"
      :aria-label="t.openMenu"
      aria-controls="VPSidebarNav"
      :aria-expanded="open"
      @click="emit('open-menu')"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
    </button>

    <Transition name="fade">
      <button v-if="open" class="close" type="button" :aria-label="t.closeMenu" @click="close">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
    </Transition>
  </div>
</template>

<style scoped>
button {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--vp-c-text-1);
}

svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

.menu {
  position: fixed;
  top: 0;
  left: 12px;
  z-index: calc(var(--vp-z-index-nav) + 1);
  width: 40px;
  height: var(--vp-nav-height);
}

/* วางไว้ขวามือของเมนู (เมนูกว้าง 100vw - 64px แต่ไม่เกิน 320px) */
.close {
  position: fixed;
  top: 12px;
  left: calc(min(100vw - 64px, 320px) + 10px);
  z-index: calc(var(--vp-z-index-sidebar) + 1);
  width: 44px;
  height: 44px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background-color: var(--vp-c-bg);
  box-shadow: var(--vp-shadow-2);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (min-width: 960px) {
  .MobileNav {
    display: none;
  }
}
</style>
