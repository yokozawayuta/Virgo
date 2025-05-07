<template>
  <el-date-picker
    v-model="endDate"
    type="date"
    :placeholder="placeholder"
    :disabled-date="disabledDateRange"
    :disabled="!startDate"
    @change="onEndChange"
    :cell-class-name="cellClassName"
    class="form-md"
  />
</template>

<script>
import { reactive, toRefs, watch, onMounted } from 'vue'

import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'

import { $t } from '@/boot/i18n'

export default {
  name: 'DatePickerDateRangeEnd',
  props: {
    startDate: { type: String, default: '' },
    market: { type: String, default: '' },
    monthList: { type: Array, default: () => [] }
  },
  emits: ['update:endDate', 'update:dateType'],
  setup(props, { emit, expose }) {
    const state = reactive({
      endDate: '',
      placeholder: $t('$weekPickerPlaceholder')
    })

    const validDateObj = { start: dayjs(), end: dayjs() }

    function computeValidRange() {
      const daysBefore = props.market === 'amazon' ? 5 : 3
      validDateObj.end = dayjs().subtract(daysBefore, 'day').endOf('day')

      const contractStart = dayjs(props.monthList[0], 'YYYY-MM').startOf(
        'month'
      )
      const halfYearAgo = dayjs().subtract(6, 'month').startOf('day')

      validDateObj.start = contractStart.isAfter(halfYearAgo)
        ? contractStart
        : halfYearAgo
    }

    function updateValidDateObj() {
      const daysBefore = props.market === 'amazon' ? 5 : 3
      validDateObj.end = dayjs().subtract(daysBefore, 'day').endOf('day')
      const halfYearAgo = dayjs().subtract(6, 'month').startOf('day')
      const contractStart = dayjs(props.monthList[0], 'YYYY-MM').startOf(
        'month'
      )
      validDateObj.start = contractStart.isAfter(halfYearAgo)
        ? contractStart.format('YYYY-MM-DD')
        : halfYearAgo.format('YYYY-MM-DD')
    }

    function initDefaultDate() {
      const daysBefore = props.market === 'amazon' ? 5 : 3
      let d = dayjs().subtract(daysBefore, 'day')

      if (d.isAfter(validDateObj.end)) d = validDateObj.end
      if (d.isBefore(validDateObj.start)) d = validDateObj.start

      state.endDate = d.toDate()
      emit('update:endDate', d.format('YYYY-MM-DD'))
      emit('update:dateType', 'week_b')
    }

    function resetToStartPlus6() {
      if (!props.startDate) {
        state.endDate = null
        emit('update:endDate', '')
        return
      }
      const d = dayjs(props.startDate, 'YYYY-MM-DD').add(6, 'day')

      const diff = d.diff(dayjs(props.startDate, 'YYYY-MM-DD'), 'day')
      if (
        d.isBefore(validDateObj.start) ||
        d.isAfter(validDateObj.end) ||
        diff < 6 ||
        (diff + 1) % 7 !== 0
      ) {
        state.endDate = null
        emit('update:endDate', '')
        return
      }

      state.endDate = d.toDate()
      emit('update:endDate', d.format('YYYY-MM-DD'))
      emit('update:dateType', 'week_b')
    }

    function isValid7DayBlock(start, end) {
      const s = dayjs(start, 'YYYY-MM-DD')
      const e = dayjs(end, 'YYYY-MM-DD')
      const diff = e.diff(s, 'day')
      return diff >= 6 && (diff + 1) % 7 === 0
    }

    function reset() {
      if (!props.startDate) {
        state.endDate = null
        emit('update:endDate', '')
        return
      }
      const d0 = dayjs(props.startDate, 'YYYY-MM-DD').add(6, 'day')
      if (
        d0.isBefore(validDateObj.start) ||
        d0.isAfter(validDateObj.end) ||
        !isValid7DayBlock(props.startDate, d0.format('YYYY-MM-DD'))
      ) {
        state.endDate = null
        emit('update:endDate', '')
        return
      }
      state.endDate = d0.toDate()
      emit('update:endDate', d0.format('YYYY-MM-DD'))
      emit('update:dateType', 'week_b')
    }
    expose({ reset })

    function disabledDateRange(time) {
      const d = dayjs(time)
      if (d.isBefore(validDateObj.start) || d.isAfter(validDateObj.end))
        return true
      if (!props.startDate) return true

      const diff = d.diff(dayjs(props.startDate, 'YYYY-MM-DD'), 'day')
      return diff < 6 || (diff + 1) % 7 !== 0
    }

    function cellClassName({ date, type }) {
      if (type !== 'date' || !props.startDate) return ''
      const diff = dayjs(date).diff(dayjs(props.startDate, 'YYYY-MM-DD'), 'day')
      return diff >= 6 && (diff + 1) % 7 === 0 ? 'end-highlight' : ''
    }

    function onEndChange(date) {
      if (!date) return
      const d = dayjs(date)
      const diff = d.diff(dayjs(props.startDate, 'YYYY-MM-DD'), 'day')
      if (diff < 6 || (diff + 1) % 7 !== 0) {
        ElMessage.warning('開始日から7日単位でしか選択できません')
        state.endDate = ''
        emit('update:endDate', '')
        return
      }
      state.endDate = d.toDate()
      emit('update:endDate', d.format('YYYY-MM-DD'))
      emit('update:dateType', 'week_b')
    }

    watch(
      () => [props.market, props.monthList],
      () => {
        updateValidDateObj()
        initDefaultDate()
      },
      { immediate: true }
    )

    watch(
      () => props.startDate,
      (newStart) => {
        if (!newStart) {
          state.endDate = null
          emit('update:endDate', '')
        } else if (
          !isValid7DayBlock(newStart, dayjs(state.endDate).format('YYYY-MM-DD'))
        ) {
          reset()
        }
      }
    )

    onMounted(() => {
      computeValidRange()
      initDefaultDate()
    })
    watch(() => props.startDate, resetToStartPlus6)

    return {
      ...toRefs(state),
      disabledDateRange,
      cellClassName,
      onEndChange
    }
  }
}
</script>

<style scoped lang="scss">
:deep(.el-date-editor) {
  --el-date-editor-width: 180px;
}
</style>
