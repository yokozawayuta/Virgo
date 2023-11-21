<template>
  <div class="chart">
    <ChartFrame>
      <template #title>
        <span>{{ resData.category }}</span>
      </template>
      <template #content>
        <div class="q-pa-md">
          <table class="bar-table">
            <tr>
              <td></td>
              <td></td>
              <td>売上指数(合計{{ formatSalesUnit(resData.summary) }})</td>
            </tr>

            <tr v-for="item in resData.list" :key="item.category">
              <td class="category">
                <el-checkbox></el-checkbox>
                {{ item.category_name }}
              </td>
              <td class="x-scale"></td>
              <td>
                <div
                  class="bar"
                  :style="{ width: (item.sales / max) * 100 + '%' }"
                ></div>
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

import { formatSalesUnit } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
export default {
  name: 'CategoryChart',
  components: { ChartFrame },
  props: {
    resData: {
      default: {
        summary: 123124115,
        category: 'sss',
        list: [
          {
            category_name: 'aaaa',
            sales: 200000
          },
          {
            category_name: 'aa',
            sales: 2000
          },
          {
            category_name: 'aan',
            sales: 2000222
          },
          {
            category_name: '3aan',
            sales: 40222
          }
        ]
      }
    }
  },
  setup(props) {
    const state = reactive({
      max: 0
    })
    props.resData.list.forEach((item) => {
      if (item.sales > state.max) {
        state.max = item.sales
      }
    })
    return {
      ...toRefs(state),
      formatSalesUnit
    }
  }
}
</script>
<style>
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
</style>
