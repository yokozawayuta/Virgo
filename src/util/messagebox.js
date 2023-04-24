import { ElMessageBox } from 'element-plus'
function warnMessageBox(message1, title) {
  ElMessageBox.confirm(message1, title, {
    confirmButtonText: 'ok',
    customClass: 'warning-dialog',
    showCancelButton: false,
    showClose: false,
    center: true
  }).then(() => {})
}
export { warnMessageBox }
