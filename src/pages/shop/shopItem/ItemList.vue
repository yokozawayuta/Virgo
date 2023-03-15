<template>
  <ShopCondition :formList="formList" :data="data" label-width="59px" label-position="left" @callback="callback"></ShopCondition>
</template>
<script>
import { reactive, toRefs } from 'vue'
import ShopCondition from './ShopCondition.vue'
export default {
  components: { ShopCondition },
  setup() {
    const state = reactive({
      formList: [
        // { label: 'ジャンル', prop: 'category', type: 'category' },
        { label: '商品番号 ', prop: 'itemCode', type: 'Input' },
        { label: '商品名', prop: 'itemName', type: 'Input' },
        { label: '広告種類', prop: 'guanggao', type: 'Select', dataList: [{ label: '制限がない', value: '' }, { label: 'WEB広告', value: '1' }, { label: 'メール広告', value: '2' }] }
      ],
      data: {
        category: {},
        itemCode: '',
        itemName: '',
        guanggao: ''
      }
    })
    function callback(params) {
      console.log(params)
    }
    return {
      ...toRefs(state),
      callback
    }
  }
}
</script>
<style scoped lang="scss">

</style>
