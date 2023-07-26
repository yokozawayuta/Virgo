import { createI18n } from 'vue-i18n'

import { boot } from 'quasar/wrappers'

import messages from 'src/i18n'

const mi18n = createI18n({
  locale: 'ja',
  globalInjection: true,
  messages
})
export default boot(({ app }) => {
  // Set i18n instance on app
  app.use(mi18n)
})
const $t = mi18n.global.t
export { $t }
