import axios from 'axios'
import { ElMessageBox } from 'element-plus'
import { $t as t } from 'boot/i18n.js'
const getVersion = () => {
  return new Promise((resolve) => {
    axios
      .get(`${process.env.BASEURL}/analysis/version.json`, {
        params: {
          t: new Date().getTime()
        }
      })
      .then((res) => {
        resolve(res.data)
      })
  })
}

export async function isNewVersion() {
  const version = await getVersion()
  const newVersion = version.version
  const oldVersion = localStorage.getItem('vueAppVersion')
  let isUpdate = false
  if (!oldVersion) {
    localStorage.setItem('vueAppVersion', newVersion + '')
  } else {
    isUpdate = newVersion + '' !== oldVersion + ''
    if (isUpdate) {
      ElMessageBox.alert(t('$newVersion'), '', {
        confirmButtonText: t('$ok'),
        callback: (action) => {
          if (action === 'confirm') {
            localStorage.setItem('vueAppVersion', newVersion + '')
            window.location.reload()
          }
        }
      })
    }
  }
  return isUpdate
}
