<template>
  <div class="stat-breadCrumb ">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0"> > </span>
      <span :class="index > 1 && index < breadCrumb.length - 1 ? 'blue' : ''" @click="index > 1 && index < breadCrumb.length - 1 ? changeFolder() : ''">{{ item }}</span>
    </template>
  </div>
  <div>
    <span @click=openSetDialog()>{{ $t('$wayOfCompareItems') }}</span>
  </div>
  <div class="content">
    <ResultFrame >
      <ChartFrame :chartId="chartId" @resize="resize" @download="getItemData" class="n-margin-bottom20" :collapse="true">
        <template #title>
          <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
        </template>
        <template #content>
          <NTable border :tableName="tableName" :defaultSort="defaultSort" :tableData="tableData" @changeSort="getItemData('order', $event)" ></NTable>
        </template>
      </ChartFrame>
    </ResultFrame>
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
  <n-dialog v-model="dialogShow" width="35%" :show-close="true" align-center id="notice">
    <template #header>
      <div>{{ $t('$wayOfCompareItems') }}</div>
    </template>
    <div>
      asdfgh
    </div>
    <template #footer>
      <div class="dialog-footer b-justify-center">
        <NormalBtn
          :label="$t('$confirm2')"
          no-caps
          class="orangeBtn q-mr-md blueBtn"
          @click="() => (dialogShow = false)"
        ></NormalBtn>
      </div>
    </template>
  </n-dialog>
</template>

<script>
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import NDialog from 'src/components/NDialog.vue'
import NormalBtn from 'src/components/NormalBtn.vue'
import { reactive, toRefs, ref } from 'vue'
import { useRouter } from 'vue-router'
import { numFormat } from 'src/util/numFormat'
import dayjs from 'dayjs'
import { $t } from 'src/boot/i18n'
import { getItemList } from 'src/api/item'
import { useMixPagination } from 'src/util/mixPagination.js'
import Tooltip from 'src/components/Tooltip.vue'
import { getSmallImg } from 'src/util/getSmallImg.js'

