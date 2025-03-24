import { config } from '@vue/test-utils'

import { _post } from '@/plugins/axios'
import { i18n } from '@/plugins/i18n'

config.global.plugins = [i18n]
global._post = _post

config.global.stubs = [
  'el-form', 'el-form-item', 'el-row', 'el-col', 'el-input',
  'font-awesome-icon', 'q-icon'
]
