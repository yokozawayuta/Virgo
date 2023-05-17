<template>
  <ResultFrame>
    <ChartFrame>
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        {{ $t('$amountItem') }}( n / n )
      </template>
      <template #btns>
        <!-- <span class="q-mr-xs">
          <NButton
            colorType="white"
            @click.stop="showOrder()"
            class="btn"
            :class="{ active: isActive }"
          >
            並替
          </NButton>
        </span>
        <span class="q-mr-md">
          <NButton colorType="white" @click.stop="openDialog()">削除</NButton>
        </span> -->
      </template>
      <template #content>
        <!-- <div class="table-content" v-loading="loading">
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
      </div> -->
      </template>
    </ChartFrame>
  </ResultFrame>
  <!-- <ToolTip :msg="sampleFlag === true ? 'テキスト1' : 'テキスト2'"></ToolTip> -->
  <!-- SearchItem params.catalogId:{{ catalogId }} SearchItem params.catalogName:{{
    catalogName
  }} -->
  <!-- <NButton id="" type="default" class="" colorType="green" @click="add">
    add
  </NButton>
  <NButton id="" type="default" class="" colorType="green" @click="add2">
    addByURL
  </NButton>
  <NButton id="" type="default" class="" colorType="green" @click="compare">
    compare
  </NButton> -->
</template>
<script>
import { defineComponent, reactive, toRefs } from 'vue'
import { useRouter } from 'vue-router'
// import { useMixPagination } from 'src/util/mixPagination.js'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
// import NTable from 'src/components/NTable.vue'
// import ToolTip from 'src/components/Tooltip'
// import { setTrackItem } from 'src/api/item.js'
// import { noticeItems } from 'src/api/item.js'
import { noticeItems, noticeItemByUrl } from 'src/api/item.js'
// import { noticeItems, searchItem, noticeItemByUrl } from 'src/api/item.js'
import store from 'src/store/index.js'
// import NButton from 'src/components/NButton'

// import { searchShop } from 'src/api/marketing.js'

export default defineComponent({
  name: 'searchItemTable',
  components: {
    ResultFrame,
    ChartFrame
    // NTable,
    // NButton
    // ToolTip
  },
  setup() {
    const route = useRouter()
    const state = reactive({
      catalogId: history.state.catalogId ? history.state.catalogId : 0,
      catalogName: history.state.catalogName
        ? history.state.catalogName
        : 'ALL',
      condition: {
        // market: route.currentRoute.value.query?.Cpage || 'rakuten'
        market: 'rakuten'
        // cid_path: '',
        // shop_title: '',
        // shop_url: '',
        // cur_month_sales_start: '',
        // explosive_index_start: '',
        // explosive_index_end: '',
        // ad_type: '',
        // notice_month: '',
        // rakuten_event: ''
      }
    })
    // const params = {
    // market: 'rakuten',
    // unique_item_code: ['7dbe85f1-87f7-4ba3-ac6c-e0f12ea63e96'],
    // 4589796411192-41-46573-n
    // 7dbe85f1-87f7-4ba3-ac6c-e0f12ea63e96
    // catalog_id: 0
    // track_type: 'price',
    // track_value: 0
    // }
    // https://item.rakuten.co.jp/kadenrand/560082
    const add = () => {
      // console.log('/api/item/set-track-item')
      // console.log(params)
      // setTrackItem(params).then((res) => {
      //   console.log(res)
      // })
      noticeItems({
        market: 'rakuten',
        unique_item_codes: ['1#:@candymagic#:@rv-100'],
        catalog_id: 0
      }).then((res) => {
        console.log(res)
      })
    }
    const add2 = () => {
      noticeItemByUrl({
        market: 'rakuten',
        // item_url:
        // item_url:
        item_url: 'https://item.rakuten.co.jp/alice-zk/ny263',
        // 'https://item.rakuten.co.jp/jism/4589796414322-41-46573-n/',
        // 'https://item.rakuten.co.jp/suzuyaebisudo/r-schick-hydr5-16pa/',
        // 'https://item.rakuten.co.jp/low-ya/fl01-g1001-100/?s-id=event_genre_outdoor_goods_tent_pc_con02_ranking',
        // 'https://item.rakuten.co.jp/w520/blindtb0042/',
        // 'https://item.rakuten.co.jp/justrich/10000978/?variantId=r-sku00000041',
        // 'https://item.rakuten.co.jp/t-interior/tmb02/',
        // 'https://item.rakuten.co.jp/rakuten24/c021279458047/',
        catalog_id: 42119
      }).then((res) => {
        console.log(res)
      })
    }
    const compare = (items) => {
      const compareItems = items
      route.push({
        name: 'itemCompareItem',
        state: { catalogId: state.catalogId, compare: compareItems }
      })
    }
    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }
    // searchItem(params)
    // const params = reactive({
    //   market: route.currentRoute.value.query?.Cpage || 'rakuten'
    // })
    // const resultFunction = (data) => {
    //   console.log('resultFunction')
    // }
    // const {
    //   loading,
    //   result: tableData,
    //   queryData,
    //   curPage,
    //   pageSize,
    //   totalNum,
    //   resData
    // } = useMixPagination({
    //   step: 10,
    //   apiFunc: searchItem,
    //   // apiFunc: searchShop,
    //   params: state.condition,
    //   resultFunc: resultFunction
    // })

    return {
      // loading,
      // curPage,
      // pageSize,
      // tableData,
      // totalNum,
      // resData,
      // queryData,
      add,
      add2,
      compare,
      getAllAuthPro,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped></style>
