<template>
  <el-date-picker
    v-model="selectDate"
    :modelValue="startDate"
    @update:modelValue="updateDate"
    type="week"
    value-format="YYYY-MM-DD"
    :format="formatTxt"
    :picker-options="pickerOptions"
    :placeholder="placeholder"
    :disabled-date="disabledDate"
    :label="aggregationGranularity"
  ></el-date-picker>
</template>
<script>
import { reactive, toRefs, watch } from 'vue'

import dayjs from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'

import { $t } from '@/boot/i18n'

export default {
  name: 'DatePickerWeek',
  props: {
    monthList: {
      default() {
        return ['2021-01']
      }
    },
    aggregationGranularity: {
      default: 1
    }
  },
  emits: ['update:startDate', 'update:endDate', 'update:dateType'],
  setup(props, { emit }) {
    dayjs.en.weekStart = props.aggregationGranularity ?? 1
    dayjs.extend(isoWeek)

    const state = reactive({
      selectDate: '',
      formatTxt: $t('$weekFormat'),
      placeholder: $t('$weekPickerPlaceholder'),
      aggregationGranularity: props.aggregationGranularity
    })
    // 週間統計の場合、日付形式は「ymd」形式に設定させる
    const validDateObj = {
      theDateBeforeStart: '',
      start: '',
      end: '',
      theDateAfterEnd: ''
    }
    function updateValidDateObj() {
      if (props.monthList.length > 0) {
        const monthList = [...props.monthList]
        monthList.sort((a, b) => {
          return a.localeCompare(b)
        })

        validDateObj.start = dayjs(monthList[0]).format('YYYY-MM-DD')
        validDateObj.theDateBeforeStart = dayjs(validDateObj.start)
          .subtract(1, 'day')
          .format('YYYY-MM-DD')

        validDateObj.end = dayjs(monthList[monthList.length - 1])
          .endOf('month')
          .format('YYYY-MM-DD')
        validDateObj.theDateAfterEnd = dayjs(validDateObj.end)
          .add(1, 'day')
          .format('YYYY-MM-DD')

        initDefaultDate()
      }
    }
    updateValidDateObj()

    watch(props, () => {
      dayjs.en.weekStart = props.aggregationGranularity
      updateValidDateObj()
    })

    // 無効ステータスを設定する。パラメータは現在の日付。
    const disabledDate = (time) => {
      const flag =
        dayjs(time).isAfter(validDateObj.theDateBeforeStart) &&
        dayjs(time).isBefore(validDateObj.theDateAfterEnd)
      // 有効時間
      if (flag) {
        return checkWeedIsValid(time) || checkFirstDayOfTheWeekIsValid(time)
      }
      // 無効時間
      return true
    }
    // 現在時刻の週の初めの曜日が有効時間外の場合、現在時刻を選択することはできない。
    function checkFirstDayOfTheWeekIsValid(time) {
      const firstDayOfTheWeek = dayjs(time).startOf('week').format('YYYY-MM-DD')
      return dayjs(firstDayOfTheWeek).isBefore(validDateObj.start)
    }
    // 現在時刻の週末が有効時間外の場合、現在時刻を選択することはできない。
    function checkWeedIsValid(time) {
      const weekend = dayjs(time).endOf('week').format('YYYY-MM-DD')
      return dayjs(weekend).isAfter(validDateObj.end)
    }
    function initDefaultDate() {
      // 指定月
      const month = dayjs(validDateObj.end).format('MM')
      // 今月
      const nowMonth = dayjs().format('MM')

      if (month < nowMonth) {
        // 月の最終日
        const lastDateOfMonth = dayjs(validDateObj.end)
          .endOf('month')
          .format('YYYY-MM-DD')
        if (checkWeedIsValid(lastDateOfMonth)) {
          // 最終週の先週の初日
          state.selectDate = dayjs(lastDateOfMonth)
            .add(-1, 'week')
            .startOf('week')
            .format('YYYY-MM-DD')
        } else {
          // 最終週の初日
          state.selectDate = dayjs(lastDateOfMonth)
            .startOf('week')
            .format('YYYY-MM-DD')
        }
      } else {
        // 先週の初日
        state.selectDate = dayjs()
          .add(-1, 'week')
          .startOf('week')
          .format('YYYY-MM-DD')
      }

      updateDate(state.selectDate)
    }

    watch(
      () => props.monthList,
      () => {
        updateValidDateObj()
      },
      { deep: true }
    )

    function updateDate(startDate) {
      const w = dayjs(startDate).format('YYYYWW')
      emit('update:startDate', w)
      emit('update:endDate', w)
      emit('update:dateType', 'week')
    }
    return {
      ...toRefs(state),
      updateDate,
      disabledDate
    }
  }
}
</script>
<style scoped lang="scss">
::v-deep .el-date-editor {
  --el-date-editor-width: 145px;
}
</style>
