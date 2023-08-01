import { boot } from 'quasar/wrappers'

import autoFitColumn from 'src/util/autoFitColumn'
import drag from 'src/util/drag.js'
import stickyHeader from 'src/util/stickyHeader'
import stickyScroller from 'src/util/stickyScroller'
// "async" is optional;
// more info on params: https://v2.quasar.dev/quasar-cli/boot-files
export default boot(({ app }) => {
  // something to do
  app.directive('stickyHeader', stickyHeader)
  app.directive('fit-column', autoFitColumn)
  app.directive('drag', drag)
  app.directive('stickyScroller', stickyScroller)
  app.config.warnHandler = () => null
})
