<template>
  <div
    id="selectShop"
    class="flex-container select-container"
    v-drag
    v-show="visiable"
  >
    <div class="item-ul-container">
      <ul
        class="bul flex-container compare-item-ul"
        :max="shopNumberMax"
        id="compare-shop-ul"
      >
        <li
          class="show"
          v-for="item in shopData"
          :key="item.platform_shop_code"
        >
          <label class="label" :value="item.platform_shop_code" :id="item.name">
            {{ item.shop_title }}
          </label>
          <i
            class="ic-close icon-delete-img"
            @click="deleteShop(item.platform_shop_code)"
          ></i>
        </li>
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
      <span>{{ shopData.length }}</span>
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
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'

import NButton from 'src/components/NButton'

import { getCompareShop } from './compare.js'
export default {
  name: 'Compare',
  components: {
    NButton
  },
  props: {
    shopNumberMax: { default: 5 }
  },
  emits: ['compare'],
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      visiable: true,
      shopData: []
    })
    function close() {
      state.shopData = []
      state.visiable = false
      setToLocalstorage()
    }
    function open() {
      state.visiable = true
    }

    function deleteShop(shopId) {
      state.shopData = state.shopData.filter(
        (shop) => shop.platform_shop_code !== shopId
      )
      if (state.shopData.length === 0) {
        close()
      }
      setToLocalstorage()
    }

    function addShop(shop) {
      open()
      if (state.shopData.length >= props.shopNumberMax) {
        ElMessage({
          message: $t('$compare_info2', { value: props.shopNumberMax }),
          type: 'warning'
        })
        return
      }

      if (
        state.shopData.some(
          (shop1) => shop1.platform_shop_code === shop.platform_shop_code
        )
      ) {
        ElMessage({ message: $t('$compare_info1'), type: 'warning' })
        return
      }
      state.shopData.push(shop)
      setToLocalstorage()
    }

    function setToLocalstorage() {
      const market = route.query.Cpage || 'rakuten'
      const value = encodeURIComponent(JSON.stringify(state.shopData))
      const key = market + 'NewShopIds'
      document.cookie = `${key}=${value}; expires=Thu, 18 Dec 2043 12:00:00 GMT; path=/; secure: true`
    }

    function getFromLocalstorage() {
      const market = route.query.Cpage || 'rakuten'

      const key = market + 'NewShopIds'
      state.shopData = getCompareShop(key)
    }

    function emitCompare() {
      emit('compare')
    }

    onMounted(() => {
      getFromLocalstorage()
      if (state.shopData.length === 0) {
        close()
      }
    })
    return {
      ...toRefs(state),
      close,
      open,
      addShop,
      deleteShop,
      emitCompare
    }
  }
}
</script>

<style scoped lang="scss">
@import url("./shopCompare.css");
</style>
