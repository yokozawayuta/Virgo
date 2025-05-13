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
    ></el-date-picker>
  </div>
</template>
<script>
import { ref, reactive, toRefs, watch, onMounted } from 'vue'

import dayjs from 'dayjs'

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
      if (props.monthList.length > 0) {
        validMonthObj.start = dayjs(props.monthList[0])
          .startOf('month')
          .format('YYYY-MM-DD')
        validMonthObj.end = dayjs(props.monthList[props.monthList.length - 1])
          .endOf('month')
          .format('YYYY-MM-DD')
        state.defaultDate = [
          dayjs(validMonthObj.end).subtract(1, 'year').format('YYYY-MM-DD'),
          validMonthObj.end
        ]
        const endMonth = dayjs(validMonthObj.end).format('YYYY-MM')
        const lastYear = dayjs(validMonthObj.end).year() - 1
        const decMonth = `${lastYear}-12`
        let startMonth
        if (props.monthList.includes(decMonth)) {
          startMonth = decMonth
        } else {
          const m = dayjs(validMonthObj.end).month() + 1
          startMonth = dayjs(endMonth).subtract(m, 'month').format('YYYY-MM')
        }
        state.selectMonth = [startMonth, endMonth]
      }
    }
    updateValidMonthObj()

    const isFirstSetup = ref(true)

    watch(
      () => props.monthList,
      (months) => {
        if (!months.length) return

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

        const endMonth = dayjs(validMonthObj.end).format('YYYY-MM')
        const lastYear = dayjs(validMonthObj.end).year() - 1
        const decMonth = `${lastYear}-12`
        let startMonth
        if (props.monthList.includes(decMonth)) {
          startMonth = decMonth
        } else {
          const m = dayjs(validMonthObj.end).month() + 1
          startMonth = dayjs(endMonth).subtract(m, 'month').format('YYYY-MM')
        }
        state.selectMonth = [startMonth, endMonth]

        if (isFirstSetup.value) {
          onChange(state.selectMonth)
          isFirstSetup.value = false
        }
      },
      { immediate: true }
    )

    watch(
      () => [props.startMonth, props.endMonth, props.dateType],
      ([sm, em, dt]) => {
        if (dt === 'month') {
          state.selectMonth = sm && em ? [sm, em] : []
        }
      },
      { immediate: true }
    )

    watch(
      () => props.dateType,
      (dt) => {
        if (dt === 'month') {
          const endMonth =
            props.endMonth || dayjs(validMonthObj.end).format('YYYY-MM')
          const lastYear = dayjs(validMonthObj.end).year() - 1
          const decMonth = `${lastYear}-12`
          const startMonth = props.startMonth
            ? props.startMonth
            : props.monthList.includes(decMonth)
            ? decMonth
            : dayjs(endMonth).subtract(1, 'year').format('YYYY-MM')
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

    onMounted(() => {
      isFirstSetup.value = false
    })

    return {
      ...toRefs(state),
      onChange,
      disableMonth
    }
  }
}
</script>
<style scoped lang="scss">
::v-deep .el-date-editor {
  --el-date-editor-monthrange-width: 180px;
}
</style>
