<template>
  <div class="b-flex">
    <div class="week">
      <span class="week-change" @click="() => changeDate('Start', -1)">
        &lt;
      </span>
      <span @click="showDialog('Start')">
        {{ weekStart }}{{ $t('$dashboard_shopCategory_1') }}/{{ yearStart }}
      </span>
      <span class="week-change" @click="() => changeDate('Start', +1)">
        &gt;
      </span>
    </div>
    <div class="split">〜</div>
    <div class="week">
      <span class="week-change" @click="() => changeDate('End', -1)">&lt;</span>
      <span @click="showDialog('End')">
        {{ weekEnd }}{{ $t('$dashboard_shopCategory_1') }}/{{ yearEnd }}
      </span>
      <span class="week-change" @click="() => changeDate('End', +1)">&gt;</span>
    </div>

    <el-dialog-v2
      v-model="changeStartVisible"
      width="400px"
      class="report-dialog-dashboard"
    >
      <div class="b-flex">
        <span>{{ $t('$dashboard_shopCategory_2') }}：</span>

        <div class="b-flex b-align-center">
          <span
            class="dialog-week-change"
            @click="() => changeNum('yearStartDialog', -1)"
          >
            &lt;
          </span>
          <el-input v-model.number="yearStartDialog" :max="2 ** 31"></el-input>
          <span
            class="dialog-week-change"
            @click="() => changeNum('yearStartDialog', +1)"
          >
            &gt;
          </span>
        </div>
      </div>

      <div class="b-flex">
        <span>{{ $t('$dashboard_shopCategory_1') }}：</span>
        <div class="b-flex b-align-center">
          <span
            class="dialog-week-change"
            @click="() => changeNum('weekStartDialog', -1)"
          >
            &lt;
          </span>
          <el-input v-model.number="weekStartDialog" :max="2 ** 31"></el-input>
          <span
            class="dialog-week-change"
            @click="() => changeNum('weekStartDialog', +1)"
          >
            &gt;
          </span>
        </div>
      </div>

      <div
        class="dialog-btn"
        style="width: 140px"
        @click="today('StartDialog')"
      >
        {{ $t('$dashboard_shopCategory_3') }}
      </div>
      <div
        class="dialog-btn"
        style="margin-left: 50px; width: 160px"
        @click="confirm('StartDialog')"
      >
        {{ $t('$dashboard_shopCategory_4') }}
      </div>
    </el-dialog-v2>

    <el-dialog-v2
      v-model="changeEndVisible"
      width="400px"
      class="report-dialog-dashboard"
    >
      <div class="b-flex">
        <span>{{ $t('$dashboard_shopCategory_2') }}：</span>

        <div class="b-flex b-align-center">
          <span
            class="dialog-week-change"
            @click="() => changeNum('yearEndDialog', -1)"
          >
            &lt;
          </span>
          <el-input v-model.number="yearEndDialog" :max="2 ** 31"></el-input>
          <span
            class="dialog-week-change"
            @click="() => changeNum('yearEndDialog', +1)"
          >
            &gt;
          </span>
        </div>
      </div>
      <div class="b-flex">
        <span>{{ $t('$dashboard_shopCategory_1') }}：</span>
        <div class="b-flex b-align-center">
          <span
            class="dialog-week-change"
            @click="() => changeNum('weekEndDialog', -1)"
          >
            &lt;
          </span>
          <el-input v-model.number="weekEndDialog" :max="2 ** 31"></el-input>
          <span
            class="dialog-week-change"
            @click="() => changeNum('weekEndDialog', +1)"
          >
            &gt;
          </span>
        </div>
      </div>

      <div class="dialog-btn" style="width: 140px" @click="today('EndDialog')">
        {{ $t('$dashboard_shopCategory_3') }}
      </div>
      <div
        class="dialog-btn"
        style="margin-left: 50px; width: 160px"
        @click="confirm('EndDialog')"
      >
        {{ $t('$dashboard_shopCategory_4') }}
      </div>
    </el-dialog-v2>
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'

