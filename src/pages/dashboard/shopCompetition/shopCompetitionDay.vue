<template>
  <div class="chart-table">
    <div class="chart-table-title">
      <span>
        {{ $t('$dashboard_date_type') }}:
        <span>{{ date_type === 'day' ? $t('$daily') : $t('$monthly') }}</span>
      </span>
      <span>
        {{ $t('$dashboard_date') }}:
        <span>
          {{
            date_type === 'day'
              ? date_range_value === 'fixed_date'
                ? $t('$dashboard_grow_title20', { value: date_range })
                : $t('$dashboard_grow_title21', { value: date_range })
              : date_range
          }}
        </span>
      </span>
      <span>
        {{ $t('$market') }}:
        <span>{{ market.replace(market[0], market[0].toUpperCase()) }}</span>
      </span>
      <span v-if="market">
        {{ $t('$selectAlgorithm') }}:
        {{ getCalculationName(market, getDashboardDefaultValue(market)) }}
      </span>
    </div>
    <div class="chart-table-content">
      <div
        :id="'shopCompetitionChart' + reportId"
        style="height: 100%; min-height: 350px; width: 100%"
      ></div>
      <em
        v-if="!emptyReport && date_type === 'month'"
        class="dashboard-tooltip"
      >
        {{ $t('$shop_compareShop_58') }}
      </em>
      <em
        v-if="!emptyReport && date_type !== 'month'"
        class="dashboard-tooltip"
      >
        {{ $t('$shop_compareShop_59') }}
      </em>
    </div>
  </div>
  <el-dialog-v2
    :title="$t('$dashboard_grow_title10')"
    modal-class="nint-dialog "
    v-model="showDialog"
    style="width: 800px"
    :append-to-body="true"
  >
    <div class="grown-info">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span v-if="index !== 0" class="split b-m5">></span>
        <span>
          {{ item.title }}
        </span>
      </template>
    </div>
    <NTable
      border
      :tableName="dialogTableName"
      :tableData="dialogArr"
      class="max-table2"
    ></NTable>
  </el-dialog-v2>
</template>
<script>
import { onMounted, reactive, toRefs } from 'vue'

import * as echarts from 'echarts'
import { cloneDeep } from 'lodash'

import { $t } from '@/boot/i18n'
import NTable from '@/components/NTable.vue'
import { numFormat } from '@/util'
import {
  getCalculationName,
  getDashboardDefaultValue
} from '@/util/calculation.js'
import { getRotate } from '@/util/chartsRotate'
import { barOption, dashboardLineOption } from '@/util/echartsOption'

export default {
  components: { NTable },
  props: ['data', 'emptyReport', 'reportId'],
  setup(prop, { emit }) {
    const state = reactive({
      trackBarOption: null,
      date_range: '',
      date_range_value: '',
      date_type: 'month',
      market: 'rakuten',
      category_title: '',
      showDialog: false,
      dialogDate: '',
      breadCrumb: [
        { title: $t('$dashboard_report_3') },
        { title: '' },
        { title: $t('$scale_bar2') }
      ],
      dialogArr: [],
      dialogTableName: [
        {
          label: $t('$dashboard_grow_title13'),
          prop: 'rk',
          width: '80'
        },
        {
          label: $t('$shopName'),
          prop: 'shop_title',
          align: 'left',
          minWidth: '180'
        },
        {
          label: $t('$trend_table4'),
          prop: 'sales',
          align: 'right',
          minWidth: '140'
        },
        {
          label: $t('$dashboard_grow_title14'),
          prop: 'strategy',
          align: 'left',
          minWidth: '180'
        },
        {
          label: $t('$dashboard_look'),
          prop: 'data',
          width: '100',
          render(h, scope) {
            return (
              <span
                class="btn-track"
                onClick={() => {
                  window.open(
                    `${
                      process.env.BASEURL
                    }/v/dashboard/shopStrategy?report_id=${
                      prop.reportId
                    }&platform_shop_codes=${encodeURIComponent(
                      scope.platform_shop_code
                    )}&date=${state.dialogDate}&Cpage=${state.market}`,
                    '_blank'
                  )
                }}
              >
                {$t('$shop_compareShop_3')}
              </span>
            )
          }
        }
      ]
    })
    const tableData = cloneDeep(prop?.data?.list)
    state.market = cloneDeep(prop?.data?.info?.market)
    state.date_range = cloneDeep(prop?.data?.info?.date_range)
    state.date_range_value = cloneDeep(prop?.data?.info?.date_range_value)
    state.date_type = cloneDeep(prop?.data?.info?.date_type)
    state.category_title = cloneDeep(prop?.data?.info?.category_title)
    if (state.date_type === 'day') {
      state.trackBarOption = barOption(tableData)
    } else {
      state.trackBarOption = dashboardLineOption(
        tableData,
        state.category_title
      )
    }
    onMounted(() => {
      const chart1 = echarts.init(
        document.getElementById('shopCompetitionChart' + prop.reportId),
        null,
        { renderer: 'svg' }
      )
      chart1.on('click', (params) => {
        if (state.date_type === 'month' && !prop.emptyReport && params.name) {
          window.open(
            `${process.env.BASEURL}/v/dashboard/shopCategoryCompare?report_id=${
              prop.reportId
            }&date=${params.name}&calculation=${getDashboardDefaultValue(
              state.market
            )}&reportmarket=${state.market}`
          )
        } else if (
          state.date_type === 'day' &&
          !prop.emptyReport &&
          params?.data?.date
        ) {
          openDialog(params.data.date)
        }
      })
      state.trackBarOption.xAxis.axisLabel = {
        rotate: getRotate(state.trackBarOption.xAxis.data, chart1)
      }
      chart1.setOption(state.trackBarOption)
    })
    function resize() {
      const chart1 = echarts.init(
        document.getElementById('shopCompetitionChart' + prop.reportId),
        null,
        { renderer: 'svg' }
      )
      chart1.resize()
    }
    function openDialog(date) {
      state.dialogDate = date
      state.dialogArr = []
      state.breadCrumb[1].title = date
      tableData.forEach((item) => {
        const obj = {
          strategy: '',
          sales: '',
          shop_title: item.shop_title,
          platform_shop_code: item.platform_shop_code,
          rk: 0
        }
        item.data.forEach((items) => {
          if (items.date === date) {
            obj.strategy = items.strategy
            obj.sales = items.sales
          }
        })
        state.dialogArr.push(obj)
      })
      state.dialogArr.sort(function (a, b) {
        return b.sales - a.sales
      })
      state.dialogArr.forEach((item, index) => {
        item.rk = index + 1
        item.sales = numFormat(item.sales / 1000)
      })
      state.showDialog = true
    }
    return {
      ...toRefs(state),
      resize,
      getCalculationName,
      getDashboardDefaultValue
    }
  }
}
</script>
