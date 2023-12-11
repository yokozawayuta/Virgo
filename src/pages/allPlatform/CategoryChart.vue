<template>
  <div class="chart">
    <ChartFrame>
      <template #title>
        <span>{{ resData.summary.cid_name || $t('$trend_index5') }}</span>
      </template>
      <template #content>
        <div class="q-pl-md q-pr-md q-pb-md">
          <table class="bar-table">
            <tr style="height: 40px">
              <td></td>
              <td></td>
              <td class="summary">
                {{
                  showType === 'sales'
                    ? $t('$scale_bar6', {
                        value: formatSalesUnit(resData.summary.condition_total)
                      })
                    : $t('$scale_bar7', {
                        value: formatNumUnit(resData.summary.condition_total)
                      })
                }}
              </td>
            </tr>

            <tr v-for="item in resData.list" :key="item.index">
              <td class="category">
                <el-checkbox
                  v-model="item.checked"
                  @change="
                    (value) => {
                      emitChecked(value, item.info.cid_path, item)
                    }
                  "
                  :disabled="disabled(item.info.cid_path)"
                >
                  <div class="b-flex b-align-center">
                    {{ item.info.cid_name }}
                    <InfoTooltip
                      v-if="!(item.info.flag * 1)"
                      :msg="
                        '購入期間:' +
                        dayjs(item.info.buy_date_start).format('YYYY-MM-DD') +
                        '-' +
                        dayjs(item.info.buy_date_end).format('YYYY-MM-DD')
                      "
                    ></InfoTooltip>
                  </div>
                </el-checkbox>
              </td>
              <td class="x-scale"></td>
              <td>
                <el-tooltip
                  class="box-item"
                  effect="light"
                  :content="
                    item.info.cid_name +
                    ':' +
                    (showType === 'sales'
                      ? formatSalesUnit(item[showType])
                      : formatNumUnit(item[showType]))
                  "
                  placement="right-start"
                >
                  <div
                    class="bar"
                    :style="{ width: (item[showType] / max) * 100 + '%' }"
                    @click="
                      () => {
                        debounceSearchNext(
                          item.info.flag,
                          item.info.cid_path,
                          item.info.is_parent * 1
                        )
                      }
                    "
                  ></div>
                </el-tooltip>
              </td>
            </tr>
          </table>
        </div>
      </template>
      <template #btns>
        <span></span>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'

import dayjs from 'dayjs'
import { debounce } from 'lodash'

import { formatSalesUnit, formatNumUnit } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'

import InfoTooltip from './InfoTooltip'
export default {
  name: 'CategoryChart',
  components: { ChartFrame, InfoTooltip },
  props: {
    resData: {},
    showType: {},
    checkedItem: {},
    index: {},
    total: {}
  },
  setup(props, { emit }) {
    const state = reactive({
      max: 0
    })
    props.resData.list.forEach((item) => {
      if (item[props.showType] * 1 > state.max) {
        state.max = item[props.showType] * 1
      }
    })

    function emitChecked(value, cidPath, item) {
      if (props.total === 20) {
        item.checked = false
      }

      emit('updateCheckedItem', { value, cidPath })
    }

    function searchNext(flag, cidPath, isParent) {
      if (!(flag * 1)) {
        return
      }
      if (isParent) {
        emit('searchNext', { index: props.index + 1, cidPath })
      }
    }

    const debounceSearchNext = debounce(searchNext, 1000)

    function disabled(cidPath) {
      let result = false
      props.checkedItem.forEach((cidPath2) => {
        if (cidPath2.includes(cidPath) && cidPath !== cidPath2) {
          result = true
        }
      })
      if (props.resData.summary.cid_path === cidPath) {
        result = true
      }
      return result
    }

    return {
      ...toRefs(state),
      formatSalesUnit,
      formatNumUnit,
      emitChecked,
      searchNext,
      disabled,
      debounceSearchNext,
      dayjs
    }
  }
}
</script>
<style lang="scss">
.category {
  text-align: right;
  width: 50%;
}
:deep(.category-bg .el-checkbox) {
  white-space: normal;
  height: unset;
}

.x-scale {
  width: 2%;
  border-top: 1px solid #add8e6;
  border-right: 1px solid #add8e6;
  border-bottom: 1px solid #add8e6;
}

.bar {
  background: #0d54ac;
  height: 10px;
  padding: 0 0 0 0;
  margin: 5px 0 5px 0;
  width: 0;
}
.bar:hover {
  cursor: pointer;
}

.bar-table {
  width: 100%;
  border-collapse: collapse;
  border-spacing: 0;
}
.bar-table tr td {
  padding: 0 0 0 0;
  margin: 0 0 0 0;
}
.chart {
  width: 33%;
  float: left;
  padding: 2px;
}
.summary {
  font-size: 14px;
  font-weight: 700;
  color: black;
  margin-bottom: 14px;
}
</style>
