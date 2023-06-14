import { boot } from 'quasar/wrappers'
import 'element-plus/dist/index.css'
import ElementPlus from 'element-plus'
import ja from 'element-plus/es/locale/lang/ja'

import VueGridLayout from 'vue-grid-layout'

export default boot(({ app }) => {
  // something to do
  app
    .use(ElementPlus, {
      locale: ja
    })
    .use(VueGridLayout)
})
