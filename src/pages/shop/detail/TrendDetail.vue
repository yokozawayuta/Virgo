<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <div v-if="date_type === 'day'">
      <el-form class="shop-form" label-position="left" label-width="180px">
        <el-form-item prop="Col.prop" :label="$t('$category')">
          <CategoryCascade :cidPath="cid_path" type="shop" @callback="getCategory"></CategoryCascade>
        </el-form-item>
        <el-row>
          <el-col :span="8">
            <el-form-item prop="Col.prop" :label="$t('$itemIncludeKeyword')" v-if="market === 'rakuten'">
              <el-input v-model="item_keyword_like" class="shop-input"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item prop="Col.prop" :label="$t('$itemExcludeKeyword')" v-if="market === 'rakuten'">
              <el-input v-model="item_keyword_cut" class="shop-input"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item prop="Col.prop" :label="$t('$shop_item_codes')" v-if="market === 'rakuten'">
          <el-input v-model="item_code" class="shop-input"></el-input>
        </el-form-item>
        <el-form-item  :label="$t('$logDate')">
          <NDatePicker v-model="date" :type="date" :clearable="false"></NDatePicker>
        </el-form-item>
        <span @click="getData('search','')" class="shop-search">{{$t('$search')}}</span>
      </el-form>
    </div>
    <div v-else>

    </div>
  </ConditionFrame>
  <div class="margin-collapse"></div>
  <ResultFrame>
    <ChartFrame :chartId="chartId" @resize="resize" class="n-margin-bottom20" @download="getData('download')"  :collapse="true">
      <template #title>
        <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
        {{ tableTitle }}
      </template>
      <template #content>
        <div class="table-content"  v-loading="loading">
          <NTable border :tableName="tableName" :tableData="tableData" :handerMethod="handerMethod" @changeSort="getData('order', $event)">
            <template v-slot:empty>
              <div class="noData">{{$t('$noNoticeData')}}<el-button @click="goToItemAnalyse">{{ $t('$itemMove') }}</el-button></div>
            </template>
          </NTable>
        </div>
        <div class=".shop-pagination-contentt">
          <el-pagination
            background
            layout="prev, pager, next"
            :total="totalNum"
            v-model:current-page="curPage"
            :pageSize="pageSize"
            class="b-justify-end q-mt-md"
          />
        </div>
        <div class="margin-collapse"></div>
      </template>
    </ChartFrame>
  </ResultFrame>
