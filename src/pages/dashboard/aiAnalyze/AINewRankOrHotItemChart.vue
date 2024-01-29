<template>
  <div class="chart-table">
    <div class="chart-table-title">
      <span v-if="data.report_type === 5 || reportType === 5">
        <b>{{ $t('$dashboard_report_5') }}</b>
      </span>
      <span v-if="data.report_type === 6 || reportType === 6">
        <b>{{ $t('$dashboard_report_6') }}</b>
      </span>
      <span>
        {{ $t('$dashboard_date_type') }}:
        <span>{{ data.info.date_type }}</span>
      </span>
      <span>
        {{ $t('$dashboard_date') }}:
        <span>{{ data.info.date_range }}</span>
      </span>
      <span>
        {{ $t('$market') }}:
        <span>
          {{
            data.info.market.replace(
              data.info.market[0],
              data.info.market[0].toUpperCase()
            )
          }}
        </span>
      </span>
      <span v-if="data.info.market">
        選択アルゴリズム:
        {{
          getCalculationName(
            data.info.market,
            getDashboardDefaultValue(data.info.market)
          )
        }}
      </span>
    </div>
    <div class="chart-table-content">
      <div class="table-content table-content1">
        <NTable
          ref="tableRef"
          border
          :tableName="tableName"
          :tableData="tableData"
          :defaultSort="defaultSort"
          @changeSort="changeSort($event)"
          class="table-main"
          :style="{ height: emptyReport ? '350px' : '100%' }"
          :cancelSticky="true"
          :cancelStickyScroller="true"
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
          @click="scrollIntoView"
        />
      </div>
    </div>
  </div>
