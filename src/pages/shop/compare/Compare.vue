<template>
  <div id="selectShop" class="flex-container selectContainer" style="display: block">
    <div class="item-ul-container">
      <ul
        class="bul flex-container compare-item-ul"
        :max="shopNumberMax"
        id="compare-shop-ul"
      >
        <li class="show" v-for="item in shopData" :key="item.shop_id">
          <label
            class="label"
            :value="item.shop_id"
            :name="'shop[' + item.shop_id + ']'"
            :id="item.name"
            >{{ item.title }}</label
          ><i class="ic-close icon-delete-img"></i>
        </li>
      </ul>
    </div>
    <button id="compare-shop-btn" type="submit" class="btn btn-success compare-item-btn">
      比较
    </button>
    <div id="shopNum" class="itemNum">
      <span>{{ shopData.length }}</span>
    </div>
    <div id="shopClear" class="itemClear">
      <span
        id="selectShop-move-icon"
        class="info-span ic-drag my-tip-span"
        my-tip="ドラッグしてツールバーを移動する"
      ></span>
      <span
        onclick="shopClear()"
        class="danger-span ic-close my-tip-span"
        my-tip="閉じる"
      ></span>
    </div>
  </div>
</template>
<script>
import { onMounted } from 'vue'
import { loadJs } from 'src/util/loadjs.js'
export default {
  name: 'Compare',
  props: {
    shopData: { default: [{ shop_id: 111, name: 'abc', title: 'def' }] },
    shopNumberMax: { default: 4 }
  },
  setup() {
    onMounted(async () => {
      const jsFiles = [
        '/js/jquery.js',
        '/js/jquery.cookie.js',
        '/js/shopCompare.js',
        '/js/J.js'
      ]
      for (let i = 0; i < jsFiles.length; i++) {
        await loadJs(jsFiles[i])
      }
    })
    return {}
  }
}
</script>

<style scoped>
 @import url(./shopCompare.css);
</style>
