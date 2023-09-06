<template>
  <div class="title_button close1" v-if="!isOpen">
    <div class="btn_bg bg_left">{{ $t('$shop_off') }}</div>
    <div class="btn_switch switch_right" @click="changeSelect(1)">
      {{ type === 'price' ? $t('$priceOmit') : $t('$nameOmit') }}
    </div>
  </div>
  <div class="title_button open1" v-if="isOpen">
    <div class="btn_bg bg_right">{{ $t('$shop_on') }}</div>
    <div class="btn_switch switch_left" @click="changeSelect(0)">
      {{ type === 'price' ? $t('$priceOmit') : $t('$nameOmit') }}
    </div>
  </div>
</template>
<script>
import { ref } from 'vue'

import { ElMessage } from 'element-plus'

import { noticeShopItem } from 'src/api/shop/shop'
export default {
  props: ['value', 'unique_item_code', 'type', 'market', 'platform_shop_code'],
  setup(prop, { emit }) {
    const isOpen = ref(1)
    isOpen.value = prop.value * 1 > 0
    function changeSelect(value) {
      isOpen.value = value
      const params = {
        market: prop.market,
        unique_item_code: prop.unique_item_code,
        platform_shop_code: prop.platform_shop_code,
        type: prop.type,
        flag: isOpen.value
      }
      noticeShopItem(params).then((res) => {
        if (!res.data.code === 20000) {
          ElMessage({
            message: res.data.message,
            type: 'error'
          })
        } else {
          emit('callback', isOpen.value)
        }
      })
    }
    return {
      isOpen,
      changeSelect
    }
  }
}
</script>
<style lang="scss" scoped>
.title_button {
  border-radius: 5px;
  box-shadow: 0 2px 2px rgb(0 0 0 / 40%);
  color: white;
  height: 30px;
  margin: 7px auto;
  position: relative;
  width: 60px;
}

.open1 {
  background: #46a3ff;
}

.close1 {
  background: #adadad;
}

.btn_bg {
  font-size: 14px;
}

.bg_right {
  float: right;
  margin-right: 6px;
  margin-top: 4px;
}

.bg_left {
  float: left;
  margin-left: 1px;
  margin-top: 4px;
}

.switch_right {
  border: 0.5px solid rgb(0 0 0 / 10%);
  bottom: 0;
  right: 0;
}

.switch_left {
  border: 0.5px solid rgb(0 0 0 / 10%);
  bottom: 0;
  left: 0;
}

.btn_switch {
  background: #ffa042;
  border-radius: 5px;
  box-shadow: 0 2px 2px rgb(0 0 0 / 40%);
  color: white;
  cursor: pointer;
  font-size: 16px;
  height: 29.6px;
  line-height: 30px;
  position: absolute;
  text-align: center;
  text-shadow: 0 1px 0 rgb(0 0 0 / 50%);
  width: 29.6px;
}
</style>
