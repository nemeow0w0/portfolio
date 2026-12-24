// ข้อความใน component ที่เราเขียนเอง (ช่องค้นหา ปุ่มเมนู ปุ่มสลับภาษา) แยกตามภาษาของหน้า
// ข้อความของ VitePress เอง (เมนูซ้าย, ก่อนหน้า/ถัดไป ฯลฯ) อยู่ใน config.mjs หัวข้อ locales
import { computed } from 'vue'
import { useData } from 'vitepress'

const text = {
  en: {
    search: 'Search',
    searchPlaceholder: 'Search...',
    searchLabel: 'Search this site',
    resultCount: (n) => (n === 1 ? '1 result' : `${n} results`),
    resultsLabel: 'Search results',
    noResults: 'No results for this word',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    breadcrumb: 'Breadcrumb',
    // ปุ่มสลับภาษา: บอกภาษาที่จะไป
    switchText: 'TH',
    switchLabel: 'อ่านภาษาไทย',
    switchLang: 'th'
  },
  th: {
    search: 'ค้นหา',
    searchPlaceholder: 'ค้นหา...',
    searchLabel: 'ค้นหาในเว็บ',
    resultCount: (n) => `${n} รายการ`,
    resultsLabel: 'ผลการค้นหา',
    noResults: 'ไม่เจอคำนี้ในเว็บ',
    openMenu: 'เปิดเมนู',
    closeMenu: 'ปิดเมนู',
    breadcrumb: 'เส้นทาง',
    switchText: 'EN',
    switchLabel: 'Read in English',
    switchLang: 'en'
  }
}

export function useText() {
  const { localeIndex } = useData()
  return computed(() => (localeIndex.value === 'th' ? text.th : text.en))
}