</template>
<script>
import { computed, reactive, toRefs, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash'

import imgURL from 'src/assets/img/sample_img_4@1x.png'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import {
  getCalculationName,
  getDashboardDefaultValue
} from 'src/util/calculation.js'
import { getSmallImg } from 'src/util/index.js'
import { numFormat } from 'src/util/numFormat'

import NTable from 'src/components/NTable.vue'

export default {
  components: { NTable },
  props: ['data', 'emptyReport', 'reportType'],
  setup(props, { emit }) {
    const router = useRouter()
    const state = reactive({
      tableArr: [],
      tableData: [],
      tableDataTmp: [],
      tableName: [],

      tableObj: {
        totalNum: 0,
        curPage: 1,
        pageSize: 50
      }
    })
    const defaultSort = ref({
      prop: 'rk',
      order: 'ascending'
    })
    state.tableArr = cloneDeep(props.data.list)
    state.tableObj.totalNum = state.tableArr.length
    state.tableDataTmp = computed(() => {
      const arr = state.tableArr.slice(
        (state.tableObj.curPage - 1) * 50,
        state.tableObj.curPage * 50
      )
      formatter(cloneDeep(arr))
      return formatter(cloneDeep(arr))
    })

    watch(
      () => state.tableDataTmp,
      () => {
        setTimeout(() => {
          state.tableData = state.tableDataTmp
        }, 100)
      },
      {
        immediate: true
      }
    )
    const tableNameList = [
      {
        label: $t('$market'),
        prop: 'market',
        width: 70
      },
      {
        label: $t('$itemImg'),
        width: 75,
        render(h, row) {
          return h(
            <img
              src={!props.emptyReport ? imgURL : row.item_image}
              height="60"
              width="60"
            />
          )
        }
      },
      {
        label: $t('$itemName'),
        prop: 'item_title',
        width: 'auto',
        minWidth: 300,
        render(h, row) {
          if (!props.emptyReport) {
            return <span class="table-title">{row.item_title}</span>
          } else if (!props.data.report_type) {
            return <span class="table-title">{row.item_title}</span>
          } else {
            return (
              <div class="table-title">
                <a target="_blank" href={row.item_url}>
                  {row.item_title}
                </a>
              </div>
            )
          }
        }
      },

      {
        label: $t('$dashboard_shopCategory_10'),
        prop: 'cid_name',
        width: 110
      },

      {
        label: $t('$dashboard_newItem_1'),
        prop: 'shop_title',
        width: 110
      },

      {
        label: $t('$dashboard_newItem_2'),
        prop: 'point',
        width: 70,
        align: 'right',
        fitColumn: true
      },
      {
        label: $t('$dashboard_newItem_3'),
        prop: 'price',
        sortable: 'custom',
        width: 70,
        align: 'right',
        fitColumn: true
      },
      {
        prop: 'last_7_days_sales_index',
        sortable: 'custom',
        width: 160,
        align: 'right',
        fitColumn: true,
        headerRender(h, row) {
          return (
            <div class="render-header-right">
              <span>{$t('$dashboard_newItem_4')}</span>
              <span>{$t('$shop_compareShop_17')}</span>
            </div>
          )
        }
      },
      {
        label: $t('$dashboard_newItem_7'),
        prop: 'review_num',
        sortable: 'custom',
        align: 'right',
        width: 110,
        fitColumn: true
      },
      {
        label: $t('$dashboard_newItem_8'),
        prop: 'rank_date',
        width: 120,
        fitColumn: true
      },
      {
        label: $t('$dashboard_newItem_9'),
        prop: 'review_rate',
        sortable: 'custom',
        align: 'right',
        width: 100,

        fitColumn: true
      },
      {
        label: $t('$dashboard_look'),
        prop: 'shop_title',
        width: 50,
        render(h, row) {
          if (!props.emptyReport) {
            return <i class="fas fa-share-square"></i>
          } else if (!props.data.report_type) {
            return <i class="fas fa-share-square"></i>
          } else {
            return (
              <i
                class="fas fa-share-square pointer link-color"
                onClick={() => linkTo(row)}
              ></i>
            )
          }
        }
      }
    ]

    function getTableName() {
      state.tableName = cloneDeep(tableNameList)
      if (props.reportType === 5) {
        state.tableName.splice(9, 1)
      } else {
        state.tableName.splice(8, 1)
      }
    }
    getTableName()

    function changeSort(info) {
      defaultSort.value.prop = info.prop
      defaultSort.value.order = info.order
      getData()
    }
    function getData() {
      state.tableArr = cloneDeep(props.data.list).sort(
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
        item.price = numFormat(item.price)
        item.last_7_days_sales_index = numFormat(
          item.last_7_days_sales_index / 1000
        )
        item.review_num = numFormat(item.review_num)
        // item.review_rate = numFormat(item.review_rate, 2)
        item.point = item.point + '倍'
        item.item_image = getSmallImg(props.data.info.market, item.item_image)
        arr.push(item)
      })
      return arr
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    function linkTo(row) {
      if (
        props.data.info.market === 'rakuten' &&
        (!getAllAuthPro('ItemController') || getAllAuthPro('ItemInvisible'))
      ) {
        return ElMessage({
          showClose: true,
          message: $t('$dashboard_newItem_17'),
          type: 'error',
          duration: 0
        })
      }

      if (
        props.data.info.market === 'yahoo' &&
        (!getAllAuthPro('ItemController') ||
          getAllAuthPro('YahooItemInvisible'))
      ) {
        return ElMessage({
          showClose: true,
          message: $t('$dashboard_newItem_17'),
          type: 'error',
          duration: 0
        })
      }
      if (props.reportType === 5) {
        const params = {
          Cpage: props.data.info.market,
          unique_item_code: row.unique_item_code,
          platform_shop_code: encodeURIComponent(row.platform_shop_code),
          calculation: getDashboardDefaultValue(props.data.info.market)
        }
        const routeData = router.resolve({
          query: { ...params },
          name: 'itemRankTrend'
        })
        window.open(routeData.href, '_blank')
      } else {
        const params = {
          Cpage: props.data.info.market,
          item_keyword_like: encodeURIComponent(row.item_title),
          cid_path: encodeURIComponent(row.platform_cid_path),
          calculation: getDashboardDefaultValue(props.data.info.market)
        }
        const routeData = router.resolve({
          query: { ...params },
          name: 'searchItem'
        })
        localStorage.setItem(
          props.data.info.market + 'itemSearchCondition',
          JSON.stringify({
            item_keyword_like: row.item_title,
            cid_path: row.platform_cid_path
          })
        )
        window.open(routeData.href, '_blank')
      }
    }

    const tableRef = ref(null)
    function scrollIntoView() {
      tableRef.value.scrollToTop()
    }
    return {
      ...toRefs(state),
      defaultSort,
      changeSort,
      scrollIntoView,
      tableRef,
      getCalculationName,
      getDashboardDefaultValue
    }
  }
}
</script>
