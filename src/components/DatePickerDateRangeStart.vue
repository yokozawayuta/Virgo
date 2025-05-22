<template>
  <el-date-picker
    v-model="singleDate"
    type="date"
    clearable
    :placeholder="placeholder"
    :disabled-date="disabledDateRange"
    @change="onStartChange"
    @clear="onStartClear"
    class="form-md"
  />
</template>

<script>
import { ref, reactive, toRefs, watch } from 'vue'

import dayjs from 'dayjs'

import { $t } from '@/boot/i18n'

export default {
  name: 'DatePickerDateRangeStart',
  props: {
    market: { type: String, default: '' },
    monthList: { type: Array, default: () => [] }
  },
  emits: ['update:startDate', 'update:dateType'],
  setup(props, { emit, expose }) {
    const state = reactive({
      singleDate: '',
      placeholder: $t('$weekPickerPlaceholder')
    })
    const validDateObj = reactive({ start: '', end: '' })

    function updateValidDateObj() {
      const daysBefore = props.market === 'amazon' ? 5 : 3
      validDateObj.end = dayjs()
        .subtract(daysBefore, 'day')
        .endOf('day')
        .format('YYYY-MM-DD')
      validDateObj.start = dayjs(props.monthList[0], 'YYYY-MM')
        .startOf('month')
        .format('YYYY-MM-DD')
      initDefaultDate(daysBefore)
    }

    function reset() {
      const daysBefore = props.market === 'amazon' ? 5 : 3
      const offset = daysBefore + 6
      let d = dayjs().subtract(offset, 'day')
      if (d.isBefore(validDateObj.start)) d = dayjs(validDateObj.start)
      if (d.isAfter(validDateObj.end)) d = dayjs(validDateObj.end)
      state.singleDate = d.toDate()
      emit('update:startDate', d.format('YYYY-MM-DD'))
      emit('update:dateType', 'week_b')
    }

    function initDefaultDate(daysBefore) {
      const offset = daysBefore + 6
      let d = dayjs().subtract(offset, 'day')
      if (d.isBefore(validDateObj.start)) d = dayjs(validDateObj.start)
      if (d.isAfter(validDateObj.end)) d = dayjs(validDateObj.end)
      state.singleDate = d.toDate()
      emit('update:startDate', d.format('YYYY-MM-DD'))
      emit('update:dateType', 'week_b')
    }
    expose({ reset, initDefaultDate })

    function onStartClear() {
      state.singleDate = null
      emit('update:startDate', '')
      emit('update:dateType', '')
    }

    watch(() => [props.market, props.monthList], updateValidDateObj, {
      immediate: true
    })

    watch(
      () => state.singleDate,
      (val) => {
        if (!val) {
          emit('update:startDate', '')
          emit('update:dateType', '')
        }
      }
    )

    function disabledDateRange(time) {
      const d = dayjs(time)
      const latestStart = dayjs(validDateObj.end)
        .subtract(6, 'day')
        .startOf('day')
      return (
        d.isBefore(validDateObj.start, 'day') || d.isAfter(latestStart, 'day')
      )
    }

    const isFirstEndInit = ref(true)
    const hasUserCleared = ref(false)

    function onStartChange(date) {
      if (date) {
        emit('update:startDate', dayjs(date).format('YYYY-MM-DD'))
        emit('update:dateType', 'week_b')
        hasUserCleared.value = false
      }
      if (isFirstEndInit.value) {
        isFirstEndInit.value = false
        return
      }
      hasUserCleared.value = true
      emit('update:endDate', '')
    }

    return {
      ...toRefs(state),
      disabledDateRange,
      onStartChange,
      onStartClear
    }
  }
}
</script>

<style scoped lang="scss">
:deep(.el-date-editor) {
  --el-date-editor-width: 180px;
}
</style>
