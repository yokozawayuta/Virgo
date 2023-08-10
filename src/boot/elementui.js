import VueGridLayout from 'vue-grid-layout'

import 'element-plus/dist/index.css'
import ElementPlus from 'element-plus'
import ja from 'element-plus/es/locale/lang/ja'
import { boot } from 'quasar/wrappers'

export default boot(({ app }) => {
  // something to do

  app
    .use(ElementPlus, {
      locale: ja
    })
    .use(VueGridLayout)
  app._context.components.ElDialog.emits.close = () => {
    const needDeleteHiddenClass =
      app._context.components.ElDialog.nintCount === 1

    if (needDeleteHiddenClass) {
      const classList = document.body.getAttribute('class')
      document.body.setAttribute(
        'class',
        classList.replace(' nint-dialog-parent--hidden', '')
      )
      app._context.components.ElDialog.nintCount = 0
    } else {
      if (app._context.components.ElDialog.nintCount > 0) {
        app._context.components.ElDialog.nintCount--
      }
    }
    return true
  }
  app._context.components.ElDialog.emits.open = () => {
    const classList = document.body.getAttribute('class')
    if (!classList.includes('nint-dialog-parent--hidden')) {
      document.body.setAttribute(
        'class',
        classList.concat(' nint-dialog-parent--hidden')
      )
      app._context.components.ElDialog.nintCount = 1
    } else {
      app._context.components.ElDialog.nintCount++
    }
    return true
  }
})
