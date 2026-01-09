<template>
  <el-date-picker
    v-model="singleDate"
    type="date"
    :clearable="false"
    :placeholder="placeholder"
    :disabled-date="disabledDateRange"
    @change="onStartChange"
    @clear="onStartClear"
    class="form-md"
    @visible-change="onPickerVisibleChange"
  />
</template>

<script>
import { ref, reactive, toRefs, watch, nextTick } from 'vue'
// import { useRoute } from 'vue-router'

import dayjs from 'dayjs'
import $ from 'jquery'
import tippy from 'tippy.js'

import 'tippy.js/dist/tippy.css'
import 'tippy.js/themes/light-border.css'
import { $t } from '@/boot/i18n'

export default {
  name: 'DatePickerDateRangeStart',
  props: {
    market: { type: String, default: '' },
    monthList: { type: Array, default: () => [] },
    startDate: { type: String, default: '' }
  },
  emits: ['update:startDate', 'update:dateType'],
  setup(props, { emit, expose }) {
    // const route = useRoute()
    
    const state = reactive({
      singleDate: '',
      placeholder: $t('$weekPickerPlaceholder')
    })
    const validDateObj = reactive({ start: '', end: '' })

    // function shouldShowDefaultDate() {
    //   // URLに日付パラメータがあり、まだ適用されていない場合は、デフォルト日付を表示しない
    //   if (route.query?.date_type && route.query?.date_start && route.query?.applied !== '1') {
    //     return false
    //   }
    //   // それ以外の場合は、デフォルト日付を表示できる
    //   return true
    // }

    function updateValidDateObj() {
      const daysBefore = props.market === 'amazon' ? 5 : 3
      validDateObj.end = dayjs()
        .subtract(daysBefore, 'day')
        .endOf('day')
        .format('YYYY-MM-DD')
      validDateObj.start = dayjs(props.monthList[0], 'YYYY-MM')
        .startOf('month')
        .format('YYYY-MM-DD')
      
      // 初期値がある場合は、それを使用する
      if (props.startDate) {
        state.singleDate = dayjs(props.startDate).toDate()
      } else {
        // 初期値がなく、デフォルト日付を表示できる場合は、initDefaultDateを呼び出す
        initDefaultDate(daysBefore)
      }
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
    
    // 监听 startDate 的变化
    watch(() => props.startDate, (newStartDate) => {
      if (newStartDate) {
        state.singleDate = dayjs(newStartDate).toDate()
      } else {
        // 如果 startDate 被清空，也清空组件的内部状态
        state.singleDate = null
      }
    }, { immediate: true })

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

    return {
      ...toRefs(state),
      disabledDateRange,
      onStartChange,
      onStartClear,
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
