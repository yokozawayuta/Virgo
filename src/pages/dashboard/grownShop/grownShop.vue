<template>
  <div class="chart-table">
    <div class="chart-table-title">
      <span>
        {{ $t('$dashboard_date_type') }}:
        <span>{{ $t('shop_detail_31') }}</span>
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
          class="max-table"
        >
          <template #empty>
            <span>{{ $t('$dashboard_noData') }}</span>
          </template>
        </NTable>
        <el-pagination
          background
          layout="prev, pager, next"
          :total="tableObj.totalNum"
          v-model:current-page="tableObj.curPage"
          :pageSize="tableObj.pageSize"
          class="b-justify-end q-mt-md"
        />
      </div>
      <div class="dashboard-more" @click="emptyReport ? '' : goToItemTrack()">
        {{ $t('$dashboard_more') }}
      </div>
    </div>
  </div>
</template>
<script>
import { computed, reactive, toRefs } from 'vue'

import { cloneDeep } from 'lodash'

import { $t } from 'src/boot/i18n'
import { numFormat } from 'src/util/numFormat'

import NTable from 'src/components/NTable.vue'

export default {
  components: { NTable },
  props: ['data', 'emptyReport'],
  setup(prop, { emit }) {
    const state = reactive({
      tableData: [],
      tableName: [],
      market: 'rakuten',
      compare_type: 'yoy',
      date_range: '',
      tableObj: {
        totalNum: 0,
        curPage: 1,
        pageSize: 10
      }
    })
    state.market = cloneDeep(prop?.data?.info?.market)
    state.date_range = cloneDeep(prop?.data?.info?.date_range)
    state.compare_type = cloneDeep(prop?.data?.info?.compare_type)
    state.tableObj.totalNum = cloneDeep(prop?.data?.list).length
    state.tableData = computed(() => {
      const arr = formatter(
        cloneDeep(prop.data.list).splice(
          (state.tableObj.curPage - 1) * 10,
          state.tableObj.curPage * 10
        )
      )
      return arr
    })
    function formatter(data) {
      const arr = []
      data.forEach((item) => {
        item.sales = item.sales ? numFormat(item.sales / 1000) : ''
        item.sales_rise =
          item.sales_rise > 0
            ? '+' + numFormat(item.sales_rise / 1000)
            : numFormat(item.sales_rise / 1000)
        item.num = item.num ? numFormat(item.num) : ''
        item.sales_yoy_growth =
          item.sales_yoy_growth > 0
            ? '+' + numFormat(item.sales_yoy_growth * 100, 2) + '%'
            : numFormat(item.sales_yoy_growth * 100, 2) + '%'
        item.sales_share =
          item.sales_share > 0 ? numFormat(item.sales_share * 100, 2) + '%' : ''
        item.sales_share_yoy_growth =
          item.sales_share_yoy_growth > 0
            ? '+' + numFormat(item.sales_share_yoy_growth * 100, 2) + '%'
            : numFormat(item.sales_share_yoy_growth * 100, 2) + '%'
        arr.push(item)
      })
      return arr
    }
    state.tableName = [
      {
        label: $t('$trend_index4'),
        prop: 'rk',
        minWidth: '80',
        sortable: 'custom',
        fitColumn: true
      },
      {
        label: $t('$shop_search_5'),
        prop: 'shop_title',
        width: '140',
        sortable: 'custom',
        fitColumn: true,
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
        minWidth: '100',
        fitColumn: true,
        sortable: 'custom'
      },
      {
        prop: 'sales_yoy_growth',
        fitColumn: true,
        sortable: 'custom',
        minWidth: '140',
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
        minWidth: '140',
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
        prop: 'sales_share_yoy_growth',
        fitColumn: true,
        sortable: 'custom',
        minWidth: '140',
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
          return <i class="fas fa-share-square"></i>
        }
      }
    ]
    function goToItemTrack() {
      window.open(
        `${process.env.BASEURL}/v/shop?Cpage=${state.market}&type=title&more=1`
      )
    }
    return {
      ...toRefs(state),
      goToItemTrack
    }
  }
}
</script>
