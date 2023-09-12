import { ElLoadingDirective } from 'element-plus'
import { boot } from 'quasar/wrappers'

import autoFitColumn from 'src/util/autoFitColumn'
import drag from 'src/util/drag.js'
import stickyHeader from 'src/util/stickyHeader'
import stickyScroller from 'src/util/stickyScroller'

// "async" is optional;
// more info on params: https://v2.quasar.dev/quasar-cli/boot-files
export default boot(({ app }) => {
  const oriUpdate = ElLoadingDirective.updated

  ElLoadingDirective.updated = function (el, binding) {
    if (binding.value !== binding.oldValue) {
      let loadingNumber = Number.parseInt(el.getAttribute('loading-number'))
      if (binding.value) {
        if (loadingNumber >= 1) {
          loadingNumber = loadingNumber + 1
          el.setAttribute('loading-number', loadingNumber.toString())
        } else {
          binding.value = true
          binding.oldValue = false
          oriUpdate(el, binding)
        }
      } else {
        if (loadingNumber > 1) {
          loadingNumber = loadingNumber - 1
          el.setAttribute('loading-number', loadingNumber.toString())
        } else {
          binding.value = false
          binding.oldValue = true
          oriUpdate(el, binding)
        }
      }
    }
  }

  // something to do
  app.directive('stickyHeader', stickyHeader)
  app.directive('fit-column', autoFitColumn)
  app.directive('drag', drag)
  app.directive('stickyScroller', stickyScroller)
  app.directive('loading2', ElLoadingDirective)
  app.config.warnHandler = () => null
})
