<template>
  <div class="chart-table">
    <div class="chart-table-title">
      <span>
        {{ $t('$dashboard_date_type') }}:
        <span>{{ $t('$shop_detail_31') }}</span>
      </span>
      <span>
        {{ $t('$dashboard_type') }}:
        <span>{{ date_range }}</span>
      </span>
      <span>
        {{ $t('$market') }}:
        <span>{{ market.replace(market[0], market[0].toUpperCase()) }}</span>
      </span>
    </div>
    <div class="chart-table-content">
      <div class="table-content" v-loading="loading">
        <NTable
          border
          :tableName="tableName"
          :tableData="tableData"
          :defaultSort="defaultSort"
          @changeSort="changeSort($event)"
          class="max-table max-table1"
        >
          <template #empty>
            <span>{{ $t('$dashboard_noData') }}</span>
          </template>
        </NTable>
      </div>
      <div class="dashboard-pagination">
        <el-pagination
          background
          layout="prev, pager, next"
          :total="tableObj.totalNum"
          v-model:current-page="tableObj.curPage"
          :pageSize="tableObj.pageSize"
          class="b-justify-end"
        />
      </div>
    </div>
  </div>
  <!-- 成长要因 -->
  <el-dialog
    :title="dialogTitle"
    class="growShop-dialog"
    v-model="showDialog"
    style="width: 60%"
    :append-to-body="true"
  >
    <div>
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0">></span>
        <span>
          {{ item.title }}
        </span>
      </template>
    </div>
    <NTable
      border
      :tableName="dialogTableName"
      :tableData="dialogTableData"
      class="max-table max-table1"
    ></NTable>
  </el-dialog>
</template>
<script>
import { computed, reactive, toRefs, ref } from 'vue'

import { cloneDeep } from 'lodash'

import { $t } from 'src/boot/i18n'
import { numFormat } from 'src/util/numFormat'

import NTable from 'src/components/NTable.vue'

