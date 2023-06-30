let num = 0
function open() {
  console.log(1)
  if (num === 0) {
    createLoading()
  }
  num++
}
function close() {
  num--
  console.log(2)
  if (num === 0) {
    deleteLoading()
  }
}

function createLoading() {
  let dom = document.getElementById('loaderWrapper')
  if (dom) {
    return
  }
  dom = document.createElement('div')
  dom.id = 'loaderWrapper'
  const dom2 = document.createElement('div')
  dom2.id = 'loader'
  dom.appendChild(dom2)
  document.body.appendChild(dom)
}

function deleteLoading() {
  const dom = document.getElementById('loaderWrapper')
  if (dom) {
    dom.remove()
  }
}
export { close, open }