</template>
<script>
import { computed, reactive, toRefs, ref } from 'vue'
import CategoryCascade from 'src/components/CategoryCascade.vue'
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import NDatePicker from 'src/components/form/NDatePicker.vue'
import NTable from 'src/components/NTable'
import Tooltip from 'src/components/Tooltip.vue'
import store from 'src/store/index.js'
import { getTrack } from 'src/api/shop/shop.js'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { numFormat } from 'src/util/numFormat'
import { useMixPagination } from 'src/util/mixPagination.js'
import { useRouter } from 'vue-router'
import { $t } from 'src/boot/i18n'
import { NDownLoad } from 'src/util/download'
export default {
  components: { ConditionFrame, ResultFrame, ChartFrame, NTable, NDatePicker, CategoryCascade },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      platform_shop_codes: route.currentRoute.value.query.platform_shop_codes ? decodeURIComponent(route.currentRoute.value.query.platform_shop_codes) : '',
      cid_path: route.currentRoute.value.query.cid_path ? decodeURIComponent(route.currentRoute.value.query.cid_path) : '',
      tableName: [],
      tableData: []
    })
    const params = reactive({
      market: state.market,
      cid_path: state.cid_path,
      date: route.currentRoute.value.query?.date || '',
      date_type: route.currentRoute.value.query?.type || 'day',
      platform_shop_codes: state.platform_shop_codes ? [state.platform_shop_codes] : [],
      item_keyword_like: '',
      item_keyword_cut: '',
      item_code: '',
      sort_type: '',
      order_type: ''
    })
    const defaultSort = ref({
      prop: 'price',
      order: 'descending'
    })
    getTableName()
    function getTableName() {
      if (params.date_type === 'day') {
        if (state.market === 'amazon') { // asin img 商品名  category
          state.tableName = [
            {
              label: $t('$asin'),
              width: 70,
              prop: 'asin',
              fitColumn: true
            },
            {
              label: $t('$itemName'),
              width: 70,
              render(h, scope) {
                return (
                  <img src={scope.item_image} width="60" height="60"/>
                )
              }
            },
            {
              label: $t('$itemName'),
              width: 'auto',
              minWidth: 300,
              render(h, scope) {
                return (
                  <div class="table-title">
                    <a target='_blank' href={scope.item_url} > {scope.item_title}</a>
                  </div>
                )
              }
            },
            {
              label: $t('$category'),
              width: 280,
              render(h, scope) {
                return h(
                  <div class="table-category">{scope?.category?.length > 0 ? scope?.category?.map((item, index) => <span> {index > 0 ? <span class="red">»</span> : ''} <span class="table-title">{item.cid_name}</span></span>) : '' }</div>
                )
              }
            },
            {
              label: $t('$hotShop_index7'),
              width: 120,
              prop: 'price',
              fitColumn: true
            }
          ]
        } else { // img 商品名  category price point 1v0 1v1 1v2 1v3
          state.tableName = [
            {
              label: $t('$itemName'),
              minWidth: 70,
              render(h, scope) {
                return (
                 <img src={scope.item_image} width="60" height="60"/>
                )
              }
            },
            {
              label: $t('$itemName'),
              width: 'auto',
              minWidth: 300,
              render(h, scope) {
                return (
            <div class="table-title">
              <a target='_blank' href={scope.item_url} > {scope.item_title}</a>
            </div>
                )
              }
            },
            {
              label: $t('$category'),
              width: 280,
              render(h, scope) {
                return h(
                <div class="table-category">{scope?.category?.length > 0 ? scope?.category?.map((item, index) => <span> {index > 0 ? <span class="red">»</span> : ''} <span class="table-title">{item.cid_name}</span></span>) : '' }</div>
                )
              }
            },
            {
              label: $t('$price2'),
              width: 150,
              prop: 'price',
              sortable: 'custom',
              fitColumn: true
            },
            {
              label: $t('$point'),
              width: 150,
              prop: 'point',
              sortable: 'custom',
              fitColumn: true
            },
            {
              prop: 'lv0rank',
              width: 80,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                  <span>{$t('$shop_1v0_rank')}</span>
                  <Tooltip msg={$t('shop_1v0_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              prop: 'lv1rank',
              width: 80,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                  <span>{$t('$shop_1v1_rank')}</span>
                  <Tooltip msg={$t('shop_1v1_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              prop: 'lv2rank',
              width: 80,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                  <span>{$t('$shop_1v2_rank')}</span>
                  <Tooltip msg={$t('shop_1v2_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              prop: 'lv3rank',
              width: 80,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                <span>
                <span>{$t('$shop_1v3_rank')}</span>
                <Tooltip msg={$t('shop_1v3_rank_tooltip')}></Tooltip>
                </span>
                )
              }
            }
          ]
        }
      } else {
        if (state.market === 'amazon') { // ASIN,商品名 ， ジャンル， 平均価格（円），売上指数（千円）, 月販売量(個)
          state.tableName = [
            {
              label: $t('$asin'),
              width: 70,
              prop: 'asin',
              fitColumn: true
            },
            {
              label: $t('$itemName'),
              width: 70,
              render(h, scope) {
                return (
                  <img src={scope.item_image} width="60" height="60"/>
                )
              }
            },
            {
              label: $t('$itemName'),
              width: 'auto',
              minWidth: 300,
              render(h, scope) {
                return (
                  <div class="table-title">
                    <a target='_blank' href={scope.item_url} > {scope.item_title}</a>
                  </div>
                )
              }
            },
            {
              label: $t('$category'),
              width: 280,
              render(h, scope) {
                return h(
                  <div class="table-category">{scope?.category?.length > 0 ? scope?.category?.map((item, index) => <span> {index > 0 ? <span class="red">»</span> : ''} <span class="table-title">{item.cid_name}</span></span>) : '' }</div>
                )
              }
            },
            {
              label: $t('$hotShop_index7'),
              width: 120,
              prop: 'price',
              fitColumn: true
            },
            {
              label: $t('$hotShop_table14'),
              width: 120,
              prop: 'price',
              fitColumn: true
            },
            {
              label: $t('$hotShop_table25'),
              width: 120,
              prop: 'price',
              fitColumn: true
            }
          ]
        } else {
          state.tableName = [
            {
              label: $t('$itemName'),
              minWidth: 70,
              render(h, scope) {
                return (
                  <img src={scope.item_image} width="60" height="60"/>
                )
              }
            },
            {
              label: $t('$itemName'),
              width: 'auto',
              minWidth: 300,
              render(h, scope) {
                return (
                  <div class="table-title">
                    <a target='_blank' href={scope.item_url} > {scope.item_title}</a>
                  </div>
                )
              }
            },
            {
              label: $t('$category'),
              width: 280,
              render(h, scope) {
                return h(
                  <div class="table-category">{scope?.category?.length > 0 ? scope?.category?.map((item, index) => <span> {index > 0 ? <span class="red">»</span> : ''} <span class="table-title">{item.cid_name}</span></span>) : '' }</div>
                )
              }
            },
            {
              label: $t('$price2'),
              width: 150,
              prop: 'price',
              fitColumn: true
            },
            {
              label: $t('$point'),
              width: 150,
              prop: 'point',
              fitColumn: true
            },
            {
              prop: 'lv0rank',
              width: 80,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                  <span>{$t('$shop_1v0_rank')}</span>
                  <Tooltip msg={$t('shop_1v0_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              prop: 'lv1rank',
              width: 80,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                  <span>{$t('$shop_1v1_rank')}</span>
                  <Tooltip msg={$t('shop_1v1_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              prop: 'lv2rank',
              width: 80,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                  <span>{$t('$shop_1v2_rank')}</span>
                  <Tooltip msg={$t('shop_1v2_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              prop: 'lv3rank',
              width: 80,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                <span>
                <span>{$t('$shop_1v3_rank')}</span>
                <Tooltip msg={$t('shop_1v3_rank_tooltip')}></Tooltip>
                </span>
                )
              }
            },
            {
              label: $t('$hotShop_table14'),
              width: 120,
              prop: 'price',
              fitColumn: true
            },
            {
              label: $t('$hotShop_table25'),
              width: 120,
              prop: 'price',
              fitColumn: true
            }
          ]
        }
      }
    }
    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }
    const { loading, curPage, pageSize, result: tableData, totalNum, resData, queryData } = useMixPagination({
      step: 10,
      apiFunc: getTrack,
      params,
      resultFunc: formatter
    })
    function formatter(data) {
      data.forEach((item, index) => {
        item.item_image = getSmallImg(state.market, item.item_image)
        item.price = numFormat(item.price)
        item.pre_price = numFormat(item.pre_price)
        item.after_price = numFormat(item.after_price)
      })
      return data
    }
    function getData(type, info) {
      if (type === 'download') {
        NDownLoad(params, '/marketing/track', info)
        return
      } else if (type === 'order') {
        params.sort_type = info.prop
        params.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
      } else if (type === 'search') {
        getTableName()
      }
      queryData(1, true)
    }
    const tableTitle = computed(() => {
      const length = tableData.value.length || 0
      return $t('$shop_table_title', { value: length })
    })
    function handerMethod({ row, column, rowIndex, columnIndex }) {
      if (row[0].level === 1) {
        row[0].colSpan = 0
        row[1].colSpan = 2
        if (columnIndex === 0) {
          return { display: 'none' }
        }
      }
    }
    return {
      ...toRefs(state),
      ...toRefs(params),
      getAllAuthPro,
      loading,
      curPage,
      pageSize,
      tableData,
      tableTitle,
      totalNum,
      resData,
      getData,
      handerMethod
    }
  }
}
</script>
