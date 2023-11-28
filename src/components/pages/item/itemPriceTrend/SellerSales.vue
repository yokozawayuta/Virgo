<template>
  <ChartFrame id="seller-sales-table" class="q-mt-md" @download="download">
    <template #title>
      <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
      {{ $t('$sellerSales') }}
    </template>
    <template #btns>
      <div class="q-mr-xs" v-if="getAllAuthPro('CsvDownload')">
        <NButton colorType="white" class="btn" @click.stop="download('xls')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS DL
        </NButton>
      </div>
      <div class="q-mr-md" v-if="getAllAuthPro('CsvDownload')">
        <NButton colorType="white" class="btn" @click.stop="download('csv')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          CSV DL
        </NButton>
      </div>
    </template>
    <template #content>
      <div class="table-content" v-loading2="isLoading">
        <NTable
          :tableName="state.tableName"
          :tableData="state.data"
          :multipleSelect="false"
          border
          stripe
          :defaultSort="defaultSort"
          @changeSort="orderType($event)"
        />
        <div class="shop-pagination-content" v-if="state.data.length > 0">
          <el-pagination
            background
            layout="prev, pager, next"
            :total="state.totalNum"
            v-model:current-page="state.curPage"
            @current-change="handleCurrentChange"
            :pageSize="20"
            class="b-justify-end q-mt-md"
          />
        </div>
      </div>
    </template>
  </ChartFrame>
</template>
<script>
import { reactive, defineComponent, watch, onMounted, ref } from 'vue'

import { $t } from 'src/boot/i18n'
import { ChartFrame, Tooltip } from 'src/components'
import store from 'src/store/index.js'
import { numFormat } from 'src/util'

import NButton from 'src/components/NButton.vue'
import NTable from 'src/components/NTable.vue'

export default defineComponent({
  components: {
    NButton,
    NTable,
    ChartFrame
  },
  emits: ['downloadSeller'],
  props: {
    resultState: { require: true },
    isLoading: { require: true }
  },
  setup(props, { emit }) {
    const state = reactive({
      tableName: [],
      data: [],
      totalNum: 0,
      curPage: 1
    })
    const defaultSort = ref({
      prop: 'last_30_sales',
      order: 'descending'
    })
    const createTableData = () => {
      if (!props.resultState.seller?.list) return
      state.totalNum = props.resultState.seller.total_num
      state.data = props.resultState.seller.list.map((list) => ({
        shop_title: list.shop_title,
        shop_url: list.shop_url,
        last_30_price: numFormat(list.last_30_price),
        last_7_sales: numFormat(list.last_7_sales / 1000),
        last_14_sales: numFormat(list.last_14_sales / 1000),
        last_30_sales: numFormat(list.last_30_sales / 1000)
      }))
    }

    watch(
      () => props.resultState.seller,
      () => {
        createTableData()
      },
      {
        deep: true
      }
    )
    onMounted(createTableData)

    state.tableName = [
      {
        label: $t('$shopName'),
        prop: 'shop_title',
        render(h, scope) {
          return (
            <div class="table-title">
              <a target="_blank" href={scope.shop_url}>
                {scope.shop_title}
              </a>
            </div>
          )
        }
      },
      {
        label: $t('$price2'),
        prop: 'last_30_price',
        align: 'right',
        sortable: 'custom',
        headerRender(h, scope) {
          return (
            <div>
              <span>{$t('$price2')}</span>
              <Tooltip msg="最近30日平均価格"></Tooltip>
            </div>
          )
        }
      },
      {
        label: $t('$last_7_sales'),
        prop: 'last_7_sales',
        align: 'right',
        sortable: 'custom',
        headerRender(h, scope) {
          return (
            <div>
              <span>{$t('$last_7_sales')}</span>
              <Tooltip msg="Amazonのランキング順位、レビュー数、価格から算出した過去7日間の売上推定値です"></Tooltip>
            </div>
          )
        }
      },
      {
        label: $t('$last_14_sales'),
        prop: 'last_14_sales',
        align: 'right',
        sortable: 'custom',
        headerRender(h, scope) {
          return (
            <div>
              <span>{$t('$last_14_sales')}</span>
              <Tooltip msg="Amazonのランキング順位、レビュー数、価格から算出した過去14日間の売上推定値です"></Tooltip>
            </div>
          )
        }
      },
      {
        label: $t('$last_30_sales'),
        prop: 'last_30_sales',
        align: 'right',
        sortable: 'custom',
        headerRender(h, scope) {
          return (
            <div>
              <span>{$t('$last_30_sales')}</span>
              <Tooltip msg="Amazonのランキング順位、レビュー数、価格から算出した過去30日間の売上推定値です"></Tooltip>
            </div>
          )
        }
      }
    ]

    const download = (type) => emit('downloadSeller', type, defaultSort.value)
    const getAllAuthPro = (auth) => store.getters['example/getAllAuthPro'](auth)
    const orderType = (type) => {
      state.curPage = 1
      defaultSort.value.prop = type.prop
      defaultSort.value.order = type.order
      const params = {
        ...type,
        page: 1
      }
      emit('orderType', params)
    }
    const handleCurrentChange = () => {
      const params = {
        prop: defaultSort.value.prop,
        order: defaultSort.value.order,
        page: state.curPage
      }
      emit('orderType', params)
    }
    return {
      state,
      download,
      getAllAuthPro,
      orderType,
      defaultSort,
      handleCurrentChange
    }
  }
})
</script>
