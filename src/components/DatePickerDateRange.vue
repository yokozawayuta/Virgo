<template>
  <el-date-picker
    v-model="singleDate"
    type="date"
    :placeholder="placeholder"
    :disabled-date="disabledDateRange"
    @change="onSingleDateChange"
    class="form-md"
  />
</template>

<script>
import { reactive, toRefs, watch } from 'vue'

import dayjs from 'dayjs'

import { $t } from '@/boot/i18n'

export default {
  name: 'DatePickerDateRange',
  props: {
    periodType: { type: [String, Number], default: 2 },
    market: { type: String, default: '' },
    monthList: { type: Array, default: () => [] }
  },
  emits: ['update:startDate', 'update:endDate', 'update:dateType'],
  setup(props, { emit }) {
    // reactive state container
    const state = reactive({
      singleDate: '',
      placeholder: $t('$weekPickerPlaceholder')
    })
    // valid date window
    const validDateObj = reactive({ start: '', end: '' })

    // calculate valid range based on monthList and market
    function updateValidDateObj() {
      const daysBefore = props.market === 'amazon' ? 5 : 3
      const maxDate = dayjs().subtract(daysBefore, 'day').endOf('day')
      // earliest allowed date: first day of the first month
      validDateObj.start = dayjs(props.monthList[0], 'YYYY-MM')
        .startOf('month')
        .format('YYYY-MM-DD')
      validDateObj.end = maxDate.format('YYYY-MM-DD')
      initDefaultDate()
    }

    // set a sensible default (e.g. two weeks ago) within the valid window
    function initDefaultDate() {
      let d = dayjs().subtract(2, 'week')
      if (d.isBefore(validDateObj.start)) d = dayjs(validDateObj.start)
      if (d.isAfter(validDateObj.end)) d = dayjs(validDateObj.end)
      state.singleDate = d.format('YYYY-MM-DD')
      onSingleDateChange(state.singleDate)
    }

    // watch for prop changes to recalc valid range
    watch(() => [props.market, props.monthList], updateValidDateObj, {
      immediate: true
    })

    // disable dates outside the valid window
    function disabledDateRange(time) {
      const date = dayjs(time)
      return date.isBefore(validDateObj.start) || date.isAfter(validDateObj.end)
    }

    // when user picks a single date, emit start/end(+6 days)/type
    function onSingleDateChange(date) {
      if (!date) return
      const s = dayjs(date)
      const e = s.add(6, 'day')
      emit('update:startDate', s.format('YYYYWW'))
      emit('update:endDate', e.format('YYYYWW'))
      emit('update:dateType', 'week_b')
    }

    return {
      ...toRefs(state),
      disabledDateRange,
      onSingleDateChange
    }
  }
}
</script>

<style scoped lang="scss">
::v-deep .el-date-editor {
  --el-date-editor-width: 180px;
}
</style>
