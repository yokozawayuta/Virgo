<template>
  <el-date-picker
    v-model="selectDate"
    :modelValue="startDate"
    @update:modelValue="updateDate"
    type="week"
    value-format="YYYY-MM-DD"
    :format="formatTxt"
    :placeholder="placeholder"
    :disabled-date="disabledDate"
    :picker-options="{ disabledDate }"
    :label="periodType"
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
    periodType: {
      default: '1'
    },
    market: {
      default: ''
    },
    mode: {
      default: ''
    }
  },
  emits: ['update:startDate', 'update:endDate', 'update:dateType'],
  setup(props, { emit }) {
    dayjs.en.weekStart = props.periodType ?? 1
    dayjs.extend(isoWeek)

    const state = reactive({
      selectDate: '',
      formatTxt: $t('$weekFormat'),
      placeholder: $t('$weekPickerPlaceholder'),
      periodType: props.periodType
    })
    // 週間統計の場合、日付形式は「ymd」形式に設定させる
    const validDateObj = {
      theDateBeforeStart: '',
      start: '',
      end: '',
      theDateAfterEnd: ''
    }
    // 週次統計の場合、今月を選択可能にする
    function updateValidDateObj() {
      const daysBefore = props.market === 'amazon' ? 5 : 3
      const maxSelectableDate = dayjs().subtract(daysBefore, 'day').endOf('day')
      if (props.periodType === '1') {
        const firstIsoMonday = dayjs(props.monthList[0], 'YYYY-MM')
          .startOf('month')
          .startOf('isoWeek')
        const lastIsoMonday = dayjs(maxSelectableDate).startOf('isoWeek')

        validDateObj.start = firstIsoMonday.format('YYYY-MM-DD')
        validDateObj.end = lastIsoMonday.add(6, 'day').format('YYYY-MM-DD')
      } else if (props.periodType === '2') {
        const firstOfMonth = dayjs(props.monthList[0], 'YYYY-MM').startOf(
          'month'
        )
        validDateObj.start = firstOfMonth.format('YYYY-MM-DD')
        validDateObj.end = maxSelectableDate.format('YYYY-MM-DD')
      } else {
        const sorted = [...props.monthList].sort((a, b) => a.localeCompare(b))
        validDateObj.start = dayjs(sorted[0], 'YYYY-MM')
          .startOf('month')
          .format('YYYY-MM-DD')
        validDateObj.end = dayjs(sorted[sorted.length - 1], 'YYYY-MM')
          .endOf('month')
          .format('YYYY-MM-DD')
      }
      validDateObj.theDateBeforeStart = dayjs(validDateObj.start)
        .subtract(1, 'day')
        .format('YYYY-MM-DD')
      validDateObj.theDateAfterEnd = dayjs(validDateObj.end)
        .add(1, 'day')
        .format('YYYY-MM-DD')

      initDefaultDate()
    }

    // 再計算する props の監視に monthList も加えておくと安心
    watch(
      () => [props.periodType, props.market, props.monthList],
      updateValidDateObj,
      { immediate: true }
    )

    updateValidDateObj()

    // 無効ステータスを設定する。パラメータは現在の日付。
    const disabledDate = (time) => {
      const date = dayjs(time)
      const start = dayjs(validDateObj.start)
      const end = dayjs(validDateObj.end)

      if (props.periodType === '2') {
        return date.isBefore(start) || date.isAfter(end)
      }
      if (date.isBefore(start) || date.isAfter(end)) {
        return true
      }
      const isoMonday = date.startOf('isoWeek')
      const isoSunday = date.endOf('isoWeek')
      return isoMonday.isBefore(start) || isoSunday.isAfter(end)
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
