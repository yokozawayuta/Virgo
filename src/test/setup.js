// import { createI18n } from 'vue-i18n'
// import { createRouter, createWebHistory } from 'vue-router'

import { config } from '@vue/test-utils'

// import messages from '@/i18n'
import { _post } from '@/plugins/axios'
import { i18n } from '@/plugins/i18n'

// i18n をグローバル登録
// const i18n = createI18n({
//   locale: 'ja',
//   globalInjection: true,
//   legacy: false,
//   messages
// })

// router のモック（ルート定義不要）
// const router = createRouter({
//   history: createWebHistory(),
//   routes: []
// })

config.global.plugins = [i18n] // router
global._post = _post


// 任意：モックグローバルコンポーネント（Element Plus など）
config.global.stubs = [
  'el-form', 'el-form-item', 'el-row', 'el-col', 'el-input',
  'font-awesome-icon', 'q-icon'
]
