<template>
  <div>
    <el-date-picker
      v-model="selectMonth"
      type="monthrange"
      value-format="YYYY-MM"
      unlink-panels="true"
      clearable="false"
      clear-icon=""
      :modelValue="startMonth"
      @update:modelValue="updateMonth"
      range-separator="-"
      :start-placeholder="startMonthText"
      :end-placeholder="endMonthText"
      :picker-options="{ disabledDate: disableMonth }"
      :disabled-date="disableMonth"
      :default-value="defaultDate"
    ></el-date-picker>
  </div>
</template>
<script>
import { reactive, toRefs, watch } from 'vue'

import dayjs from 'dayjs'

import { $t } from '@/boot/i18n'
export default {
  name: 'DatePickerMonthRange',
  props: {
    monthList: {
      default() {
        return ['2021-01']
      }
    },
    startMonth: {
      type: String,
      default: ''
    },
    endMonth: {
      type: String,
      default: ''
    },
    dateType: {
      type: String,
      default: ''
    }
  },
  emits: ['update:startMonth', 'update:endMonth', 'update:dateType'],
  setup(props, { emit }) {
    const state = reactive({
      selectMonth: [],
      defaultDate: [
        dayjs().subtract(1, 'year').format('YYYY-MM-DD'),
        dayjs().format('YYYY-MM-DD')
      ],
      startMonthText: $t('$startMonth'),
      endMonthText: $t('$endMonth')
    })

    const validMonthObj = {
      start: '',
      end: ''
    }
    function updateValidMonthObj() {
      if (props.monthList.length > 0) {
        validMonthObj.start = dayjs(props.monthList[0])
          .startOf('week')
          .format('YYYY-MM-DD')
        validMonthObj.end = dayjs(props.monthList[props.monthList.length - 1])
          .endOf('month')
          .format('YYYY-MM-DD')
        state.defaultDate = [
          dayjs(validMonthObj.end).subtract(1, 'year').format('YYYY-MM-DD'),
          validMonthObj.end
        ]
        const endMonth = dayjs(validMonthObj.end).format('YYYY-MM')
        const lastYear = dayjs(validMonthObj.end).year() - 1
        const decMonth = `${lastYear}-12`
        let startMonth
        if (props.monthList.includes(decMonth)) {
          startMonth = decMonth
        } else {
          const m = dayjs(validMonthObj.end).month() + 1
          startMonth = dayjs(endMonth).subtract(m, 'month').format('YYYY-MM')
        }
        state.selectMonth = [startMonth, endMonth]
      }
    }
    updateValidMonthObj()

    watch(
      () => props.monthList,
      (months) => {
        if (!months.length) return
        validMonthObj.start = dayjs(months[0])
          .startOf('month')
          .format('YYYY-MM-DD')
        validMonthObj.end = dayjs(months.at(-1))
          .endOf('month')
          .format('YYYY-MM-DD')
        state.defaultDate = [
          dayjs(validMonthObj.end).subtract(1, 'year').format('YYYY-MM-DD'),
          validMonthObj.end
        ]
      },
      { immediate: true }
    )

    watch(
      () => [props.startMonth, props.endMonth, props.dateType],
      ([sm, em, dt]) => {
        if (dt === 'month') {
          state.selectMonth = sm && em ? [sm, em] : []
        }
      },
      { immediate: true }
    )

    watch(
      () => props.monthList,
      () => {
        updateValidMonthObj()
        const endMonth = dayjs(validMonthObj.end).format('YYYY-MM')
        const m = dayjs(validMonthObj.end).month() + 1
        state.selectMonth = [
          dayjs(endMonth).subtract(m, 'month').format('YYYY-MM'),
          endMonth
        ]
        updateMonth(state.selectMonth)
      },
      { immediate: true }
    )

    watch(
      () => props.dateType,
      (dt) => {
        if (dt === 'month') {
          const endMonth =
            props.endMonth || dayjs(validMonthObj.end).format('YYYY-MM')
          const lastYear = dayjs(validMonthObj.end).year() - 1
          const decMonth = `${lastYear}-12`
          const startMonth = props.startMonth
            ? props.startMonth
            : props.monthList.includes(decMonth)
            ? decMonth
            : dayjs(endMonth).subtract(1, 'year').format('YYYY-MM')
          state.selectMonth = [startMonth, endMonth]
          updateMonth(state.selectMonth)
        }
      },
      { immediate: true }
    )

    // const disableMonth = (time) => {
    //   const dt = dayjs(time)
    //   // 「この月が validMonthObj.start より前」 OR 「validMonthObj.end より後」を禁止
    //   return (
    //     dt.isBefore(validMonthObj.start, 'month') ||
    //     dt.isAfter(validMonthObj.end, 'month')
    //   )
    // }
    // ※ dayjs はすでに import されている前提です
    function disableMonth(time) {
      const m = dayjs(time)
      // validMonthObj.start/end は 'YYYY-MM-DD' 文字列として生成済み
      // ここで month 単位の比較をすると、同じ月は isBefore も isAfter も false になるので
      // 結果として start ≤ month ≤ end 全体が選択可能になります
      return (
        m.isBefore(validMonthObj.start, 'month') ||
        m.isAfter(validMonthObj.end, 'month')
      )
    }

    function updateMonth(selectMonthRange) {
      // 月別統計粒度
      emit('update:startMonth', dayjs(selectMonthRange[0]).format('YYYY-MM'))
      emit('update:endMonth', dayjs(selectMonthRange[1]).format('YYYY-MM'))
      emit('update:dateType', 'month')
    }
    return {
      ...toRefs(state),
      updateMonth,
      disableMonth
    }
  }
}
</script>
<style scoped lang="scss">
::v-deep .el-date-editor {
  --el-date-editor-monthrange-width: 180px;
}
</style>
