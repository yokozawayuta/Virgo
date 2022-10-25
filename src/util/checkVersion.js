import axios from 'axios'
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
      localStorage.setItem('vueAppVersion', newVersion + '')
      window.location.reload()
    }
  }
  return isUpdate
}
