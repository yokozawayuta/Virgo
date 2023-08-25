<template>
  <div
    id="selectItem"
    class="flex-container select-container"
    v-drag
    v-show="visiable"
  >
    <div :class="itemData.length > 5 && isShowAll ? '' : 'height-auto'">
      <div class="item-ul-container item-ul-container1" ref="imgRef">
        <ul
          class="bul item-bul flex-container1 compare-item-ul"
          :max="itemNumberMax"
          id="compare-shop-ul"
        >
          <div
            class="item-show"
            v-for="(item, index) in itemData"
            :key="item.unique_item_code"
          >
            <img
              width="60"
              height="60"
              class="img-item"
              :src="item.item_image"
            />
            <i
              class="ic-close icon-delete-img"
              @click="deleteShop(item.unique_item_code)"
            ></i>
            <span>{{ index + 1 }}</span>
          </div>
        </ul>
      </div>
    </div>
    <div class="compare-item-btn" id="btn">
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
        v-if="itemData.length > 5 && isShowAll"
        @click="isShowAll = !isShowAll"
        id="selectShop-move-icon"
        class="extend-ul-btn my-tip-span ic-extend"
        :my-tip="'ツールバーを最大化 / 最小化'"
      ></span>
      <span
        v-if="itemData.length > 5 && !isShowAll"
        @click="isShowAll = !isShowAll"
        id="selectShop-move-icon"
        class="extend-ul-btn my-tip-span ic-collapse"
        :my-tip="'ツールバーを最大化 / 最小化'"
      ></span>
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
import { reactive, toRefs, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'

import NButton from 'src/components/NButton'
export default {
  name: 'Compare',
  components: {
    NButton
  },
  props: {
    itemNumberMax: { default: 20 },
    isShop: { default: false }
  },
  emits: ['compare'],
  setup(props, { emit }) {
    let flag // 鼠标按下
    let downX // 鼠标点击的x下标
    let scrollLeft // 鼠标点击的x下标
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
        state.imgRef.scrollLeft =
          document.getElementById('compare-shop-ul').scrollWidth
      })
      nav.addEventListener('mousedown', function (event) {
        event.preventDefault()
        flag = true
        downX = event.clientX // 获取到点击的x下标
        scrollLeft = state.imgRef.scrollLeft
      })
      nav.addEventListener('mousemove', function (event) {
        if (flag) {
          // 判断是否是鼠标按下滚动元素区域
          const moveX = event.clientX // 获取移动的x轴
          const scrollX = moveX - downX
          event.stopPropagation()
          state.imgRef.scrollLeft = scrollLeft - scrollX
        }
      })
      // // 鼠标抬起停止拖动
      nav.addEventListener('mouseup', function (event) {
        event.preventDefault()
        flag = false
      })
      // // 鼠标离开元素停止拖动
      nav.addEventListener('mouseleave', function (event) {
        event.preventDefault()
        flag = false
      })
    }
    onMounted(() => {
      scrollInit()
    })
    const route = useRoute()
    const state = reactive({
      visiable: true,
      isShowAll: false,
      itemData: [],
      imgRef: null
    })
    function close() {
      state.itemData = []
      setToLocalstorage()
      state.visiable = false
    }
    function open() {
      state.visiable = true
    }

    function deleteShop(itemId) {
      state.itemData = state.itemData.filter(
        (item) => item.unique_item_code !== itemId
      )
      if (state.itemData.length === 0) {
        close()
      }
      setToLocalstorage()
    }

    function addItem(item) {
      open()
      if (state.itemData.length >= props.itemNumberMax) {
        ElMessage({
          message: $t('$compare_info4', { value: props.itemNumberMax }),
          type: 'warning'
        })
        return
      }

      if (
        state.itemData.some(
          (item1) => item1.unique_item_code === item.unique_item_code
        )
      ) {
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
      let key = market + 'CompareItems'
      if (market === 'amazon' && props.isShop) {
        key = 'amazonShopCompareItems'
      }
      localStorage.setItem(key, value)
      nextTick(() => {
        state.imgRef.scrollLeft =
          document.getElementById('compare-shop-ul').scrollWidth
      })
    }

    function getFromLocalstorage() {
      const market = route.query.Cpage || 'rakuten'
      const key = market + 'CompareItems'
      console.log(JSON.parse(localStorage.getItem(key)), 55555)
      if (market === 'amazon' && props.isShop) {
        state.itemData = localStorage.getItem('amazonShopCompareItems')
          ? JSON.parse(localStorage.getItem('amazonShopCompareItems'))
          : []
      } else {
        state.itemData = localStorage.getItem(key)
          ? JSON.parse(localStorage.getItem(key))
          : []
      }
    }
    function emitCompare() {
      emit('compare')
    }
    onMounted(() => {
      getFromLocalstorage()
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
      emitCompare,
      getFromLocalstorage
    }
  }
}
</script>

<style scoped lang="scss">
@import url('./shopCompare.css');
</style>
