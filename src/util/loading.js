let num = 0
function open(option) {
  if (num === 0) {
    createLoading(option)
  }
  num++
}
function close() {
  num--
  if (num === 0) {
    deleteLoading()
  }
}

function createLoading(option) {
  let dom = document.getElementById('loaderWrapper')
  if (dom) {
    return
  }
  dom = document.createElement('div')
  dom.id = 'loaderWrapper'
  const { noMark } = option || {}
  if (noMark) {
    dom.style = 'background:unset !important'
  }
  const dom2 = document.createElement('div')
  dom2.id = 'loader'
  dom.appendChild(dom2)
  const mainDom = document.getElementsByClassName('q-page')[0]
  mainDom.appendChild(dom)
}

function deleteLoading() {
  const dom = document.getElementById('loaderWrapper')
  if (dom) {
    dom.remove()
  }
}
export { close, open }
