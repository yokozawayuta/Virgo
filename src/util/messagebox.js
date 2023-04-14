import { ElMessageBox } from 'element-plus'
function warnMessageBox(message1, title) {
  ElMessageBox.confirm(message1, title, {
    confirmButtonText: 'ok',
    width: 258,
    customClass: 'warning-dialog',
    showCancelButton: false
  }).then(() => {})
}
export { warnMessageBox }