import dayjs from 'dayjs'
export default {
  name: 'WeekPicker',
  props: {
    dateStart: {}, // 202314
    dateEnd: {}
  },
  setup(props, { emit }) {
    const now = new Date()

    const state = reactive({
      weekStart: '',
      yearStart: '',
      weekEnd: '',
      yearEnd: '',
      changeStartVisible: false,
      weekStartDialog: '',
      yearStartDialog: '',

      changeEndVisible: false,
      weekEndDialog: '',
      yearEndDialog: ''
    })

    if (props.dateStart) {
      state.weekStart = props.dateStart.substring(4, 6) * 1
      state.yearStart = props.dateStart.substring(0, 4)
    } else {
      const { week, year } = getYearWeek(dayjs(now).format('YYYY-MM-DD'))
      state.weekStart = week
      state.yearStart = year
    }

    if (props.dateEnd) {
      state.weekEnd = props.dateEnd.substring(4, 6) * 1
      state.yearEnd = props.dateEnd.substring(0, 4)
    } else {
      const { week, year } = getYearWeek(dayjs(now).format('YYYY-MM-DD'))
      state.weekEnd = week
      state.yearEnd = year
    }

    /**
     * 根据年份计算当年周数
     * @param {number} y 年
     */
    function computeWeeks(y) {
      const leapDay = p(y) === 4 || p(y - 1) === 3 ? 1 : 0
      return 52 + leapDay
    }

    function p(y) {
      return (
        (y + Math.ceil(y / 4) + Math.ceil(y / 100) + Math.ceil(y / 400)) % 7
      )
    }

    function getYearWeek(dateString) {
      const da = dateString // 日期格式2015-12-30
      // 当前日期
      const date1 = new Date(
        da.substring(0, 4),
        parseInt(da.substring(5, 7)) - 1,
        da.substring(8, 10)
      )
      // 1月1号
      const date2 = new Date(da.substring(0, 4), 0, 1)
      // 获取1月1号星期（以周一为第一天，0周一~6周日）
      let dateWeekNum = date2.getDay() - 1
      if (dateWeekNum < 0) {
        dateWeekNum = 6
      }
      if (dateWeekNum < 4) {
        // 前移日期
        date2.setDate(date2.getDate() - dateWeekNum)
      } else {
        // 后移日期
        date2.setDate(date2.getDate() + 7 - dateWeekNum)
      }
      const d = Math.round((date1.valueOf() - date2.valueOf()) / 86400000)
      if (d < 0) {
        const date3 = date1.getFullYear() - 1 + '-12-31'
        return getYearWeek(date3)
      } else {
        // 得到年数周数
        const year = date1.getFullYear()
        const week = Math.ceil((d + 1) / 7)
        return { year, week }
      }
    }

    function changeDate(target, diff) {
      if (diff === -1) {
        state['week' + target] = state['week' + target] - 1
        if (state['week' + target] === 0) {
          state['year' + target] = state['year' + target] - 1
          state['week' + target] = computeWeeks(state['year' + target])
        }
      } else {
        state['week' + target] = state['week' + target] + 1
        const max = computeWeeks(state['year' + target])
        if (state['week' + target] > max) {
          state['year' + target] = state['year' + target] + 1
          state['week' + target] = 1
        }
      }

      update(target)
    }

    function showDialog(target) {
      state['week' + target + 'Dialog'] = state['week' + target]
      state['year' + target + 'Dialog'] = state['year' + target]

      state['change' + target + 'Visible'] = true
    }

    function changeNum(target, diff) {
      if (diff === -1) {
        if (state[target] >= 2) {
          state[target] = state[target] - 1
        }
      } else {
        state[target] = state[target] + 1
      }
    }

    function today(target) {
      const { week, year } = getYearWeek(dayjs(now).format('YYYY-MM-DD'))
      state['week' + target] = week
      state['year' + target] = year
    }

    function confirm(target) {
      let week = state['week' + target]
      let year = state['year' + target]
      if (week <= 0) {
        week = 1
      }
      if (year < 1000 || year > 9999) {
        year = now.getFullYear()
      }

      const max = computeWeeks(year)
      if (week > max) {
        week = 1
        year = year + 1
      }

      const target2 = target.replace('Dialog', '')
      state['week' + target2] = week
      state['year' + target2] = year
      state['change' + target2 + 'Visible'] = false
      update(target2)
    }

    function update(target) {
      let week = state['week' + target]
      const year = state['year' + target]

      if (week < 10) {
        week = '0' + week
      }
      const value = year + '' + week

      const emitValue = 'update:date' + target
      emit(emitValue, value)
    }

    update('Start')
    update('End')
    return {
      ...toRefs(state),
      computeWeeks,
      changeDate,
      showDialog,
      changeNum,
      today,
      confirm
    }
  }
}
</script>
<style lang="scss" scoped>
.week {
  align-items: center;
  border-bottom: 1px solid #ccc;
  display: flex;
  justify-content: space-around;
  width: 200px;

  .week-change {
    padding: 5px 10px;

    &:hover {
      cursor: pointer;
    }
  }
}

.split {
  padding: 5px 30px;
}

.dialog-week-change {
  border: 1px solid #ccc;
  padding: 1px 6px;
  height: 23px;
  line-height: 23px;
  &:hover {
    cursor: pointer;
  }
}

:deep(.el-input) {
  height: 27px;
}

.dialog-btn {
  background-color: #1da8fc;
  border-radius: 3px;
  color: #fff;
  display: inline-block;
  margin-top: 12px;
  text-align: center;

  &:hover {
    cursor: pointer;
  }
}

:deep(.el-dialog .el-dialog__headerbtn) {
  top: 3px;
  height: 20px;
}
</style>
