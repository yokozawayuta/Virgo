import { ElLoading } from 'element-plus'
let loadingInstance = null
function open() {
  loadingInstance = ElLoading.service({
    lock: true,
    text: 'Loading',
    background: 'rgba(0, 0, 0, 0.7)'
  })
}
function close() {
  if (loadingInstance) {
    loadingInstance.close()
  }
}
export { close, open }
