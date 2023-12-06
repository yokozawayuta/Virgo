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
                {{ item.checked }}
                <el-checkbox
                  v-model="item.checked"
                  @change="
                    (value) => {
                      emitChecked(value, item.info.cid_path, item)
                    }
                  "
                  :disabled="disabled(item.info.cid_path)"
                  :checked="checked(item.info.cid_path)"
                >
                  {{ item.info.cid_name }}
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
                        searchNext(item.info.cid_path, item.info.isParent)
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

import { formatSalesUnit, formatNumUnit } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
export default {
  name: 'CategoryChart',
  components: { ChartFrame },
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

    function searchNext(cidPath, isParent) {
      // if (isParent) {
      //   emit('searchNext', cidPath)
      // }
      emit('searchNext', { index: props.index + 1, cidPath })
    }

    function disabled(cidPath) {
      let result = false
      props.checkedItem.forEach((cidPath2) => {
        if (cidPath2.includes(cidPath) && cidPath !== cidPath2) {
          result = true
        }
      })
      return result
    }

    function checked(cidPath) {
      if (props.checkedItem.includes(cidPath)) {
        return true
      } else {
        return false
      }
    }
    return {
      ...toRefs(state),
      formatSalesUnit,
      formatNumUnit,
      emitChecked,
      searchNext,
      disabled,
      checked
    }
  }
}
</script>
<style style="scoped" lang="scss">
.category {
  text-align: right;
  width: 50%;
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
