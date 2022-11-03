function adjustColumnWidth(table) {
  const colgroup = table.querySelector('colgroup')
  const colDefs = [...colgroup.querySelectorAll('col')]
  colDefs.forEach((col) => {
    const clsName = col.getAttribute('name')
    const cells = [
      ...table.querySelectorAll(`td.${clsName}`),
      ...table.querySelectorAll(`th.${clsName}`)
    ]
    if (cells[0]?.classList?.contains?.('leave-alone')) {
      return
    }
    const widthList = cells.map((el) => {
      return el.querySelector('.cell')?.getBoundingClientRect().width || 0
    })
    console.log(widthList)
    const max = Math.max(...widthList)
    table.querySelectorAll(`col[name=${clsName}]`).forEach((el) => {
      el.setAttribute('width', max)
    })
  })
}
const fixFunObj = {}

const myDirective = {
  // 在绑定元素的 attribute 前
  // 或事件监听器应用前调用
  created(el, binding, vnode, prevVnode) {
    // 下面会介绍各个参数的细节
  },
  // 在元素被插入到 DOM 前调用
  beforeMount(el, binding, vnode, prevVnode) {},
  // 在绑定元素的父组件
  // 及他自己的所有子节点都挂载完成后调用
  mounted(el, binding, vnode, prevVnode) {
    setTimeout(() => {
      adjustColumnWidth(el, binding.value)
    }, 300)
    const scrollParent = binding?.value?.parent || window
    const uid = binding.instance._.uid
    scrollParent.addEventListener(
      'resize',
      (fixFunObj[uid + 'column_resize'] = () =>
        setTimeout(() => {
          adjustColumnWidth(el, binding.value)
        }, 300)),
      true
    )
  },
  // 绑定元素的父组件更新前调用
  beforeUpdate(el, binding, vnode, prevVnode) {},
  // 在绑定元素的父组件
  // 及他自己的所有子节点都更新后调用
  updated(el, binding, vnode, prevVnode) {
    el.classList.add('r-table')
    setTimeout(() => {
      adjustColumnWidth(el, binding.value)
    }, 300)
  },
  // 绑定元素的父组件卸载前调用
  beforeUnmount(el, binding, vnode, prevVnode) {},
  // 绑定元素的父组件卸载后调用
  unmounted(el, binding, vnode, prevVnode) {
    const scrollParent = binding?.value?.parent || window
    const uid = binding.instance._.uid
    scrollParent.removeEventListener(
      'resize',
      fixFunObj[uid + 'column_resize'],
      true
    )
  }
}

export default {
  ...myDirective
}
