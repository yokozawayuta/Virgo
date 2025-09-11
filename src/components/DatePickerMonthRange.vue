<template>
  <div>
    <el-date-picker
      v-if="validMonthReady"
      v-model="selectMonth"
      type="monthrange"
      value-format="YYYY-MM"
      unlink-panels="true"
      clearable="false"
      clear-icon=""
      range-separator="-"
      :start-placeholder="startMonthText"
      :end-placeholder="endMonthText"
      :disabled-date="disableMonth"
      :default-value="defaultDate"
      @change="onChange"
      @visible-change="onPickerVisibleChange"
    ></el-date-picker>
  </div>
</template>
<script>
import {
  ref,
  reactive,
  toRefs,
  watch,
  onMounted,
  nextTick,
  computed
} from 'vue'

import dayjs from 'dayjs'
import $ from 'jquery'

import { $t } from '@/boot/i18n'
export default {
  name: 'DatePickerMonthRange',
  props: {
    market: { type: String, default: '' },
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

    // validMonthObj 初期化
    if (props.monthList?.length) {
      const first = dayjs(props.monthList[0]).startOf('month')
      validMonthObj.start = first.format('YYYY-MM-DD')
      const last = dayjs(props.monthList.at(-1)).endOf('month')
      validMonthObj.end = last.format('YYYY-MM-DD')
    }

    // validMonthObj 完了状態で描画
    const validMonthReady = computed(() => {
      return validMonthObj.start !== '' && validMonthObj.end !== ''
    })

    const localStorageKey = props.market + 'stat-DateRange'
    const savedRange = localStorage.getItem(localStorageKey)
    const isFirstSetup = ref(true)
    if (savedRange) {
      try {
        const parsed = JSON.parse(savedRange)
        if (parsed.start && parsed.end) {
          state.selectMonth = [parsed.start, parsed.end]
          emit('update:startMonth', parsed.start)
          emit('update:endMonth', parsed.end)
          emit('update:dateType', 'month')

          isFirstSetup.value = false
        }
      } catch (e) {
        console.warn('Invalid localStorage value:', e)
      }
    }

    function updateValidMonthObj() {
      if (!props.monthList.length) return

      // 先更新 validMonthObj
      const first = dayjs(props.monthList[0]).startOf('month')
      validMonthObj.start = first.format('YYYY-MM-DD')
      const last = dayjs(props.monthList.at(-1)).endOf('month')
      validMonthObj.end = last.format('YYYY-MM-DD')

      if (props.startMonth && props.endMonth) {
        state.selectMonth = [props.startMonth, props.endMonth]
        return
      }

      state.defaultDate = [
        last.subtract(1, 'year').format('YYYY-MM-DD'),
        validMonthObj.end
      ]
    }
    updateValidMonthObj()

    watch(
      () => props.monthList,
      (months) => {
        if (!months.length) return

        // 先更新 validMonthObj，无论什么情况都要更新
        validMonthObj.start = dayjs(months[0])
          .startOf('month')
          .format('YYYY-MM-DD')
        validMonthObj.end = dayjs(months.at(-1))
          .endOf('month')
          .format('YYYY-MM-DD')

        if (props.startMonth && props.endMonth) {
          state.selectMonth = [props.startMonth, props.endMonth]
          return
        }

        if (isFirstSetup.value) {
          state.defaultDate = [
            dayjs(validMonthObj.end).subtract(1, 'year').format('YYYY-MM-DD'),
            validMonthObj.end
          ]
          const endMonth = dayjs(validMonthObj.end, 'YYYY-MM-DD').format(
            'YYYY-MM'
          )
          const startMonth = endMonth
          state.selectMonth = [startMonth, endMonth]
          onChange(state.selectMonth)
          isFirstSetup.value = false
        }
      },
      { immediate: true }
    )

    watch(
      () => [props.startMonth, props.endMonth, props.dateType],
      ([sm, em, dt]) => {
        if (dt !== 'month') return
        const isValidMonth = (v) =>
          typeof v === 'string' && dayjs(v, 'YYYY-MM', true).isValid()

        if (!isValidMonth(sm) || !isValidMonth(em)) {
          console.warn($t('$invalidMonth'))
          return
        }
        state.selectMonth = [sm, em]
      },
      { immediate: true }
    )

    watch(
      () => props.dateType,
      (dt) => {
        if (dt === 'month') {
          const endMonth =
            props.endMonth || dayjs(validMonthObj.end).format('YYYY-MM')
          const startMonth = props.startMonth || endMonth
          state.selectMonth = [startMonth, endMonth]
          if (isFirstSetup.value) {
            onChange(state.selectMonth)
          }
        }
      },
      { immediate: true }
    )

    function disableMonth(time) {
      const m = dayjs(time)
      return (
        m.isBefore(validMonthObj.start, 'month') ||
        m.isAfter(validMonthObj.end, 'month')
      )
    }

    function onChange(range) {
      const [start, end] = range
      emit('update:startMonth', start ? dayjs(start).format('YYYY-MM') : '')
      emit('update:endMonth', end ? dayjs(end).format('YYYY-MM') : '')
      emit('update:dateType', 'month')

      localStorage.setItem(
        props.market + 'stat-DateRange',
        JSON.stringify({ start, end })
      )
    }

    // monthRange を開いたときに実行
    const onPickerVisibleChange = (visible) => {
      if (!visible) return

      nextTick(() => {
        setTimeout(() => {
          const yearTexts = $('.el-date-range-picker__header > div')
            .map((_, el) => $(el).text().trim())
            .get()

          const currentYear = new Date().getFullYear()
          const leftYear = parseInt(yearTexts[0].replace(/[^\d]/g, ''))
          const rightYear = parseInt(yearTexts[1].replace(/[^\d]/g, ''))

          if (leftYear === currentYear && rightYear === currentYear + 1) {
            const $arrows = $('.el-picker-panel__icon-btn.d-arrow-left')

            if ($arrows.length >= 2) {
              $arrows.eq(0).click()

              const waitUntilEnabledAndClick = () => {
                const $rightArrow = $arrows.eq(1)
                if (
                  !$rightArrow.prop('disabled') &&
                  !$rightArrow.hasClass('is-disabled')
                ) {
                  $rightArrow.click()
                } else {
                  setTimeout(waitUntilEnabledAndClick, 50)
                }
              }

              waitUntilEnabledAndClick()
            }
          }
        }, 50)
      })
    }

    onMounted(() => {
      isFirstSetup.value = false
    })

    return {
      ...toRefs(state),
      onChange,
      disableMonth,
      onPickerVisibleChange,
      validMonthReady
    }
  }
}
</script>
<style scoped lang="scss">
::v-deep .el-date-editor {
  --el-date-editor-monthrange-width: 180px;
}
</style>
