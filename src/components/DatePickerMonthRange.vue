<template>
  <div>
    <el-date-picker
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
import { ref, reactive, toRefs, watch, onMounted, nextTick } from 'vue'

import dayjs from 'dayjs'
import $ from 'jquery'

import { $t } from '@/boot/i18n'
export default {
  name: 'DatePickerMonthRange',
  props: {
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

    function updateValidMonthObj() {
      if (!props.monthList.length) return

      if (props.startMonth && props.endMonth) {
        state.selectMonth = [props.startMonth, props.endMonth]
        return
      }

      const first = dayjs(props.monthList[0]).startOf('month')
      validMonthObj.start = first.format('YYYY-MM-DD')
      const last = dayjs(props.monthList.at(-1)).endOf('month')
      validMonthObj.end = last.format('YYYY-MM-DD')
      state.defaultDate = [
        last.subtract(1, 'year').format('YYYY-MM-DD'),
        validMonthObj.end
      ]
      const endMonth = last.format('YYYY-MM')
      const startMonth = endMonth
      state.selectMonth = [startMonth, endMonth]
    }
    updateValidMonthObj()

    const isFirstSetup = ref(true)

    watch(
      () => props.monthList,
      (months) => {
        if (!months.length) return

        if (props.startMonth && props.endMonth) {
          state.selectMonth = [props.startMonth, props.endMonth]
          return
        }

        if (isFirstSetup.value) {
          validMonthObj.start = dayjs(months[0])
            .startOf('month')
            .format('YYYY-MM-DD')
          validMonthObj.end = dayjs(months.at(-1))
            .endOf('month')
            .format('YYYY-MM-DD')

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
    }

    // monthRange を開いたときに実行
    const onPickerVisibleChange = (visible) => {
      if (!visible) return

      nextTick(() => {
        setTimeout(() => {
          // 年表示を取得
          const yearTexts = $('.el-date-range-picker__header > div')
            .map((_, el) => $(el).text().trim())
            .get()

          // 条件：2つ目の年（右パネル）が「2026 年」のときだけ実行
          if (yearTexts[1] === '2026 年') {
            const $arrows = $('.el-picker-panel__icon-btn.d-arrow-left')

            if ($arrows.length >= 2) {
              $arrows.eq(0).click()

              // 右パネルはグレーアウトが解除されてからクリックする
              const waitUntilEnabledAndClick = () => {
                const $rightArrow = $arrows.eq(1)
                if (
                  !$rightArrow.prop('disabled') &&
                  !$rightArrow.hasClass('is-disabled')
                ) {
                  $rightArrow.click()
                } else {
                  setTimeout(waitUntilEnabledAndClick, 50) // 解除されるまで繰り返す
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
      onPickerVisibleChange
    }
  }
}
</script>
<style scoped lang="scss">
::v-deep .el-date-editor {
  --el-date-editor-monthrange-width: 180px;
}
</style>
