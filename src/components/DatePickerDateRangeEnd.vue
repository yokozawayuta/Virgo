<template>
  <el-date-picker
    :key="startLocal"
    v-model="singleDate"
    type="date"
    :clearable="false"
    :placeholder="placeholder"
    :disabled-date="disabledDateRange"
    :disabled="!startLocal"
    @change="onEndChange"
    :cell-class-name="cellClassName"
    class="form-md"
    @visible-change="onPickerVisibleChange"
  />
</template>

<script>
import { reactive, toRefs, watch, onMounted, ref, nextTick } from 'vue'
// import { useRoute } from 'vue-router'

import dayjs from 'dayjs'
import minMax from 'dayjs/plugin/minMax'
import { ElMessage } from 'element-plus'
import $ from 'jquery'
import tippy from 'tippy.js'

import 'tippy.js/dist/tippy.css'
import 'tippy.js/themes/light-border.css'
import { $t } from '@/boot/i18n'
dayjs.extend(minMax)

export default {
  name: 'DatePickerDateRangeEnd',
  props: {
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    market: { type: String, default: '' },
    monthList: { type: Array, default: () => [] },
    limitStart: {
      type: String,
      default: ''
    }
  },
  emits: ['update:endDate', 'update:dateType'],
  setup(props, { emit, expose }) {
    // const route = useRoute()
    
    const state = reactive({
      singleDate: '',
      placeholder: $t('$weekPickerPlaceholder')
    })
    const startLocal = ref('')
    const validDateObj = { start: dayjs(), end: dayjs() }

    // function shouldShowDefaultDate() {
    //   // URLに日付パラメータがあり、まだ適用されていない場合は、デフォルト日付を表示しない
    //   if (route.query?.date_type && route.query?.date_start && route.query?.date_end && route.query?.applied !== '1') {
    //     return false
    //   }
    //   // それ以外の場合は、デフォルト日付を表示できる
    //   return true
    // }

    function computeValidRange() {
      const daysBefore = props.market === 'amazon' ? 5 : 3
      validDateObj.end = dayjs().subtract(daysBefore, 'day').endOf('day')
      validDateObj.start = dayjs(props.monthList[0], 'YYYY-MM').startOf('month')
      
      // 初期値がある場合は、それを使用する
      if (props.endDate) {
        // endDateは終了日なので、対応する週の開始日を見つける必要がある
        // コンポーネント内部のselectDateは週の開始日を保存しているため
        const endDate = dayjs(props.endDate, 'YYYY-MM-DD')
        const startOfWeek = endDate.subtract(6, 'day').startOf('isoWeek')
        state.singleDate = startOfWeek.toDate()
      } else {
        // 初期値がなく、デフォルト日付を表示できる場合は、initDefaultDateを呼び出す
        initDefaultDate()
      }
    }

    function initDefaultDate() {
      if (props.endDate) {
        state.singleDate = dayjs(props.endDate).toDate()
        return
      }
      const daysBefore = props.market === 'amazon' ? 5 : 3
      let d = dayjs().subtract(daysBefore, 'day')

      if (d.isAfter(validDateObj.end)) d = validDateObj.end
      if (d.isBefore(validDateObj.start)) d = validDateObj.start

      state.singleDate = d.toDate()
      emit('update:endDate', d.format('YYYY-MM-DD'))
      emit('update:dateType', 'week_b')
    }

    function resetToStartPlus6() {
      if (!startLocal.value) {
        state.singleDate = null
        return emit('update:endDate', '')
      }
      const d = dayjs(startLocal.value, 'YYYY-MM-DD').add(6, 'day')
      const diff = d.diff(dayjs(startLocal.value, 'YYYY-MM-DD'), 'day')
      if (
        d.isBefore(validDateObj.start) ||
        d.isAfter(validDateObj.end) ||
        diff < 6 ||
        (diff + 1) % 7 !== 0
      ) {
        state.singleDate = null
        return emit('update:endDate', '')
      }
      state.singleDate = d.toDate()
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
        state.singleDate = null
        emit('update:endDate', '')
        return
      }
      const d0 = dayjs(props.startDate, 'YYYY-MM-DD').add(6, 'day')
      if (
        d0.isBefore(validDateObj.start) ||
        d0.isAfter(validDateObj.end) ||
        !isValid7DayBlock(props.startDate, d0.format('YYYY-MM-DD'))
      ) {
        state.singleDate = null
        emit('update:endDate', '')
        return
      }
      state.singleDate = d0.toDate()
      emit('update:endDate', d0.format('YYYY-MM-DD'))
      emit('update:dateType', 'week_b')
    }
    expose({ reset, resetToStartPlus6, initDefaultDate })

    function disabledDateRange(time) {
      const d = dayjs(time)
      const contractStart = dayjs(props.monthList[0], 'YYYY-MM').startOf(
        'month'
      )
      const daysBefore = props.market === 'amazon' ? 5 : 3
      const endLimit = dayjs().subtract(daysBefore, 'day').endOf('day')
      const halfYearLater = dayjs(startLocal.value).add(6, 'month').endOf('day')
      const maxEnd = dayjs.min(endLimit, halfYearLater)

      if (d.isBefore(contractStart) || d.isAfter(maxEnd)) {
        return true
      }
      if (!startLocal.value) {
        return true
      }

      const start = dayjs(startLocal.value, 'YYYY-MM-DD')
      const diff = d.diff(start, 'day')
      return diff < 6 || (diff + 1) % 7 !== 0
    }

    function cellClassName({ date, type }) {
      if (type !== 'date' || !startLocal.value) return ''
      const diff = dayjs(date).diff(
        dayjs(startLocal.value, 'YYYY-MM-DD'),
        'day'
      )
      return diff >= 6 && (diff + 1) % 7 === 0 ? 'end-highlight' : ''
    }

    const isFirstEndInit = ref(true)
    const hasUserCleared = ref(false)

    function onEndChange(date) {
      if (date) {
        const d = dayjs(date)
        const diff = d.diff(dayjs(startLocal.value, 'YYYY-MM-DD'), 'day')
        if (diff < 6 || (diff + 1) % 7 !== 0) {
          ElMessage.warning('開始日から7日単位でしか選択できません')
          state.singleDate = ''
          return emit('update:endDate', '')
        }
        state.singleDate = d.toDate()
        emit('update:endDate', d.format('YYYY-MM-DD'))
        emit('update:dateType', 'week_b')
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
      () => [props.market, props.monthList],
      async () => {
        computeValidRange()
        await nextTick()
        initDefaultDate()
      },
      { immediate: true }
    )

    watch(
      () => props.startDate,
      async (newStart) => {
        if (newStart === '') {
          return
        }
        startLocal.value = newStart
        await nextTick()

        const end = state.singleDate ? dayjs(state.singleDate) : null

        const start = dayjs(newStart, 'YYYY-MM-DD')
        const validUntil = start.add(6, 'month').endOf('day')

        const isValid =
          !!end &&
          end.isSameOrAfter(start) &&
          end.isSameOrBefore(validUntil) &&
          isValid7DayBlock(start.format('YYYY-MM-DD'), end.format('YYYY-MM-DD'))

        if (!isValid) {
          resetToStartPlus6()
        }
      },
      { immediate: true, flush: 'post' }
    )

    onMounted(() => {
      computeValidRange()
      initDefaultDate()
    })

    return {
      ...toRefs(state),
      disabledDateRange,
      cellClassName,
      onEndChange,
      resetToStartPlus6,
      startLocal,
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
