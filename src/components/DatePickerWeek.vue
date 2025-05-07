<template>
  <el-date-picker
    v-model="selectDate"
    type="week"
    :format="formatTxt"
    value-format="YYYY-MM-DD"
    :disabled-date="disabledDateIso"
    @change="onIsoChange"
    class="form-md"
  />
</template>

<script>
import { reactive, toRefs, watch } from 'vue'

import dayjs from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'

import { $t } from '@/boot/i18n'

export default {
  name: 'DatePickerWeek',
  props: {
    periodType: {
      type: [String, Number],
      default: 1
    },
    market: {
      type: String,
      default: ''
    },
    monthList: {
      type: Array,
      default: () => []
    }
  },
  emits: ['update:startDate', 'update:endDate', 'update:dateType'],
  setup(props, { emit }) {
    dayjs.en.weekStart = props.periodType || 1
    dayjs.extend(isoWeek)

    const state = reactive({
      selectDate: '',
      formatTxt: $t('$weekFormat')
    })

    const validDateObj = reactive({
      start: '',
      end: ''
    })

    // 有効な週範囲を計算
    function updateValidDateObj() {
      const daysBefore = props.market === 'amazon' ? 5 : 3
      const maxDate = dayjs().subtract(daysBefore, 'day').endOf('day')
      const lastIsoMonday = maxDate.startOf('isoWeek')

      // 最古のiso週開始
      const contractFirstIso = dayjs(props.monthList[0], 'YYYY-MM')
        .startOf('month')
        .startOf('isoWeek')

      const limit26Iso = dayjs().subtract(26, 'week').startOf('isoWeek')

      // 有効開始日は契約開始か半年(26週)前の、より遅い方
      const startIsoMonday = contractFirstIso.isAfter(limit26Iso)
        ? contractFirstIso
        : limit26Iso

      validDateObj.start = startIsoMonday.format('YYYY-MM-DD')
      validDateObj.end = lastIsoMonday.add(6, 'day').format('YYYY-MM-DD')
      initDefaultDate()
    }

    // 初期選択を設定
    function initDefaultDate() {
      // 先週の iso 週開始
      state.selectDate = dayjs()
        .subtract(1, 'week')
        .startOf('isoWeek')
        .format('YYYY-MM-DD')
      // emit
      const w = dayjs(state.selectDate).format('YYYYWW')
      emit('update:startDate', w)
      emit('update:endDate', w)
      emit('update:dateType', props.periodType === 1 ? 'week_a' : 'week')
    }

    // props 変更時に再計算
    watch(
      () => [props.periodType, props.market, props.monthList],
      updateValidDateObj,
      { immediate: true }
    )

    // ISO週選択の disable
    function disabledDateIso(time) {
      const d = dayjs(time)
      const monday = d.startOf('isoWeek')
      return (
        monday.isBefore(dayjs(validDateObj.start)) ||
        monday.isAfter(dayjs(validDateObj.end).subtract(6, 'day'))
      )
    }

    // 変更ハンドラ
    function onIsoChange(val) {
      const w = dayjs(val).format('YYYYWW')
      emit('update:startDate', w)
      emit('update:endDate', w)
      emit('update:dateType', props.periodType === 1 ? 'week_a' : 'week')
    }

    return {
      ...toRefs(state),
      disabledDateIso,
      onIsoChange
    }
  }
}
</script>

<style scoped lang="scss">
::v-deep .el-date-editor {
  --el-date-editor-width: 180px;
}
</style>
