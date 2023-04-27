function getCookie(name) {
  const strcookie = document.cookie// 获取cookie字符串
  const arrcookie = strcookie.split('; ')// 分割
  // 遍历匹配
  for (let i = 0; i < arrcookie.length; i++) {
    const arr = arrcookie[i].split('=')
    if (arr[0] === name) {
      return arr[1]
    }
  }
  return ''
}

// key : rakutenShopIds
export function getCompareShop(key) {
  return JSON.parse(getCookie(key))
}
