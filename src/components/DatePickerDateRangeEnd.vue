<template>
  <el-date-picker
    v-model="endDate"
    type="date"
    :placeholder="placeholder"
    :disabled-date="disabledDateRange"
    @change="onEndChange"
    :cell-class-name="cellClassName"
    class="form-md"
  />
</template>

<script>
import { reactive, toRefs, watch } from 'vue'

import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'

import { $t } from '@/boot/i18n'

export default {
  name: 'DatePickerDateRangeEnd',
  props: {
    startDate: { type: String, default: '' }, // 親から YYYYWW で渡す
    market: { type: String, default: '' },
    monthList: { type: Array, default: () => [] }
  },
  emits: ['update:endDate', 'update:dateType'],
  setup(props, { emit, expose }) {
    const state = reactive({
      endDate: '',
      placeholder: $t('$weekPickerPlaceholder')
    })
    const validDateObj = reactive({ start: '', end: '' })

    // 有効範囲の計算
    function updateValidDateObj() {
      const daysBefore = props.market === 'amazon' ? 5 : 3
      validDateObj.end = dayjs().subtract(daysBefore, 'day').endOf('day')
      validDateObj.start = dayjs(props.monthList[0], 'YYYY-MM').startOf('month')
    }

    // 初期値セット (マウント時のみ)
    function initDefaultDate() {
      const daysBefore = props.market === 'amazon' ? 5 : 3
      let d = dayjs().subtract(daysBefore, 'day')
      if (d.isAfter(validDateObj.end)) d = validDateObj.end
      if (d.isBefore(validDateObj.start)) d = validDateObj.start
      state.endDate = d.toDate()
      emit('update:endDate', d.format('YYYY-MM-DD'))
      emit('update:dateType', 'week_b')
    }

    // 7日ブロック判定
    function isValid7DayBlock(start, end) {
      const s = dayjs(start, 'YYYY-MM-DD')
      const e = dayjs(end, 'YYYY-MM-DD')
      const diff = e.diff(s, 'day')
      return diff >= 6 && (diff + 1) % 7 === 0
    }

    // リセット: 開始日 + 6日 を範囲内にクランプ
    function reset() {
      if (!props.startDate) {
        state.endDate = null
        emit('update:endDate', '')
        return
      }
      // 想定終了日
      const d0 = dayjs(props.startDate, 'YYYY-MM-DD').add(6, 'day')

      // 選択不可 or 7日単位ルール外なら空白に戻す
      if (
        d0.isBefore(validDateObj.start) ||
        d0.isAfter(validDateObj.end) ||
        !isValid7DayBlock(props.startDate, d0.format('YYYY-MM-DD'))
      ) {
        state.endDate = null
        emit('update:endDate', '')
        return
      }

      // 問題なければ通常どおりセット
      state.endDate = d0.toDate()
      emit('update:endDate', d0.format('YYYY-MM-DD'))
      emit('update:dateType', 'week_b')
    }

    // ② expose で外部に公開
    expose({ reset })

    // カレンダー選択不可ロジック
    function disabledDateRange(time) {
      const d = dayjs(time)
      if (d.isBefore(validDateObj.start) || d.isAfter(validDateObj.end))
        return true
      if (!props.startDate) return true
      return !isValid7DayBlock(props.startDate, d.format('YYYY-MM-DD'))
    }

    // セルハイライト: 7日区切り
    function cellClassName({ date, type }) {
      if (type !== 'date' || !props.startDate) return ''
      const diff = dayjs(date).diff(dayjs(props.startDate, 'YYYY-MM-DD'), 'day')
      return diff >= 6 && (diff + 1) % 7 === 0 ? 'end-highlight' : ''
    }

    // ユーザー選択時
    function onEndChange(date) {
      if (!date) return
      const d = dayjs(date)
      if (!isValid7DayBlock(props.startDate, d.format('YYYY-MM-DD'))) {
        ElMessage.warning('開始日から7日単位でしか選択できません')
        reset()
        return
      }
      state.endDate = d.toDate()
      emit('update:endDate', d.format('YYYY-MM-DD'))
      emit('update:dateType', 'week_b')
    }

    // 初期化: マウント時に有効範囲 → 初期値
    watch(
      () => [props.market, props.monthList],
      () => {
        updateValidDateObj()
        initDefaultDate()
      },
      { immediate: true }
    )

    // 開始日変更時のみ不正ならリセット
    watch(
      () => props.startDate,
      (newStart) => {
        if (
          !isValid7DayBlock(newStart, dayjs(state.endDate).format('YYYY-MM-DD'))
        ) {
          reset()
        }
      }
    )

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
::v-deep .el-date-editor {
  --el-date-editor-width: 180px;
}

/* 終了セルを強調 */
.end-highlight .el-date-table-cell {
  background-color: #f0f9eb !important;
  color: #67c23a !important;
}
</style>
