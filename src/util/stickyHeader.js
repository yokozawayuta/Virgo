function handleScroll(el, newDomId) {
  console.log(el)
  const heightTop = el.getBoundingClientRect().top // 距离顶部高度
  const dom = el.getElementsByClassName('el-table__header-wrapper')[0]
  const bodyDom = el.getElementsByClassName('el-table__body-wrapper')[0]
  const tableDom = el.getElementsByClassName('el-table__inner-wrapper')[0]
  const bodyDom2 = el.getElementsByClassName('el-scrollbar__wrap')[0]
  const windowScrollLeft = el.getBoundingClientRect().left + 'px'
  console.log(el.getBoundingClientRect())
  const height = el.getBoundingClientRect().height
  if (dom) {
    if (-height <= heightTop && heightTop < 0) {
      bodyDom.style.marginTop = dom.getBoundingClientRect().height + 'px'
      dom.style.position = 'fixed'
      dom.style.zIndex = '500'
      dom.style.top = '0'
      dom.style.width = tableDom.getBoundingClientRect().width + 'px'
      dom.scrollLeft = bodyDom2.scrollLeft
      dom.style.left = windowScrollLeft
    } else {
      bodyDom.style.marginTop = 0
      dom.style.position = ''
      dom.style.top = ''
      dom.style.zIndex = ''
      dom.style.width = ''
      dom.scrollLeft = bodyDom2.scrollLeft
      dom.style.left = windowScrollLeft
    }
  }
}

/*
    binding: {
        parent: dom  default windows
    }
*/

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
    if (binding?.value?.cancel === true) {
      return
    }
    const scrollParent = binding?.value?.parent || window
    const uid = binding.instance._.uid
    const newDomId = uid + 'clone'
    scrollParent.addEventListener(
      'scroll',
      (fixFunObj[uid] = () => handleScroll(el, newDomId)),
      true
    )
    scrollParent.addEventListener(
      'resize',
      (fixFunObj[uid + 'resize'] = () => handleScroll(el, newDomId)),
      true
    )
  },
  // 绑定元素的父组件更新前调用
  beforeUpdate(el, binding, vnode, prevVnode) {},
  // 在绑定元素的父组件
  // 及他自己的所有子节点都更新后调用
  updated(el, binding, vnode, prevVnode) {},
  // 绑定元素的父组件卸载前调用
  beforeUnmount(el, binding, vnode, prevVnode) {},
  // 绑定元素的父组件卸载后调用
  unmounted(el, binding, vnode, prevVnode) {
    if (binding?.value?.cancel === true) {
      return
    }
    const scrollParent = binding?.value?.parent || window
    const uid = binding.instance._.uid
    scrollParent.removeEventListener('scroll', fixFunObj[uid], true)
    scrollParent.removeEventListener('resize', fixFunObj[uid + 'resize'], true)
  }
}

export default {
  ...myDirective
}
