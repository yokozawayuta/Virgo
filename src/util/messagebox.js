import { ElMessageBox } from 'element-plus'

import { $t } from 'src/boot/i18n'
// 正常头部蓝色，按钮黄色的弹框
function warnMessageBox(message1, title = $t('$warning')) {
  ElMessageBox.confirm(message1, title, {
    confirmButtonText: $t('$confirm'),
    customClass: 'warning-dialog',
    showCancelButton: false,
    showClose: false,
    center: true
  }).then(() => {})
}
// 正常头部蓝色，按钮黄色的弹框
function messageBox(message1, title) {
  ElMessageBox.confirm(message1, title, {
    confirmButtonText: $t('$confirm'),
    customClass: 'n-dialog-warning',
    showCancelButton: false,
    showClose: false,
    modal: false,
    center: true,
    dangerouslyUseHTMLString: true
  }).then(() => {})
}
export { warnMessageBox, messageBox }
