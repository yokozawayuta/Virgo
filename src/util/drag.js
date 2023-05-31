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
    const result = window.localStorage.getItem('selectShopPosition')
    let storage
    if (result) {
      storage = JSON.parse(result)
      storage.bottom += ''
      storage.right += ''
    } else {
      storage = null
    }
    if (storage == null) {
      storage = {
        bottom: '10px',
        right: 'calc(50vw - 200px)'
      }
    } else {
      storage = {
        bottom: Math.min(Math.max(0, parseInt(storage.bottom.replace('px', ''))), window.innerHeight - 100) + 'px',
        right: Math.min(Math.max(0, parseInt(storage.right.replace('px', ''))), window.innerWidth - 100) + 'px'
      }
    }
    el.style.bottom = storage.bottom
    el.style.right = storage.right
    // 获取元素
    let offset = {}
    let mousedownIndex = {}

    let isDown = false
    // 鼠标按下事件
    el.onmousedown = function (e) {
      // 获取x坐标和y坐标
      const pos = window.getComputedStyle(el, null)
      offset = { bottom: parseInt(pos.bottom.replace('px', '')), right: parseInt(pos.right.replace('px', '')) }

      mousedownIndex = { x: e.pageX, y: e.pageY }

      // 开关打开
      isDown = true
    }
    // 鼠标移动
    window.onmousemove = function (e) {
      if (isDown === false) {
        return
      }
      e.preventDefault()
      // 获取x和y
      const bottom = Math.min(Math.max(offset.bottom - e.pageY + mousedownIndex.y, 0), window.innerHeight - 100)
      const right = Math.min(Math.max(0, offset.right - e.pageX + mousedownIndex.x), window.innerWidth - 100)

      el.style.right = right + 'px'
      el.style.bottom = bottom + 'px'
    }
    // 鼠标抬起事件
    window.onmouseup = function () {
      if (!isDown) {
        return true
      }
      offset = {
        bottom: window.getComputedStyle(el).getPropertyValue('bottom'),
        right: window.getComputedStyle(el).getPropertyValue('right')
      }
      window.localStorage.setItem('selectShopPosition', JSON.stringify(offset))
      // 开关关闭
      isDown = false
    }
  },
  // 绑定元素的父组件更新前调用
  beforeUpdate(el, binding, vnode, prevVnode) {},
  // 在绑定元素的父组件
  // 及他自己的所有子节点都更新后调用
  updated(el, binding, vnode, prevVnode) {
  },
  // 绑定元素的父组件卸载前调用
  beforeUnmount(el, binding, vnode, prevVnode) {},
  // 绑定元素的父组件卸载后调用
  unmounted(el, binding, vnode, prevVnode) {
  }
}

export default {
  ...myDirective
}
