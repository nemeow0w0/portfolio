import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitepress'

// เว็บมี 2 ภาษา: อังกฤษเป็นหน้าหลักอยู่ที่ / (ไฟล์ใน docs/) ส่วนไทยอยู่ที่ /th/ (ไฟล์ใน docs/th/)
// ทั้ง 2 ภาษาใช้ชื่อไฟล์เดียวกัน ปุ่มสลับภาษาจะพาไปหน้าเดียวกันในอีกภาษา
// https://vitepress.dev/guide/i18n

// เมนูซ้ายภาษาอังกฤษ (ลิงก์แรกต้องเป็นหน้าแรก Breadcrumb ใช้ลิงก์นี้)
const sidebarEn = [
  {
    text: 'Start here',
    items: [{ text: '👋 Home', link: '/' }]
  },
  {
    text: 'Projects',
    items: [
      { text: '🔑 repo-leak-scanner', link: '/projects/repo-leak-scanner' },
      { text: '🔒 headercheck', link: '/projects/headercheck' },
      { text: '🔗 shortlink', link: '/projects/shortlink' }
    ]
  },
  {
    text: 'Articles',
    items: [
      { text: '💻 Dev', link: '/articles/dev' },
      { text: '🧰 Tools', link: '/articles/tools' }
    ]
  },
  {
    text: 'Contact',
    items: [{ text: '🐱 About me', link: '/about' }]
  }
]

// เมนูซ้ายภาษาไทย ลิงก์ขึ้นต้นด้วย /th/
const sidebarTh = [
  {
    text: 'เริ่มตรงนี้',
    items: [{ text: '👋 หน้าแรก', link: '/th/' }]
  },
  {
    text: 'ผลงาน',
    items: [
      { text: '🔑 repo-leak-scanner', link: '/th/projects/repo-leak-scanner' },
      { text: '🔒 headercheck', link: '/th/projects/headercheck' },
      { text: '🔗 shortlink', link: '/th/projects/shortlink' }
    ]
  },
  {
    text: 'บทความ',
    items: [
      { text: '💻 Dev', link: '/th/articles/dev' },
      { text: '🧰 Tools', link: '/th/articles/tools' }
    ]
  },
  {
    text: 'ติดต่อ',
    items: [{ text: '🐱 เกี่ยวกับฉัน', link: '/th/about' }]
  }
]

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: 'NemeowOwO',
  cleanUrls: true, // /about แทน /about.html
  appearance: false, // ใช้แค่โหมดสว่าง (พื้นขาว)
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/meow.png' }],
    // emoji: Google ส่งไฟล์แบบที่แต่ละ browser แสดงได้ (ไฟล์ที่โหลดมาเก็บเองขึ้นเป็นช่องว่างบน Chrome ใน Windows)
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=swap' }]
  ],

  // ค่าที่ต่างกันในแต่ละภาษา (themeConfig ตรงนี้จะรวมกับ themeConfig ด้านล่าง)
  locales: {
    root: {
      label: 'English',
      lang: 'en',
      description: 'Projects and notes from a developer moving into DevSecOps',
      themeConfig: {
        sidebar: sidebarEn,
        outline: { level: [2, 3], label: 'On this page' },
        docFooter: { prev: 'Previous', next: 'Next' },
        sidebarMenuLabel: 'Menu',
        returnToTopLabel: 'Back to top',
        notFound: {
          title: 'PAGE NOT FOUND',
          quote: 'The link may have a typo, or this page has moved.',
          linkText: 'Back to home'
        }
      }
    },
    th: {
      label: 'ไทย',
      lang: 'th',
      link: '/th/',
      description: 'ผลงานและบทความของ developer ที่กำลังย้ายมาทำ DevSecOps',
      themeConfig: {
        sidebar: sidebarTh,
        outline: { level: [2, 3], label: 'ในหน้านี้' },
        docFooter: { prev: 'ก่อนหน้า', next: 'ถัดไป' },
        sidebarMenuLabel: 'เมนู',
        returnToTopLabel: 'กลับขึ้นบนสุด',
        notFound: {
          title: 'ไม่พบหน้านี้',
          quote: 'ลิงก์อาจพิมพ์ผิด หรือหน้านี้ถูกย้ายไปแล้ว',
          linkText: 'กลับหน้าแรก'
        }
      }
    }
  },

  // ค่าที่เหมือนกันทั้ง 2 ภาษา
  themeConfig: {
    logo: '/meow.png',

    // VitePress สร้างไฟล์ข้อมูลค้นหาแยกตามภาษาให้ ส่วนช่องค้นหาเป็นของเราเอง (theme/components/NavSearch.vue)
    // เก็บเนื้อหา (text) ไว้ด้วย เพื่อค้นแบบหาข้อความตรงๆ ซึ่งใช้กับภาษาไทยได้โดยไม่ต้องตัดคำ
    search: {
      provider: 'local',
      options: {
        miniSearch: {
          options: { storeFields: ['title', 'titles', 'text'] }
        }
      }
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
        // ปุ่มสลับภาษา TH / EN ข้างไอคอน GitHub (ของเดิมโผล่เฉพาะจอกว้าง 1280px ขึ้นไป)
        {
          find: /^.*\/VPNavBarTranslations\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/LangSwitch.vue', import.meta.url))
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
