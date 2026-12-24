import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: 'th',
  title: 'NemeowOwO',
  description: 'ผลงานและบทความของ fullstack developer ที่กำลังย้ายมาทำ DevSecOps',
  cleanUrls: true, // /about แทน /about.html
  appearance: false, // ใช้แค่โหมดสว่าง (พื้นขาว)
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/meow.png' }],
    // emoji: Google ส่งไฟล์แบบที่แต่ละ browser แสดงได้ (ไฟล์ที่โหลดมาเก็บเองขึ้นเป็นช่องว่างบน Chrome ใน Windows)
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=swap' }]
  ],

  themeConfig: {
    logo: '/meow.png',

    // VitePress สร้างไฟล์ข้อมูลค้นหาให้ ส่วนช่องค้นหาเป็นของเราเอง (theme/components/NavSearch.vue)
    // เก็บเนื้อหา (text) ไว้ด้วย เพื่อค้นแบบหาข้อความตรงๆ ซึ่งใช้กับภาษาไทยได้โดยไม่ต้องตัดคำ
    search: {
      provider: 'local',
      options: {
        miniSearch: {
          options: { storeFields: ['title', 'titles', 'text'] }
        }
      }
    },

    sidebar: [
      {
        text: 'เริ่มตรงนี้',
        items: [{ text: '👋 หน้าแรก', link: '/' }]
      },
      {
        text: 'ผลงาน',
        items: [
          { text: '🔑 repo-leak-scanner', link: '/projects/repo-leak-scanner' },
          { text: '🔒 headercheck', link: '/projects/headercheck' },
          { text: '🔗 shortlink', link: '/projects/shortlink' }
        ]
      },
      {
        text: 'บทความ',
        items: [
          { text: '💻 Dev', link: '/articles/dev' },
          { text: '🧰 Tools', link: '/articles/tools' }
        ]
      },
      {
        text: 'ติดต่อ',
        items: [{ text: '🐱 เกี่ยวกับฉัน', link: '/about' }]
      }
    ],

    outline: { level: [2, 3], label: 'ในหน้านี้' },
    docFooter: { prev: 'ก่อนหน้า', next: 'ถัดไป' },
    sidebarMenuLabel: 'เมนู',
    returnToTopLabel: 'กลับขึ้นบนสุด',
    notFound: {
      title: 'ไม่พบหน้านี้',
      quote: 'ลิงก์อาจพิมพ์ผิด หรือหน้านี้ถูกย้ายไปแล้ว',
      linkText: 'กลับหน้าแรก'
    },

    // ไอคอน GitHub ข้างช่องค้นหา (แสดงทุกขนาดจอ ตั้งไว้ใน style.css)
    socialLinks: [{ icon: 'github', link: 'https://github.com/nemeow0w0' }]
  },

  // ใช้ component ของเราแทนของ VitePress
  // https://vitepress.dev/guide/extending-default-theme#overriding-internal-components
  vite: {
    resolve: {
      alias: [
        // ช่องค้นหา
        {
          find: /^.*\/VPNavBarSearch\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/NavSearch.vue', import.meta.url))
        },
        // จอเล็ก: ปุ่ม ☰ ในแถบบน แทนแถบ "เมนู / ในหน้านี้"
        {
          find: /^.*\/VPLocalNav\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/MobileNav.vue', import.meta.url))
        }
      ]
    }
  }
})
