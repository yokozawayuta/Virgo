<template>
  <div class="title_button close1" v-if="!isOpen">
    <div class="btn_bg bg_left">{{$t('$shop_off')}}</div>
    <div class="btn_switch switch_right" @click="changeSelect(1)">{{type === 'price' ? $t('$priceOmit') : $t('$nameOmit')}}</div>
  </div>
  <div class="title_button open1" v-if="isOpen">
    <div class="btn_bg bg_right">{{$t('$shop_on')}}</div>
    <div class="btn_switch switch_left" @click="changeSelect(0)">{{type === 'price' ? $t('$priceOmit') : $t('$nameOmit')}}</div>
  </div>
</template>
<script>
import { noticeShopItem } from 'src/api/shop/shop'
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
export default {
  props: ['value', 'unique_item_code', 'type', 'market', 'platform_shop_code'],
  setup(prop, { emit }) {
    console.log(123)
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
      noticeShopItem(params).then(res => {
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
    width: 60px;
    height: 30px;
    border-radius: 5px;
    position: relative;
    box-shadow: 0px 2px 2px rgba(0,0,0,0.4);
    margin: 7px auto;
    color: white;
}
.open1{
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
    right: 0px;
    bottom: 0px;
    border: 0.5px solid rgba(0,0,0,0.1);
}
.switch_left {
    left: 0px;
    bottom: 0px;
    border: 0.5px solid rgba(0,0,0,0.1);
}
.btn_switch {
    line-height: 30px;
    cursor: pointer;
    background: #ffa042;
    width: 29.6px;
    height: 29.6px;
    border-radius: 5px;
    position: absolute;
    font-size: 16px;
    text-align: center;
    box-shadow: 0px 2px 2px rgba(0,0,0,0.4);
    color: white;
    text-shadow: 0 1px 0 rgba(0, 0, 0, 0.5);
}
</style>
