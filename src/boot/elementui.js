import VueGridLayout from 'vue-grid-layout'

import 'element-plus/dist/index.css'
import ElementPlus from 'element-plus'
import ja from 'element-plus/es/locale/lang/ja'
import { boot } from 'quasar/wrappers'

import ElDialogV2 from '../components/ElDialogV2'

export default boot(({ app }) => {
  // something to do

  app
    .use(ElementPlus, {
      locale: ja
    })
    .use(VueGridLayout)
  app.component('el-dialog-v2', ElDialogV2)
})