export default ({
  components: { ResultFrame, ChartFrame, NormalBtn, NTable, NDialog },
  setup() {
    const route = useRouter()
    const state = reactive({
      breadCrumb: [],
      dialogShow: false,
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      catalog: route.currentRoute.value.query?.catalog || 'track_price' // track_price, track_title
    })
    const params = ref({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      catalog: 'track_price',
      title: 'title',
      sort_type: '',
      order_type: '',
      page: 1,
      page_size: 20
    })

    function getNameList() {
      state.tableName = [
        {
          width: 75,
          prop: 'item_image',
          fixed: true,
          render(h, scope, $index) {
            return h(
                <div style="display:flex; flex-flow:row; align-items:center; justify-content:flex-start">
                  <img src={scope.item_image} style="width:60px;height:60px"/>
                </div>
            )
          }
        },
        {
          label: $t('$itemName'),
          width: 240,
          prop: 'item_title',
          fixed: true,
          render(h, scope, $index) {
            return h(
                <div>
                  <a target='_blank' href={scope.item_url} title={scope?.item_title?.length > 100 ? scope.item_title : ''}> {scope?.item_title?.length > 100 ? scope?.item_title?.substring(0, 100) + '...' : scope.item_title}</a>
                </div>
            )
          }
        },
        {
          label: $t('$category'),
          width: 90,
          prop: 'index',
          fixed: true
        },
        {
          label: $t('$shopName'),
          width: 240,
          prop: 'shop_title',
          fixed: true,
          render(h, scope) {
            return h(
              <div>
                <a href={scope.shop_url} target='_blank'>{scope.shop_title}</a>
              </div>
            )
          }
        },
        {
          label: $t('$price2'),
          width: 60,
          prop: 'price',
          fixed: true
        },
        {
          label: $t('$freePostage'),
          width: 45,
          prop: 'free_postage',
          fixed: true,
          render(h, scope) {
            return h(
              <div> <span class={scope.free_postage === '込' ? 'postage-red' : 'postage-blue'}>{scope.free_postage === '込' ? $t('$isFreePostage') : $t('$notFreePostage')}</span></div>
            )
          }
        },
        {
          label: $t('$inventory'),
          width: 45,
          prop: 'has_inventory',
          fixed: true,
          render(h, scope) {
            return h(
              <div> <span class={scope.has_inventory === true ? 'postage-green' : 'postage-red'}>{scope.has_inventory === true ? $t('$isInventory') : $t('$notInventory')}</span></div>
            )
          }
        },
        {
          label: $t('$point'),
          width: 45,
          prop: 'point',
          fixed: true
        },
        {
          headerRender(h, scope) {
            return (
                <div>
                  <span>{$t('$lastSaleAll')}</span>
                  <Tooltip msg={(state.market === 'amazon' ? $t('$amazon') : state.market === 'yahoo' ? $t('$yahoo') : $t('$rakuten')) + $t('$salesTootip')}></Tooltip>
                </div>
            )
          },
          children: [
            { label: $t('$sales7'), prop: 'last_7_sales', width: 80, sortable: 'custom', fitColumn: true },
            { label: $t('$numUnit'), prop: 'last_7_num', width: 40, sortable: 'custom', fitColumn: true },
            { label: $t('$sales14'), prop: 'last_14_sales', width: 80, sortable: 'custom', fitColumn: true },
            { label: $t('$numUnit'), prop: 'last_14_num', width: 40, sortable: 'custom', fitColumn: true },
            { label: $t('$sales30'), prop: 'last_30_sales', width: 80, sortable: 'custom', fitColumn: true },
            { label: $t('$numUnit'), prop: 'last_30_num', width: 40, sortable: 'custom', fitColumn: true }
          ],
          width: 360
        },
        {
          label: $t('$reviewNum2'),
          width: 60,
          prop: 'review_num'
        },
        {
          label: $t('$evaluation'),
          width: 45,
          prop: 'review_rate'
        },
        {
          label: $t('$addTime'),
          width: 90,
          prop: 'add_date'
        },
        {
          label: $t('$track'),
          width: 90,
          prop: 'index'
        },
        {
          label: $t('$operate'),
          width: 120,
          prop: 'index'
        }
      ]
    }
    getNameList()

    state.breadCrumb.push(state.market.replace(state.market[0], state.market[0].toUpperCase()), $t('$itemAnalysis'), $t('$allFolders'))
    if (state.catalog === 'track_price') {
      state.breadCrumb.push($t('$itemListTrackPrice'))
    } else {
      state.breadCrumb.push($t('$itemListTrackTitle'))
    }

    function getItemData(type, info) {
      queryData(1, true)
    }
    const { loading, curPage, pageSize, result: tableData, totalNum, resData, queryData } = useMixPagination({
      step: 10,
      apiFunc: getItemList,
      params: params.value,
      resultFunc: formatter
    })
    function formatter(data) {
      data.forEach((item, index) => {
        item.item_image = getSmallImg(state.market, item.item_image)
        item.price = numFormat(item.price)
        item.last_30_sales = item.last_30_sales ? numFormat(item.last_30_sales * 1 / 1000) : item.last_30_sales
        item.last_30_num = numFormat(item.last_30_num)
        item.last_14_sales = item.last_14_sales ? numFormat(item.last_14_sales * 1 / 1000) : item.last_14_sales
        item.last_14_num = numFormat(item.last_14_num)
        item.last_7_sales = item.last_7_sales ? numFormat(item.last_7_sales * 1 / 1000) : item.last_7_sales
        item.last_7_num = numFormat(item.last_7_num)
        item.review_num = numFormat(item.review_num)
        item.review_rate = item.review_rate ? numFormat(item.review_rate, 2) : item.review_rate
        item.add_date = item.add_date ? dayjs(item.add_date).format('YYYY-MM-DD') : ''
        item.status.price_track = item.status.price_track ? $t('$open') : $t('$close')
        item.status.title_track = item.status.title_track ? $t('$open') : $t('$close')
      })
      return data
    }

    function openSetDialog() {
      state.dialogShow = true
    }

    function changeFolder() {
      route.push({ name: 'catalogList', query: { Cpage: state.market } })
    }

    return {
      ...toRefs(state),
      params,
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      getItemData,
      getNameList,
      openSetDialog,
      changeFolder
    }
  }
})
</script>

<style scoped lang="scss">
.content {
  min-height: 500px;
  background: #ffffff;
  border: 1px solid #cccccc;
  padding:20px;
}
.blue{
  color: #337ab7;
  text-decoration: none;
}
.blue:hover{
  text-decoration: underline;
}
.pagination-content{
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: flex-end;
  margin-top: 5px;
}
</style>
