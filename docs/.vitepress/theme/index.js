// https://vitepress.dev/guide/extending-default-theme
import { h } from 'vue'
// theme-without-fonts = ไม่โหลดฟอนต์ Inter ที่ VitePress แถมมา เพราะเราใช้ Roboto แทน
import DefaultTheme from 'vitepress/theme-without-fonts'

// Roboto เก็บไว้ในเว็บเราเอง ส่วน emoji ดึงจาก Google Fonts (ดูที่ head ใน config.mjs)
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/700.css'

import './style.css'
import Breadcrumb from './components/Breadcrumb.vue'

export default {
  extends: DefaultTheme,
  // แทรกแถบนำทางไว้เหนือเนื้อหาของทุกหน้า
  Layout: () => h(DefaultTheme.Layout, null, { 'doc-before': () => h(Breadcrumb) })
}
