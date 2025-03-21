import { createI18n } from 'vue-i18n'

import messages from '@/i18n'

const i18n = createI18n({
  locale: 'ja',
  globalInjection: true,
  legacy: false, // Composition API 有効
  messages
})

const $t = i18n.global.t

export { i18n, $t }
