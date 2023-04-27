<template>
   <div class="shop-content">
    <div class="shop-breadCrumb ">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0"> > </span>
        <span :class="index === 2 ? 'shop-hover-underline' : ''" @click="index > 1 && index < breadCrumb.length - 1 ? changeCid(item) : ''">{{ item.title }}</span>
      </template>
    </div>
    <div  class="shop-condition-content">
      <ConditionFrame icon="fas fa-sliders-h">
        <el-form class="shop-form" label-position="left">
          <el-form-item prop="Col.prop" :label="$t('$trackType')">
            <NSelect v-model="type" :dataList="typeList" class="select-Width"></NSelect>
          </el-form-item>
          <el-form-item prop="Col.prop" :label="$t('$shopName')">
            <el-input v-model="shop_title" class="shop-input"></el-input>
          </el-form-item>
          <el-form-item prop="Col.prop" :label="$t('$shop_url')">
            <el-input v-model="shop_title" class="shop-input"></el-input>
          </el-form-item>
          <span @click="getData('search','')" class="shop-search">{{$t('$search')}}</span>
        </el-form>
      </ConditionFrame>
      <div class="margin-collapse"></div>
      <ResultFrame>
        <ChartFrame :chartId="chartId" @resize="resize" @download="getData('download',$event)" class="n-margin-bottom20"  :collapse="true">
          <template #title>
            <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
            {{tableTitle }}
          </template>
          <template #content>
            <div class="table-content"  v-loading="loading">
              <NTable border :tableName="tableName" :defaultSort="defaultSort" :tableData="tableData" :multipleSelect="false" :selectFunc="selectFunc"  @changeSort="getData('order', $event)" @checkSelect="checkSelect" >
                <template v-slot:empty>
                  <div class="noData">{{$t('$noNoticeData')}}<el-button @click="goToItemAnalyse">{{ $t('$itemMove') }}</el-button></div>
                </template>
              </NTable>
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
    </div>
  </div>
</template>
<script>
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import ConditionFrame from 'src/components/ConditionFrame'
import NTable from 'src/components/NTable'
import NSelect from 'src/components/form/NSelect.vue'
import { useRouter } from 'vue-router'
import { reactive, toRefs, ref } from 'vue'
import { $t } from 'src/boot/i18n'
import { getItemListTrack } from 'src/api/shop/shop.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { NDownLoad } from 'src/util/download'
export default {
  name: 'ItemChangeNameOrPrice',
  components: { ConditionFrame, ResultFrame, ChartFrame, NTable, NSelect },
  setup() {
    const route = useRouter()
    const state = reactive({
      breadCrumb: [],
      tableTitle: '',
      typeList: [{ value: 'price', label: $t('$trend_index9') }, { value: 'title', label: $t('$shop_change_name') }]
    })
    const params = ref({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      shop_url: route.currentRoute.value.query?.type || '',
      shop_title: route.currentRoute.value.query?.type || '',
      track_type: route.currentRoute.value.query?.type || 'price',
      sort_type: '',
      order_type: ''
    })
    const defaultSort = ref({
      prop: 'last_30_sales',
      order: 'descending'
    })
    state.breadCrumb.push(
      { title: params.value.market.replace(params.value.market[0], params.value.market[0].toUpperCase()) },
      { title: $t('$stat_shopAnalysis') },
      { title: $t('$shop_all') },
      { title: state.type === 'price' ? $t('trend_index9') : $t('$shop_change_name') }
    )
    const { loading, curPage, pageSize, result: tableData, totalNum, resData, queryData } = useMixPagination({
      step: 10,
      apiFunc: getItemListTrack,
      params: params.value
    })
    function getData(type, info) {
      if (type === 'order') {
        params.value.sort_type = info.prop
        params.value.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
      } else if (type === 'download') {
        NDownLoad(params.value, '/shop/get-item-list-track', info)
        return
      }
      queryData(1, true)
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
      defaultSort,
      getData
    }
  }
}
</script>
<style lang="scss" scoped>

</style>
