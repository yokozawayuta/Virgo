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
  ElDialog.emits.closeAutoFocus = () => {
    const needDeleteHiddenClass = ElDialog.nintCount === 1

    if (needDeleteHiddenClass) {
      const classList = document.body.getAttribute('class')
      document.body.setAttribute(
        'class',
        classList.replace(' nint-dialog-parent--hidden', '')
      )
      ElDialog.nintCount = 0
    } else {
      if (ElDialog.nintCount > 0) {
        ElDialog.nintCount--
      }
    }
    return true
  }
  ElDialog.emits.openAutoFocus = () => {
    const classList = document.body.getAttribute('class')
    if (!classList.includes('nint-dialog-parent--hidden')) {
      document.body.setAttribute(
        'class',
        classList.concat(' nint-dialog-parent--hidden')
      )
      ElDialog.nintCount = 1
    } else {
      ElDialog.nintCount++
    }
    return true
  }

  app.component(ElDialog)
  console.log(app)
})
