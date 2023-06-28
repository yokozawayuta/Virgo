import { ElLoading } from 'element-plus'
let loadingInstance = null
let num = 0
function open(title) {
  console.log(1)
  if (num === 0) {
    loadingInstance = ElLoading.service({
      lock: true,
      text: 'Loading',
      background: 'rgba(0, 0, 0, 0)',
      target: title || '.q-layout'
    })
  }
  num++
}
function close() {
  num--
  console.log(2)
  if (num === 0) {
    loadingInstance.close()
  }
}
export { close, open }
