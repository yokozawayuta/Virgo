<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form class="shop-form" label-position="left" label-width="70px">
      <el-form-item  :label="$t('$trackType')">
        <NSelect v-model="track_type" :dataList="typeList" class="select-Width1"></NSelect>
      </el-form-item>
      <el-form-item  :label="$t('$logDate')">
        <NDatePicker v-model="dateStart" :type="date" :clearable="false"></NDatePicker>
        <span class="b-margin10">〜</span>
        <NDatePicker v-model="dateEnd" :type="date" :clearable="false"></NDatePicker>
      </el-form-item>
      <span @click="getData('search','')" class="shop-search">{{$t('$search')}}</span>
    </el-form>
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
          <NTable border :tableName="tableName" :tableData="tableData" :headerMethod="headerMethod" >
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
import { computed, reactive, toRefs } from 'vue'
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import NSelect from 'src/components/form/NSelect.vue'
import NDatePicker from 'src/components/form/NDatePicker.vue'
import NTable from 'src/components/NTable'
import store from 'src/store/index.js'
import { getTrack } from 'src/api/shop/shop.js'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { numFormat } from 'src/util/numFormat'
import { useMixPagination } from 'src/util/mixPagination.js'
import { useRouter } from 'vue-router'
import { $t } from 'src/boot/i18n'
import dayjs from 'dayjs'
import { NDownLoad } from 'src/util/download'
export default {
  components: { ConditionFrame, ResultFrame, ChartFrame, NTable, NSelect, NDatePicker },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      typeList: [
        { label: $t('$price2'), value: 'price' },
        { label: $t('$shop_change_name'), value: 'title' },
        { label: $t('$point'), value: 'point' }
      ],
      platform_shop_code: route.currentRoute.value.query.platform_shop_code ? decodeURIComponent(route.currentRoute.value.query.platform_shop_code) : ''
    })
    const params = reactive({
      dateStart: '',
      dateEnd: '',
      track_type: route.currentRoute.value.query?.type || 'price',
      platform_shop_codes: state.platform_shop_code ? [state.platform_shop_code] : [],
      market: state.market
    })
    const now = new Date()
    params.dateEnd = dayjs(now.getTime() - 3600 * 24 * 2 * 1000).format('YYYY-MM-DD')
    params.dateStart = dayjs(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)).format('YYYY-MM-DD')
    getTableName()
    function getTableName() {
      if (params.track_type === 'price') {
        state.tableName = [ // img 商品名 单品确认 category 旧价格 新价格 日期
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
            label: $t('$confirmItem'),
            minWidth: 100,
            fitColumn: true,
            render(h, scope) {
              return (
                <span>{$t('$confirmItem')}</span>
              )
            }
          },
          {
            label: $t('$category'),
            minWidth: 200,
            render(h, scope) {
              return h(
                <div class="table-category">{scope?.category?.length > 0 ? scope?.category?.map((item, index) => <span> {index > 0 ? <span class="red">»</span> : ''} <span class="table-title">{item.cid_name}</span></span>) : '' }</div>
              )
            }
          },
          {
            label: $t('$oldPrice'),
            minWidth: 150,
            prop: 'pre_price',
            fitColumn: true
          },
          {
            label: $t('$newPrice'),
            minWidth: 150,
            prop: 'after_price',
            fitColumn: true
          },
          {
            label: $t('$AdjustDate'),
            prop: 'update_date',
            minWidth: 200
          }
        ]
      } else if (params.track_type === 'title') {
        state.tableName = [ // img 商品名 单品确认 category 旧商品名， 現在価格 日期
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
            label: $t('$confirmItem'),
            minWidth: 100,
            fitColumn: true,
            render(h, scope) {
              return (
                <span>{$t('$confirmItem')}</span>
              )
            }
          },
          {
            label: $t('$category'),
            minWidth: 280,
            render(h, scope) {
              return h(
                <div class="table-category">{scope?.category?.length > 0 ? scope?.category?.map((item, index) => <span> {index > 0 ? <span class="red">»</span> : ''} <span class="table-title">{item.cid_name}</span></span>) : '' }</div>
              )
            }
          },
          {
            label: $t('$shop_old_item_name'),
            minWidth: 150,
            prop: 'pre_title',
            fitColumn: true
          },
          {
            label: $t('$shop_now_item_price'),
            minWidth: 150,
            prop: 'price',
            fitColumn: true
          },
          {
            label: $t('$AdjustDate'),
            prop: 'update_date',
            minWidth: 200
          }
        ]
      } else {
        state.tableName = [ // img 商品名 category 日期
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
            label: $t('$confirmItem'),
            minWidth: 100,
            width: 'auto',
            fitColumn: true,
            render(h, scope) {
              return (
                <span>{$t('$confirmItem')}</span>
              )
            }
          },
          {
            label: $t('$category'),
            minWidth: 280,
            width: 'auto',
            render(h, scope) {
              return h(
                <div class="table-category">{scope?.category?.length > 0 ? scope?.category?.map((item, index) => <span> {index > 0 ? <span class="red">»</span> : ''} <span class="table-title">{item.cid_name}</span></span>) : '' }</div>
              )
            }
          },
          {
            label: $t('$shop_tableName7'),
            minWidth: 200,
            width: 'auto',
            prop: 'price',
            fitColumn: true
          },
          {
            label: $t('$shop_tableName8'),
            minWidth: 200,
            width: 'auto',
            prop: 'update_date',
            headerRender(h, scope) {
              return h(
                <span>
                  <span>{$t('$shop_tableName8')}</span>
                  <Tooltip msg={$t('$shop_point_tooltip')}></Tooltip>
                </span>
              )
            },
            fitColumn: true
          },
          {
            label: $t('$AdjustDate'),
            prop: 'update_date',
            minWidth: 200,
            width: 'auto'
          }
        ]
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
      } else if (type === 'search') {
        getTableName()
      }
      queryData(1, true)
    }
    const tableTitle = computed(() => {
      const length = tableData.value.length || 0
      return $t('$shop_table_title', { value: length })
    })
    function headerMethod({ row, column, rowIndex, columnIndex }) {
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
      headerMethod
    }
  }
}
</script>
