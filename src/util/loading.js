import { ElLoading } from 'element-plus'
const loadingInstance = []
function open(className) {
  loadingInstance.push(
    ElLoading.service({
      text: 'Loading',
      background: 'rgba(0, 0, 0, 0)',
      target: className || '.q-layout'
    })
  )
}
function close() {
  if (loadingInstance.length > 0) {
    loadingInstance.shift().close()
  }
  // if (loadingInstance) {
  //   loadingInstance.close()
  // }
}
export { close, open }
