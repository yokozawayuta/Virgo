<template>
  <ShopCondition ref="formRef" :rowList="rowList" :data="data"  label-position="left" @callback="callback" class="form-condition"></ShopCondition>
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
        { colList: [{ label: '商品番号 ', prop: 'itemCode', type: 'Input', col: 8 }] },
        { colList: [{ label: '広告種類', prop: 'guanggao', type: 'Select', col: 8, dataList: [{ label: '制限がない', value: '' }, { label: 'WEB広告', value: '1' }, { label: 'メール広告', value: '2' }] }] },
        { colList: [{ label: 'ジャンル階層', prop: 'category', type: 'Radio', col: 12, dataList: [{ label: '第一階層', value: '1' }, { label: '第二階層', value: '2' }, { label: '第三階層', value: '3' }, { label: '第四階層', value: '4' }] }] },
        { colList: [{ label: '日時 ', prop: 'date', type: 'DatePickRange', dateType: 'date', clearable: true }] }
      ],
      formRef: null,
      data: {
        itemCode: '',
        itemName: '',
        guanggao: '',
        category: '3',
        date: ['', '']
      }
    })
    function callback(params) {
      for (const key in params) {
        if (key === 'itemCode' && params[key] === '') {
          state.formRef.showError1('Input', 0, 'itemCode不能为空')
        } else if (key === 'itemName' && params[key] === '') {
          state.formRef.showError1('Input', 1, 'itemName不能为空')
        } else if (key === 'guanggao' && params[key] === '') {
          state.formRef.showError1('Select', 0, 'guanggao不能为空')
        } else if (key === 'category' && params[key] === '') {
          state.formRef.showError1('Select', 1, 'category不能为空')
        } else if (key === 'date' && params[key] === '') {
          state.formRef.showError1('DatePickRange', 0, 'date不能为空')
        }
      }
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
