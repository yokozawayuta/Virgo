<template>
  <div class="chart-table">
    <div class="chart-table-title">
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
          border
          ref="tableRef"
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
import { computed, reactive, toRefs, ref } from 'vue'
import { useRouter } from 'vue-router'

import { cloneDeep } from 'lodash'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import {
  getCalculationName,
  getDashboardDefaultValue
} from 'src/util/calculation.js'
import { numFormat, addPercent } from 'src/util/numFormat'

import NTable from 'src/components/NTable.vue'

export default {
  components: { NTable },
  props: ['data', 'emptyReport'],
  setup(props, { emit }) {
    const router = useRouter()
    const state = reactive({
      tableArr: [],
      tableData: [],
      tableName: [],

      tableObj: {
        totalNum: 0,
        curPage: 1,
        pageSize: 10
      }
    })
    const defaultSort = ref({
      prop: 'rk',
      order: 'ascending'
    })
    state.tableArr = cloneDeep(props.data.list)
    state.tableObj.totalNum = state.tableArr.length
    state.tableData = computed(() => {
      const arr = state.tableArr.slice(
        (state.tableObj.curPage - 1) * 10,
        state.tableObj.curPage * 10
      )
      formatter(cloneDeep(arr))
      return formatter(cloneDeep(arr))
    })
    const tableNameList = [
      {
        label: $t('$dashboard_categoryGrowth_1'),
        prop: 'rk',
        width: '70',
        sortable: 'custom'
      },
      {
        label: $t('$dashboard_shopCategory_10'),
        prop: 'cid_path_title',
        minWidth: '140'
      },
      {
        label: $t('$dashboard_categoryGrowth_2'),
        prop: 'sales',
        minWidth: '120',
        align: 'right',
        sortable: 'custom'
      },
      {
        label:
          props.data.info.compare_type === 'mom'
            ? $t('$dashboard_categoryGrowth_3')
            : $t('$dashboard_categoryGrowth_4'),
        prop: 'sales_growth',
        minWidth: '160',
        align: 'right',
        sortable: 'custom'
      },
      {
        label:
          props.data.info.is_increased * 1
            ? $t('$dashboard_categoryGrowth_5')
            : $t('$dashboard_categoryGrowth_6'),
        prop: 'sales_growth_rate',
        minWidth: '70',
        align: 'right',
        sortable: 'custom'
      },

      {
        label: $t('$dashboard_info'),
        minWidth: '50',
        render(h, row) {
          if (props.emptyReport) {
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

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    function getTableName() {
      state.tableName = cloneDeep(tableNameList)
      if (getAllAuthPro('StatSimpleController')) {
        state.tableName.splice(2, 1)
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
        item.sales = numFormat(item.sales / 1000)
        item.sales_growth =
          (item.sales_growth >= 0 ? '+' : '') +
          numFormat(item.sales_growth / 1000)
        item.sales_growth_rate = addPercent(
          numFormat(item.sales_growth_rate * 100, 2)
        )

        arr.push(item)
      })
      return arr
    }

    function linkTo(row) {
      if (props.emptyReport) {
        return
      }

      const params = {
        Cpage: props.data.info.market,
        cid_path: encodeURIComponent(row.cid_path),
        date_start: props.data.info.date_range,
        date_end: props.data.info.date_range,
        type: '5',
        calculation: getDashboardDefaultValue(props.data.info.market)
      }
      const routeData = router.resolve({
        query: { ...params },
        name: 'stat'
      })
      window.open(routeData.href, '_blank')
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