export default {
  components: { NTable },
  props: ['data', 'emptyReport'],
  setup(prop, { emit }) {
    const state = reactive({
      tableArr: [],
      tableData: [],
      tableName: [],
      dialogTableName: [
        {
          label: $t('$dashboard_info'),
          prop: 'info',
          minWidth: '180'
        },
        {
          label: $t('$dashboard_strategy'),
          prop: 'data',
          minWidth: '180'
        }
      ],
      dialogTableData: [
        { info: $t('$item'), data: '' },
        { info: $t('$shop_list_31'), data: '' },
        { info: $t('$dashboard_price_change'), data: '' },
        { info: $t('$item') + $t('$point'), data: '' }
      ],
      market: 'rakuten',
      compare_type: 'yoy',
      date_range: '',
      tableObj: {
        totalNum: 0,
        curPage: 1,
        pageSize: 10
      },
      showDialog: false,
      dialogTitle: '',
      shopCode: '',
      breadCrumb: []
    })
    const defaultSort = ref({
      prop: 'rk',
      order: 'ascending'
    })
    state.tableArr = cloneDeep(prop.data.list)
    state.market = cloneDeep(prop?.data?.info?.market)
    state.date_range = cloneDeep(prop?.data?.info?.date_range)
    state.compare_type = cloneDeep(prop?.data?.info?.compare_type)
    state.tableObj.totalNum = cloneDeep(prop?.data?.list).length
    state.tableData = computed(() => {
      let arr = cloneDeep(state.tableArr).splice(
        (state.tableObj.curPage - 1) * 10,
        10
      )
      arr = formatter(arr)
      return arr
    })
    function changeSort(info) {
      console.log(info)
      defaultSort.value.prop = info.prop
      defaultSort.value.order = info.order
      getData()
    }
    function getData() {
      state.tableArr = cloneDeep(prop.data.list).sort(
        sortBy(defaultSort.value.prop, defaultSort.value.order)
      )
    }
    function sortBy(prop, order) {
      if (order === 'descending') {
        // 降序
        return function (a, b) {
          return b[prop] - a[prop]
        }
      } else {
        return function (a, b) {
          return a[prop] - b[prop]
        }
      }
    }
    function formatter(data) {
      const arr = []
      data.forEach((item) => {
        item.sales = item.sales ? numFormat(item.sales / 1000) : ''
        item.sales_rise =
          item.sales_rise > 0
            ? '+' + numFormat(item.sales_rise / 1000)
            : numFormat(item.sales_rise / 1000)
        item.num = item.num ? numFormat(item.num) : ''
        item.sales_rise_rate =
          item.sales_rise_rate > 0
            ? '+' + numFormat(item.sales_rise_rate * 100, 2) + '%'
            : numFormat(item.sales_rise_rate * 100, 2) + '%'
        item.sales_share =
          item.sales_share > 0 ? numFormat(item.sales_share * 100, 2) + '%' : ''
        item.sales_share_growth =
          item.sales_share_growth > 0
            ? '+' + numFormat(item.sales_share_growth * 100, 2) + '%'
            : numFormat(item.sales_share_growth * 100, 2) + '%'
        arr.push(item)
      })
      return arr
    }
    state.tableName = [
      {
        label: $t('$trend_index4'),
        prop: 'rk',
        sortable: prop.emptyReport ? '' : 'custom',
        width: '80'
      },
      {
        label: $t('$shop_search_5'),
        prop: 'shop_title',
        minWidth: '140',
        render(h, scope) {
          if (scope.shop_url) {
            return h(
              <div class="table-title">
                <a target="_blank" href={scope.shop_url}>
                  {scope.shop_title}
                </a>
              </div>
            )
          } else {
            return h(
              <div class="table-title">
                <span>{scope.shop_title}</span>
              </div>
            )
          }
        }
      },
      {
        label: $t('$shop_detail_4'),
        prop: 'sales',
        width: '160',
        sortable: 'custom',
        fitColumn: true
      },
      {
        prop: 'sales_rise',
        fitColumn: true,
        sortable: 'custom',
        width: '160',
        headerRender(h, scope) {
          return h(
            <span class="render-header">
              <span>
                {state.compare_type === 'yoy'
                  ? $t('$dashboard_yoy')
                  : $t('$dashboard_mom')}
              </span>
              <span>{$t('$dashboard_sales')}</span>
            </span>
          )
        }
      },
      {
        label: $t('$dashboard_mom_sale_num'),
        prop: 'num',
        width: '100',
        fitColumn: true,
        sortable: 'custom'
      },
      {
        prop: 'sales_rise_rate',
        fitColumn: true,
        sortable: 'custom',
        width: '140',
        headerRender(h, scope) {
          return h(
            <div class="render-header">
              <span>
                {state.compare_type === 'yoy'
                  ? $t('$dashboard_yoy')
                  : $t('$dashboard_mom')}
              </span>
              <span>{$t('$growth')}</span>
            </div>
          )
        }
      },
      {
        label: $t('$dashboard_category_rise'),
        prop: 'sales_share',
        fitColumn: true,
        sortable: 'custom',
        width: '140',
        headerRender(h, scope) {
          return h(
            <div class="render-header">
              <span>{$t('$dashboard_category_rise')}</span>
              <span>{$t('$trend_table3')}</span>
            </div>
          )
        }
      },
      {
        prop: 'sales_share_growth',
        fitColumn: true,
        sortable: 'custom',
        width: '140',
        headerRender(h, scope) {
          return h(
            <div class="render-header">
              <span>
                {state.compare_type === 'yoy'
                  ? $t('$dashboard_yoy')
                  : $t('$dashboard_mom')}
              </span>
              <span>{$t('$dashboard_rise_grown')}</span>
            </div>
          )
        }
      },
      {
        label: $t('$dashboard_look'),
        prop: 'shop_title',
        width: '80',
        render(h, scope) {
          return (
            <i
              class="fas fa-share-square"
              onClick={() => openDialog(scope)}
            ></i>
          )
        }
      }
    ]
    function openDialog(row) {
      state.shopCode = row.code
      state.dialogTitle = row.shop_title + '  ' + $t('$dashboard_growInfo')
      state.breadCrumb = [
        { title: $t('$Dashboard') },
        { title: $t('$dashboard_report_2') },
        { title: cloneDeep(prop?.data?.info.date_range).substring(0, 7) },
        { title: $t('$dashboard_growInfo') }
      ]
      state.showDialog = true
    }
    return {
      ...toRefs(state),
      defaultSort,
      changeSort
    }
  }
}
</script>
