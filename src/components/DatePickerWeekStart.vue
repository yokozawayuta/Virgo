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
import { ref, reactive, toRefs, watch, computed, nextTick } from 'vue'
// import { useRoute } from 'vue-router'

import dayjs from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'
import $ from 'jquery'
import tippy from 'tippy.js'

import 'tippy.js/dist/tippy.css'
import 'tippy.js/themes/light-border.css'

export default {
  name: 'DatePickerWeekStart',
  props: {
    periodType: { type: [String, Number], default: 1 },
    startDate: { type: String, default: '' },
    market: { type: String, default: '' },
    monthList: { type: Array, default: () => [] }
  },
  emits: ['update:startDate', 'update:dateType'],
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
      return start.format('YYYY-MM-DD')
    })

    let startMonday = null

    // function shouldShowDefaultDate() {
    //   // URLに日付パラメータがあり、まだ適用されていない場合は、デフォルト日付を表示しない
    //   console.log('shouldShowDefaultDate', route.query)
    //   if (route.query?.date_type && route.query?.date_start && route.query?.applied !== '1') {
    //     console.log('apply to 1')
    //     route.query.applied = '1'
    //     return false
    //   }
    //   // それ以外の場合は、デフォルト日付を表示できる
    //   return true
    // }

    function updateValidDateObj() {
      const firstOfMonth = dayjs(props.monthList[0], 'YYYY-MM').startOf('month')
      const offset = (1 - firstOfMonth.day() + 7) % 7
      startMonday = firstOfMonth.add(offset, 'day').startOf('isoWeek')

      // 初期値がある場合は、それを使用する
      if (props.startDate) {
        console.log('props.startDate', props.startDate)
        state.selectDate = props.startDate
      } else {
        console.log('shouldShowDefaultDate')
        // 初期値がなく、デフォルト日付を表示できる場合は、initDefaultDateを呼び出す
        initDefaultDate()
      }
    }

    function disabledDateIso(time) {
      const monday = dayjs(time).startOf('isoWeek')
      if (monday.isBefore(startMonday)) return true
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
      if (props.startDate) {
        return
      }

      const daysBefore = props.market === 'amazon' ? 5 : 3
      const recencyMaxMonday = dayjs()
        .subtract(daysBefore, 'day')
        .startOf('isoWeek')
      let latestValid = recencyMaxMonday.subtract(1, 'week')

      if (latestValid.isBefore(startMonday)) {
        latestValid = startMonday
      }

      const formatted = latestValid.format('YYYY-MM-DD')
      state.selectDate = formatted
      emit('update:startDate', formatted)
      emit('update:dateType', props.periodType === 1 ? 'week_a' : 'week')
    }

    const isFirstEndInit = ref(true)
    const hasUserCleared = ref(false)

    function onIsoChange(val) {
      if (val) {
        const w = dayjs(val).format('YYYY-MM-DD')
        emit('update:startDate', w)
        emit('update:dateType', props.periodType === 1 ? 'week_a' : 'week')
        hasUserCleared.value = false
        return
      }
      if (isFirstEndInit.value) {
        isFirstEndInit.value = false
        return
      }
      hasUserCleared.value = true
      emit('update:startDate', '')
    }

    function resetForm() {
      state.selectDate = ''
    }
    expose({ reset: resetForm, initDefaultDate })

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

    watch(
      () => [props.market, props.monthList, props.periodType],
      () => {
        console.log('updateValidDateObj')
        updateValidDateObj()
      },
      { immediate: true }
    )

    // 监听 startDate 的变化
    watch(
      () => props.startDate,
      (newStartDate) => {
        if (newStartDate) {
          state.selectDate = newStartDate
        } else {
          // 如果 startDate 被清空，也清空组件的内部状态
          state.selectDate = ''
        }
      },
      { immediate: true }
    )

    return {
      ...toRefs(state),
      disabledDateIso,
      onIsoChange,
      resetForm,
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
