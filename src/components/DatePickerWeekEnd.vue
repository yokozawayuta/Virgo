<template>
  <el-date-picker
    v-model="selectDate"
    type="week"
    :format="formatTxt"
    value-format="YYYY-MM-DD"
    :disabled-date="disabledDateIso"
    @change="onIsoChange"
    class="form-md"
    :clearable="false"
    @visible-change="onPickerVisibleChange"
  />
</template>

<script>
import { reactive, toRefs, watch, ref, nextTick, computed } from 'vue'
// import { useRoute } from 'vue-router'

import dayjs from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'
import $ from 'jquery'
import tippy from 'tippy.js'

import 'tippy.js/dist/tippy.css'
import 'tippy.js/themes/light-border.css'

export default {
  name: 'DatePickerWeekEnd',
  props: {
    periodType: { type: [String, Number], default: 1 },
    market: { type: String, default: '' },
    monthList: { type: Array, default: () => [] },
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' }
  },
  emits: ['update:endDate', 'update:dateType'],
  setup(props, { emit, expose }) {
    // const route = useRoute()

    dayjs.en.weekStart = props.periodType || 1
    dayjs.extend(isoWeek)

    const state = reactive({
      selectDate: ''
    })

    const formatTxt = computed(() => {
      if (!state.selectDate) return ''
      const start = dayjs(state.selectDate)
      const end = start.isoWeekday(7)
      return end.format('YYYY-MM-DD')
    })

    const startLocal = ref('')
    const validDate = reactive({
      startMonday: dayjs(),
      limitMonday: dayjs().add(100, 'year')
    })

    // function shouldShowDefaultDate() {
    //   // URLに日付パラメータがあり、まだ適用されていない場合は、デフォルト日付を表示しない
    //   if (route.query?.date_type && route.query?.date_start && route.query?.date_end && route.query?.applied !== '1') {
    //     return false
    //   }
    //   // それ以外の場合は、デフォルト日付を表示できる
    //   return true
    // }

    function updateValidDateObj() {
      const firstOfMonth = dayjs(props.monthList[0], 'YYYY-MM').startOf('month')
      const offset = (1 - firstOfMonth.day() + 7) % 7
      validDate.startMonday = firstOfMonth.add(offset, 'day').startOf('isoWeek')
      if (startLocal.value) {
        const mDate = dayjs(startLocal.value, 'YYYY-MM-DD')
        const year = mDate.year()
        const week = mDate.isoWeek()
        const sm = dayjs().year(year).isoWeek(week).startOf('isoWeek')
        validDate.limitMonday = sm.add(26, 'week')
      } else {
        validDate.limitMonday = dayjs().add(100, 'year')
      }

      // 初期値がある場合は、それを使用する
      if (props.endDate) {
        // endDateは終了日なので、対応する週の開始日を見つける必要がある
        // コンポーネント内部のselectDateは週の開始日を保存しているため
        const endDate = dayjs(props.endDate, 'YYYY-MM-DD')
        const startOfWeek = endDate.subtract(6, 'day').startOf('isoWeek')
        state.selectDate = startOfWeek.format('YYYY-MM-DD')
      } else {
        // 初期値がなく、デフォルト日付を表示できる場合は、initDefaultDateを呼び出す
        initDefaultDate()
      }
    }

    function disabledDateIso(time) {
      const monday = dayjs(time).startOf('isoWeek')
      if (monday.isBefore(validDate.startMonday)) return true
      if (startLocal.value) {
        const startMondayLocal = dayjs(startLocal.value, 'YYYY-MM-DD').startOf(
          'isoWeek'
        )
        if (monday.isBefore(startMondayLocal)) {
          return true
        }
      }
      if (monday.isAfter(validDate.limitMonday)) return true
      const daysBefore = props.market === 'amazon' ? 5 : 3
      const cutoffDate = dayjs().subtract(daysBefore, 'day')
      const recencyMaxMonday = cutoffDate.startOf('isoWeek')
      if (monday.isSame(recencyMaxMonday) || monday.isAfter(recencyMaxMonday)) {
        return true
      }
      return false
    }

    function initDefaultDate() {
      // 如果有初始值，直接返回，不设置默认值
      if (props.endDate) {
        return
      }

      if (startLocal.value) {
        const start = dayjs(startLocal.value, 'YYYY-MM-DD').startOf('isoWeek')
        const end = start.add(6, 'day')
        state.selectDate = start.format('YYYY-MM-DD')
        emit('update:endDate', end.format('YYYY-MM-DD'))
        emit('update:dateType', props.periodType === 1 ? 'week_a' : 'week')
      } else {
        const daysBefore = props.market === 'amazon' ? 5 : 3
        const recencyMax = dayjs()
          .subtract(daysBefore, 'day')
          .startOf('isoWeek')
        let latest = recencyMax.subtract(1, 'week')
        if (latest.isBefore(validDate.startMonday)) {
          latest = validDate.startMonday
        }
        const formatted = latest.format('YYYY-MM-DD')
        state.selectDate = formatted
        emit('update:endDate', formatted)
        emit('update:dateType', props.periodType === 1 ? 'week_a' : 'week')
      }
    }
    expose({ initDefaultDate })

    function resetToStartPlusHalfYear() {
      if (!startLocal.value) {
        state.selectDate = ''
        emit('update:endDate', '')
        return
      }
      const year = +startLocal.value.slice(0, 4)
      const week = +startLocal.value.slice(4)
      const sm = dayjs().year(year).isoWeek(week).startOf('isoWeek')
      validDate.limitMonday = sm.add(26, 'week')
      state.selectDate = ''
      emit('update:endDate', '')
    }

    const isFirstSetup = ref(true)

    // date-picker を開いたときに実行
    const onPickerVisibleChange = async (visible) => {
      if (!visible) return

      await nextTick()

      $('.el-picker-panel .el-date-table td.disabled').each(function () {
        const $td = $(this)

        if ($td.attr('data-tooltip-injected')) return

        // tippy をバインド
        tippy(this, {
          content: '最長半年間を一度に選択できます',
          placement: 'right',
          arrow: false,
          delay: [0, 0], // 表示遅延なし
          offset: [10, 5],
          theme: 'light-border' // 任意：見た目調整
        })

        $td.attr('data-tooltip-injected', 'true')
        $td.css('cursor', 'not-allowed')
      })
    }

    // 监听 startDate 的变化，确保 startLocal 同步
    watch(
      () => props.startDate,
      (newStartDate) => {
        if (newStartDate) {
          startLocal.value = newStartDate
        } else {
          startLocal.value = ''
        }
      },
      { immediate: true }
    )

    watch(
      () => props.startDate,
      async (newStart, oldStart) => {
        startLocal.value = newStart
        updateValidDateObj()
        await nextTick()

        const startDateObj = newStart
          ? dayjs(newStart, 'YYYY-MM-DD').startOf('isoWeek')
          : null
        const currentEndDateObj = state.selectDate
          ? dayjs(state.selectDate, 'YYYY-MM-DD').startOf('isoWeek')
          : null

        if (isFirstSetup.value) {
          // 不自动调用 initDefaultDate，让父组件来控制默认值的设置
          isFirstSetup.value = false
        } else if (startDateObj && currentEndDateObj) {
          const diffWeeks = startDateObj.diff(currentEndDateObj, 'week')

          if (diffWeeks > 0) {
            const corrected = startDateObj.add(1, 'week')
            state.selectDate = corrected.format('YYYY-MM-DD')
            emit('update:endDate', corrected.add(6, 'day').format('YYYY-MM-DD'))
          } else {
            const weekDiff = Math.abs(
              startDateObj.diff(currentEndDateObj, 'week')
            )
            if (weekDiff > 26) {
              state.selectDate = startDateObj.format('YYYY-MM-DD')
              emit(
                'update:endDate',
                startDateObj.add(6, 'day').format('YYYY-MM-DD')
              )
            }
          }
        }
      },
      { immediate: true }
    )

    watch(
      () => props.endDate,
      (newEnd) => {
        if (newEnd) {
          const startOfWeek = dayjs(newEnd, 'YYYY-MM-DD').startOf('isoWeek')
          state.selectDate = startOfWeek.format('YYYY-MM-DD')
        }
      }
    )

    watch(
      () => [props.market, props.monthList],
      async () => {
        if (isFirstSetup.value) {
          updateValidDateObj()
          await nextTick()
          // 不自动调用 initDefaultDate，让父组件来控制默认值的设置
        }
      },
      { immediate: true }
    )

    const isFirstEndInit = ref(true)
    const hasUserCleared = ref(false)

    function onIsoChange(val) {
      if (val) {
        const start = dayjs(val).startOf('isoWeek')
        const end = start.add(6, 'day')
        emit('update:endDate', end.format('YYYY-MM-DD'))
        emit('update:dateType', props.periodType === 1 ? 'week_a' : 'week')
        hasUserCleared.value = false
        return
      }
      if (isFirstEndInit.value) {
        isFirstEndInit.value = false
        hasUserCleared.value = true
        emit('update:endDate', '')
        return
      }
      hasUserCleared.value = true
      emit('update:endDate', '')
    }

    return {
      ...toRefs(state),
      disabledDateIso,
      onIsoChange,
      resetToStartPlusHalfYear,
      formatTxt,
      onPickerVisibleChange
    }
  }
}
</script>

<style scoped lang="scss">
:deep(.el-date-editor) {
  --el-date-editor-width: 180px;
}
</style>
