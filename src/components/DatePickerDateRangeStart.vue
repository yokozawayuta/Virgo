<template>
  <el-date-picker
    v-model="singleDate"
    type="date"
    :placeholder="placeholder"
    :disabled-date="disabledDateRange"
    @change="onStartChange"
    class="form-md"
  />
</template>

<script>
import { reactive, toRefs, watch } from 'vue'

import dayjs from 'dayjs'

import { $t } from '@/boot/i18n'

export default {
  name: 'DatePickerDateRangeStart',
  props: {
    market: { type: String, default: '' },
    monthList: { type: Array, default: () => [] }
  },
  emits: ['update:startDate', 'update:dateType'],
  setup(props, { emit }) {
    const state = reactive({
      singleDate: '',
      placeholder: $t('$weekPickerPlaceholder')
    })
    const validDateObj = reactive({ start: '', end: '' })

    // 契約内の最小／最大を算出
    function updateValidDateObj() {
      const daysBefore = props.market === 'amazon' ? 5 : 3
      const maxDate = dayjs().subtract(daysBefore, 'day').endOf('day')
      validDateObj.start = dayjs(props.monthList[0], 'YYYY-MM')
        .startOf('month')
        .format('YYYY-MM-DD')
      validDateObj.end = maxDate.format('YYYY-MM-DD')
      initDefaultDate(daysBefore)
    }

    // 初期表示日を market ごとにズラしてセット
    function initDefaultDate(daysBefore) {
      // さらに6日分さかのぼる
      const offset = daysBefore + 6
      let d = dayjs().subtract(offset, 'day')
      if (d.isBefore(validDateObj.start)) d = dayjs(validDateObj.start)
      if (d.isAfter(validDateObj.end)) d = dayjs(validDateObj.end)
      state.singleDate = d.toDate()
      // 初期選択時にも emit
      emit('update:startDate', d.format('YYYY-MM-DD'))
      emit('update:dateType', 'week_b')
    }

    // 監視して契約範囲更新時に再計算
    watch(() => [props.market, props.monthList], updateValidDateObj, {
      immediate: true
    })

    // 契約外を無効化
    function disabledDateRange(time) {
      const d = dayjs(time)
      return d.isBefore(validDateObj.start) || d.isAfter(validDateObj.end)
    }

    // 開始日が選ばれた瞬間
    function onStartChange(date) {
      if (!date) return
      // YYYYMMWW → 週次B 固定
      emit('update:startDate', dayjs(date).format('YYYY-MM-DD'))
      emit('update:dateType', 'week_b')
    }

    return {
      ...toRefs(state),
      disabledDateRange,
      onStartChange
    }
  }
}
</script>

<style scoped lang="scss">
::v-deep .el-date-editor {
  --el-date-editor-width: 180px;
}
</style>
