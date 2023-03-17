<template>
  <ShopCondition :rowList="rowList" :data="data" label-width="59px" label-position="left" @callback="callback"></ShopCondition>
</template>
<script>
import { reactive, toRefs } from 'vue'
import ShopCondition from './ShopCondition'
export default {
  components: { ShopCondition },
  setup() {
    const state = reactive({
      rowList: [
        { colList: [{ label: '商品名', prop: 'itemName', type: 'Input', col: 12 }] },
        { colList: [{ label: '商品番号 ', prop: 'itemCode', type: 'Input', col: 12 }, { label: '商品名', prop: 'itemName', type: 'Input', col: 12 }] },
        { colList: [{ label: '広告種類', prop: 'guanggao', type: 'Select', dataList: [{ label: '制限がない', value: '' }, { label: 'WEB広告', value: '1' }, { label: 'メール広告', value: '2' }] }] },
        { colList: [{ label: 'ジャンル階層', prop: 'category', type: 'Radio', dataList: [{ label: '第一階層', value: '1' }, { label: '第二階層', value: '2' }, { label: '第三階層', value: '3' }] }] },
        { colList: [{ label: '日時 ', prop: 'date', type: 'DatePickRange', clearable: true }] }
      ],
      data: {
        itemCode: '',
        itemName: '',
        guanggao: '',
        category: '3',
        date: ['', '']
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
