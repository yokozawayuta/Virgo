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
  <!-- <ToolTip :msg="sampleFlag === true ? 'テキスト1' : 'テキスト2'"></ToolTip> -->
  <!-- SearchItem params.catalogId:{{ catalogId }} SearchItem params.catalogName:{{
    catalogName
  }} -->
  <NButton
    id=""
    type="default"
    class=""
    colorType="green"
    @click="addByUniqueItemCode"
  >
    addByUniqueItemCode
  </NButton>
  <NButton
    id=""
    type="default"
    class=""
    colorType="green"
    @click="addItemByURL"
  >
    addItemByURL
  </NButton>
  <!--<NButton id="" type="default" class="" colorType="green" @click="compare">
    compare
  </NButton> -->
</template>
<script>
import { defineComponent, inject, reactive, toRefs, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMixPagination } from 'src/util/mixPagination.js'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { searchItem, noticeItems, noticeItemByUrl } from 'src/api/item.js'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import store from 'src/store/index.js'
// import NTable from 'src/components/NTable.vue'
// import ToolTip from 'src/components/Tooltip'
// import { setTrackItem } from 'src/api/item.js'
// import { noticeItems } from 'src/api/item.js'
// import { noticeItems, searchItem, noticeItemByUrl } from 'src/api/item.js'
import NButton from 'src/components/NButton'
// import { searchShop } from 'src/api/marketing.js'

export default defineComponent({
  name: 'searchItemTable',
  components: {
    ResultFrame,
    ChartFrame,
    NButton
  },
  setup() {
    const route = useRouter()
    const state = reactive({
      catalogId: history.state.catalogId ? history.state.catalogId : 0,
      catalogName: history.state.catalogName
        ? history.state.catalogName
        : 'ALL',
      params: inject('searchParams'),
      market: 'rakuten',
      tableName: [
        // image
        {
          width: 80,
          fixed: true,
          render(h, scope) {
            console.log(scope)
            const img = scope.item_image ? scope.item_image : ''
            const url = getSmallImg(state.market, img)
            return h('img', {
              src: url,
              style: 'width:60px; height:auto;vertical-align:middle;'
            })
          }
        }
      ]
    })
    const addItemByUniqueItemCode = () => {
      noticeItems({
        market: 'rakuten',
        unique_item_codes: ['1#:@candymagic#:@rv-100'],
        catalog_id: 0
      }).then((res) => {
        console.log(res)
      })
    }
    const addItemByURL = () => {
      noticeItemByUrl({
        market: 'rakuten',
        item_url: 'https://item.rakuten.co.jp/alice-zk/ny263',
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

    const {
      loading,
      curPage,
      pageSize,
      result: tableData,
      totalNum,
      resData,
      queryData
    } = useMixPagination({
      cancelMountedQuery: true,
      step: 1,
      params: state.params,
      apiFunc: searchItem
    })

    watch(
      () => state.params,
      (newVal) => {
        if (newVal) {
          console.log(state.params)
          queryData(1)
        }
      }
    )
    return {
      // ...toRefs(func),
      // ...toRefs(data),
      // ...toRefs(setting),
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      queryData,
      addItemByUniqueItemCode,
      addItemByURL,
      compare,
      getAllAuthPro,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped></style>
