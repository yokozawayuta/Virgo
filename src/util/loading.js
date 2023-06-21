import { ElLoading } from 'element-plus'
const loadingInstance = []
function open(title) {
  loadingInstance.push(
    ElLoading.service({
      lock: true,
      text: 'Loading',
      background: 'rgba(0, 0, 0, 0)',
      target: title || '.q-layout'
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
