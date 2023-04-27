<template>
  <ResultFrame>
    <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        {{ $t('$amountItem') }}({{ allItemSum }}/{{ trackCapacity }})
      </template>
      <template #content>
        <div class="table-content" v-loading="loading">
          <NTable
            :tableName="tableName"
            :tableData="tableData"
            :multipleSelect="true"
            border
            stripe
          ></NTable>
        </div>
        <div class="pagination-content">
          <el-pagination
            background
            layout="prev, pager, next"
            :total="totalNum"
            v-model:current-page="curPage"
            :pageSize="pageSize"
            class="b-justify-end q-mt-md"
          />
        </div>
      </template>
    </ChartFrame>
  </ResultFrame>
  {{ tableData }}
  <ToolTip :msg="sampleFlag === true ? 'テキスト1' : 'テキスト2'"></ToolTip>
</template>

<script>
import {
  defineComponent,
  nextTick,
  reactive,
  toRefs,
  // isProxy,
  toRaw
} from 'vue'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable.vue'
import ToolTip from 'src/components/Tooltip'
import { numFormat } from 'src/util/numFormat.js'
import { $t } from 'src/boot/i18n'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { getItemFolderListFolder } from 'src/api/item.js'
// import { useMixPagination } from 'src/util/mixPagination.js'
import { useMixPagination } from 'src/util/mixPaginationForLearning.js'
import store from 'src/store/index.js'

export default defineComponent({
  name: 'FolderList',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    ToolTip
  },
  props: {
    result: {
      default() {
        return []
      }
    },
    categoryColumns: {}
  },
  emits: ['download', 'chartSearch'],
  setup(props, { emit }) {
    function resize() {
      nextTick(() => {
        // console.log('screen is resized')
      })
    }
    function emitDownload(type) {
      emit('download', type)
    }
    const state = reactive({
      chartId: '',
      tableName: [
        {
          label: $t('$itemImg'),
          width: 104,
          render(h, scope) {
            const rawScopeInfo = { ...toRaw(scope.info) }
            return h(<img src={getSmallImg('Rakuten', rawScopeInfo.img)} />)
          }
        },
        {
          label: $t('$folderName'),
          width: 'auto',
          minWidth: 120,
          prop: 'name'
        },
        {
          label: $t('$amountItem'),
          width: 'auto',
          // prop: 'item_num',
          render(h, scope) {
            const rawScopeInfo = { ...toRaw(scope.info) }
            return h(<span>{rawScopeInfo.item_num}</span>)
          },
          fitColumn: true
        },
        {
          label: $t('$amountShop'),
          width: 'auto',
          minWidth: 98,
          // prop: 'shop'
          render(h, scope) {
            const rawScopeInfo = { ...toRaw(scope.info) }
            return h(<span>{rawScopeInfo.shop_num}</span>)
          }
        },
        {
          label: $t('$price3'),
          width: 'auto',
          minWidth: 98,
          // prop: 'price'
          render(h, scope) {
            const rawScopeInfo = { ...toRaw(scope.info) }
            return h(<span>{numFormat(rawScopeInfo.average)}</span>)
          }
        },
        {
          label: $t('$7days'),
          width: 100,
          minWidth: 77,
          // prop: 'day7'
          render(h, scope) {
            const rawScopeInfo = { ...toRaw(scope.info) }
            return h(<span>{numFormat(rawScopeInfo.last7days)}</span>)
          }
        },
        {
          label: $t('$14days'),
          width: 100,
          minWidth: 77,
          // prop: 'day14'
          render(h, scope) {
            const rawScopeInfo = { ...toRaw(scope.info) }
            return h(<span>{numFormat(rawScopeInfo.last14days)}</span>)
          }
        },
        {
          label: $t('$30days'),
          width: 100,
          minWidth: 77,
          // prop: 'day30'
          render(h, scope) {
            const rawScopeInfo = { ...toRaw(scope.info) }
            return h(<span>{numFormat(rawScopeInfo.last30days)}</span>)
          }
        },
        {
          label: $t('$operation'),
          width: 205,
          minWidth: 205,
          render(h, scope, $index) {
            return h(
              <div class="text-center aj_addBorderLeft">
                <a
                  title="商品一覧"
                  class="btn btn-warning"
                  href="/item/itemlist?catalogId=54802"
                >
                  商
                </a>{' '}
                <a
                  title="商品情勢"
                  class="btn btn-warning"
                  href="/item/trend?catalogId=54802"
                >
                  勢
                </a>{' '}
                <a
                  title="商品追跡"
                  class="btn btn-warning"
                  href="/item/track?catalogId=54802"
                >
                  追
                </a>
              </div>
            )
          }
        },
        {
          label: $t('$choose'),
          width: 111,
          minWidth: 111,
          render(h, scope, $index) {
            return h(
              <input
                class="chk-one"
                value="45331"
                title="誤ってフォルダを削除しないように、フォルダの削除には先にフォルダ内の商品を削除する必要があります。"
                type="checkbox"
                name="noticeCatalogs[]"
              />
            )
          }
        }
      ],
      tmpData: [],
      validate: true,
      sampleFlag: true
    })
    const params = {
      need_info: true
      // market: condition.value.market
      // product_type: props.type,
      // cid_path: cidPath
    }
    /* eslint-disable */
    const {
      loading,
      curPage,
      pageSize,
      result: tableData,
      totalNum,
      resData,
      queryData
    } = useMixPagination({
      step: 10,
      apiFunc: getItemFolderListFolder,
      params: params.value
    })
    // tableData is computed...
    //
    // const getData = async () => {
    //   const res = await getFolderList(params)
    //   if (res && res.length > 0) {
    //     res.forEach((item, index) => {
    //       state.tmpData[index] = {
    //         img: getSmallImg(
    //           'rakuten',
    //           'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60'
    //         ),
    //         folder: item.name,
    //         jan: 654132364,
    //         quantity: 1,
    //         shop: 1,
    //         price: numFormat(1000),
    //         day7: numFormat(2500),
    //         day14: numFormat(5000),
    //         day30: numFormat(9999)
    //       }
    //     })
    //   }
    //   store.commit('item/setTableData', state.tmpData)
    //   store.commit('item/setAllTableData', state.tmpData)
    // }
    // getData()
    // const tableData = computed(() => {
    //   return store.state.item.tableData
    // })
    const allItemSum = store.state.item.allItemSum
    const trackCapacity = 999
    return {
      loading,
      curPage,
      pageSize,
      tableData,
      // clonedData,
      totalNum,
      resData,
      queryData,
      resize,
      emitDownload,
      allItemSum,
      trackCapacity,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped></style>
