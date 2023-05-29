<template>
  <div id="selectItem" class="flex-container select-container" v-drag v-show="visiable"  @mouseenter="stopMove" @mouseleave="move">
    <div class="item-ul-container item-ul-container1" ref="imgRef">
      <ul
        class="bul item-bul flex-container1 compare-item-ul "
        :max="itemNumberMax"
        id="compare-shop-ul"
      >
        <div class="item-show" v-for="(item, index) in itemData" :key="item.unique_item_code">
          <img width="60" height="60"  class="img-item" :src="item.item_image"/>
          <i class="ic-close icon-delete-img" @click="deleteShop(item.unique_item_code)"></i>
          <span>{{ index + 1 }}</span>
        </div>
      </ul>
    </div>
    <div class="compare-item-btn">
      <NButton
        id="compare-shop-btn"
        type="submit"

        colorType="green"
        @click="emitCompare"
      >
        {{ $t('$compare_btn') }}
      </NButton>
    </div>
    <div id="shopNum" class="item-num">
      <span>{{ itemData.length }}</span>
    </div>
    <div id="shopClear" class="item-clear">
      <span
        id="selectShop-move-icon"
        class="info-span ic-drag my-tip-span"
        :my-tip="$t('$compare_move')"
      ></span>
      <span
        @click="close"
        class="danger-span ic-close my-tip-span"
        :my-tip="$t('$compare_close')"
      ></span>
    </div>
  </div>
</template>
<script>
import NButton from 'src/components/NButton'
import { reactive, toRefs, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { $t } from 'src/boot/i18n'
import { useRoute } from 'vue-router'
import { getCompareShop } from './compare.js'
export default {
  name: 'Compare',
  components: {
    NButton
  },
  props: {
    itemNumberMax: { default: 20 }
  },
  emits: ['compare'],
  setup(props, { emit }) {
    function scrollInit() {
      // 获取要绑定事件的元素
      const nav = document.getElementById('compare-shop-ul')
      // document.addEventListener('DOMMouseScroll', handler, false)
      // 添加滚轮滚动监听事件，一般是用下面的方法，上面的是火狐的写法
      nav.addEventListener('mousewheel', handler, false)
      // 滚动事件的出来函数
      function handler(event) {
        // 获取滚动方向
        const detail = event.wheelDelta || event.detail
        // 定义滚动方向，其实也可以在赋值的时候写
        const moveForwardStep = 1
        const moveBackStep = -1
        // 定义滚动距离
        let step = 0
        // 判断滚动方向,这里的100可以改，代表滚动幅度，也就是说滚动幅度是自定义的
        if (detail < 0) {
          step = moveForwardStep * 100
        } else {
          step = moveBackStep * 100
        }
        // 对需要滚动的元素进行滚动操作
        event.preventDefault()
        state.imgRef.scrollLeft += step
      }
      nextTick(() => {
        state.imgRef.scrollLeft = document.getElementById('compare-shop-ul').scrollWidth
      })

      // let flag // 鼠标按下
      // let downX // 鼠标点击的x下标
      // // let scrollLeft // 当前元素滚动条的偏移量
      // nav.addEventListener('mousedown', function (event) {
      //   flag = true
      //   downX = event.clientX // 获取到点击的x下标
      //   console.log(downX)
      // })
      // nav.addEventListener('mousemove', function (event) {
      //   if (flag) { // 判断是否是鼠标按下滚动元素区域
      //     const moveX = event.clientX // 获取移动的x轴
      //     const scrollX = moveX - downX // 当前移动的x轴下标减去刚点击下去的x轴下标得到鼠标滑动距离
      //     console.log(scrollX)
      //     // nextTick(() => {
      //     //   state.imgRef.scrollLeft = scrollX
      //     // })
      //   }
      // })
      // // 鼠标抬起停止拖动
      // nav.addEventListener('mouseup', function () {
      //   flag = false
      // })
      // // 鼠标离开元素停止拖动
      // nav.addEventListener('mouseleave', function (event) {
      //   flag = false
      // })
    }
    onMounted(() => {
      scrollInit()
    })
    const route = useRoute()
    const state = reactive({
      visiable: true,
      itemData: [],
      imgRef: null
    })
    function close() {
      state.visiable = false
    }
    function open() {
      state.visiable = true
    }

    function deleteShop(itemId) {
      state.itemData = state.itemData.filter(item => item.unique_item_code !== itemId)
      if (state.itemData.length === 0) {
        close()
      }
      setToLocalstorage()
    }

    function addItem(item) {
      open()
      if (state.itemData.length >= props.itemNumberMax) {
        ElMessage({ message: $t('$compare_info2', { value: props.itemNumberMax }), type: 'warning' })
        return
      }

      if (state.itemData.some(item1 => item1.unique_item_code === item.unique_item_code)) {
        ElMessage({ message: $t('$compare_info3'), type: 'warning' })
        return
      }
      const obj = {
        item_image: item.item_image,
        unique_item_code: item.unique_item_code
      }
      state.itemData.push(obj)
      setToLocalstorage()
    }

    function setToLocalstorage() {
      const market = route.query.Cpage || 'rakuten'
      const value = JSON.stringify(state.itemData)
      const key = market + 'NewItemIds'
      document.cookie = `${key}=${value}; expires=Thu, 18 Dec 2043 12:00:00 GMT; path=/; secure: true`
      nextTick(() => {
        state.imgRef.scrollLeft = document.getElementById('compare-shop-ul').scrollWidth
      })
    }

    function getFromLocalstorage() {
      const market = route.query.Cpage || 'rakuten'

      const key = market + 'NewItemIds'
      state.itemData = getCompareShop(key)
    }
    function emitCompare() {
      emit('compare')
    }
    onMounted(() => {
      getFromLocalstorage()
      console.log(JSON.stringify(state.itemData))
      if (state.itemData.length === 0) {
        close()
      }
    })
    return {
      ...toRefs(state),
      close,
      open,
      addItem,
      deleteShop,
      emitCompare
    }
  }
}
</script>

<style scoped lang="scss">
@import url(./shopCompare.css);
</style>
