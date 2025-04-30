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
        const m = dayjs(validMonthObj.end).month() + 1
        state.selectMonth = [
          dayjs(endMonth).subtract(m, 'month').format('YYYY-MM'),
          endMonth
        ]

        updateMonth(state.selectMonth)
      }
    }
    updateValidMonthObj()

    const disableMonth = (time) => {
      const dt = dayjs(time)
      return !(
        dt.isAfter(validMonthObj.start) && dt.isBefore(validMonthObj.end)
      )
    }
    watch(
      () => props.monthList,
      () => {
        updateValidMonthObj()
      },
      { deep: true }
    )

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
