<template>
  <div class="chart-table">
    <div class="chart-table-title">
      <span>
        {{ $t('$dashboard_date_type') }}:
        <span>{{ date_type === 'day' ? $t('$daily') : $t('$monthly') }}</span>
      </span>
      <span>
        {{ $t('$dashboard_date') }}:
        <span>{{ date_range }}</span>
      </span>
      <span>
        {{ $t('$market') }}:
        <span>{{ market.replace(market[0], market[0].toUpperCase()) }}</span>
      </span>
    </div>
    <div class="chart-table-content">
      <div
        :id="'shopCompetitionChart' + reportId"
        style="width: 100%; height: 100%; min-height: 400px"
      ></div>
      <em v-if="!emptyReport && date_type === 'month'" class="dashboard-tootip">
        {{ $t('$shop_compareShop_58') }}
      </em>
      <em v-if="!emptyReport && date_type !== 'month'" class="dashboard-tootip">
        {{ $t('$shop_compareShop_59') }}
      </em>
    </div>
  </div>
</template>
<script>
import { onMounted, reactive, toRefs } from 'vue'

import dayjs from 'dayjs'
import * as echarts from 'echarts'
import { cloneDeep } from 'lodash'

import { barOption, dashboardLineOption } from 'src/util/echartsOption'

export default {
  props: ['data', 'emptyReport', 'reportId'],
  setup(prop, { emit }) {
    const state = reactive({
      trackBarOption: null,
      date_range: '',
      date_type: 'month',
      tableData: [],
      tableName: [],
      market: 'rakuten',
      cid_level: 1,
      date_range_value: 'last3m',
      category_title: ''
    })
    const tableData = cloneDeep(prop?.data?.list)
    state.market = cloneDeep(prop?.data?.info?.market)
    state.date_range = cloneDeep(prop?.data?.info?.date_range)
    state.date_type = cloneDeep(prop?.data?.info?.date_type)
    state.cid_level = cloneDeep(prop?.data?.info?.cid_level)
    state.date_range_value = cloneDeep(prop?.data?.info?.date_range_value)
    state.category_title = cloneDeep(prop?.data?.info?.category_title)
    if (state.date_type === 'day') {
      tableData.forEach((item) => {
        item.data.forEach((items) => {
          items.date = dayjs(items.date).format('MM/DD')
        })
      })
      state.trackBarOption = barOption(tableData)
    } else {
      state.trackBarOption = dashboardLineOption(tableData)
    }
    onMounted(() => {
      const chart1 = echarts.init(
        document.getElementById('shopCompetitionChart' + prop.reportId)
      )
      chart1.on('click', (params) => {
        if (state.date_type === 'month' && !prop.emptyReport) {
          window.open(
            `${process.env.BASEURL}/v/dashboard/shopCategoryCompare?report_id=${prop.reportId}&date=${params.name}&cid_level=${state.cid_level}&date_range=${state.date_range_value}&Cpage=${state.market}&category_title=${state.category_title}`
          )
        }
      })
      chart1.setOption(state.trackBarOption)
    })
    function resize() {
      emit('refresh')
    }
    return {
      ...toRefs(state),
      resize
    }
  }
}
</script>
