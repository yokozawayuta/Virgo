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
import { reactive, toRefs, onMounted } from 'vue'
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
      state.imgRef.scrollLeft = 3000
      state.imgRef.scrollLeft = 3000
    }

    function getFromLocalstorage() {
      const market = route.query.Cpage || 'rakuten'

      const key = market + 'NewItemIds'
      state.itemData = getCompareShop(key)
    }
    function emitCompare() {
      emit('compare')
    }
    function stopMove() {
      emit('stopMove')
    }
    function move() {
      document.getElementsByClassName('item-bul')
      emit('startMove')
    }
    onMounted(() => {
      getFromLocalstorage()
      if (state.itemData.length === 0) {
        close()
      }
    })
    return {
      ...toRefs(state),
      stopMove,
      move,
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
