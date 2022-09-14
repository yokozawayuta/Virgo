import { boot } from 'quasar/wrappers'
import 'element-plus/dist/index.css'
import ElementPlus from 'element-plus'
import ja from 'element-plus/es/locale/lang/ja'

export default boot(({ app }) => {
  // something to do
  app.use(ElementPlus, {
    locale: ja
  })
})
