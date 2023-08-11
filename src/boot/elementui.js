import VueGridLayout from 'vue-grid-layout'

import 'element-plus/dist/index.css'
import ElementPlus, { ElDialog } from 'element-plus'
import ja from 'element-plus/es/locale/lang/ja'
import { boot } from 'quasar/wrappers'

export default boot(({ app }) => {
  // something to do

  app
    .use(ElementPlus, {
      locale: ja
    })
    .use(VueGridLayout)
  console.log(ElDialog)

  app.component(ElDialog)
  console.log(app)
})
