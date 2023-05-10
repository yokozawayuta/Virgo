<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form class="shop-form" label-position="left" label-width="70px">
      <el-form-item prop="Col.prop" :label="$t('$itemName')">
        <el-input v-model="item_keyword_like" class="shop-input" :placeholder="market === 'amazon' ? $t('$shop_plachehodle_asin') : ''"></el-input>
      </el-form-item>
      <el-form-item  :label="$t('$trackType')">
        <NSelect v-model="adsType" :dataList="adsList" class="select-Width2"></NSelect>
        <NSelect v-model="adsType1" :dataList="adsList1" class="select-Width3" v-if="adsType"></NSelect>
      </el-form-item>
      <el-form-item prop="Col.prop" :label="$t('$category')">
        <CategoryCascade :cidPath="cidPath" @callback="getCategory"></CategoryCascade>
      </el-form-item>
      <span @click="getData('search','')" class="shop-search">{{$t('$search')}}</span>
    </el-form>
  </ConditionFrame>
  <div class="margin-collapse"></div>
  <ResultFrame>
    <ChartFrame :chartId="chartId" @resize="resize" class="n-margin-bottom20"  :collapse="true">
      <template #title>
        <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
        {{ tableTitle }}
      </template>
      <template #content>
        <div class="table-content"  v-loading="loading">
          <NTable border :tableName="tableName" :tableData="tableData"  @changeSort="getData('order', $event)" :headerMethod="headerMethod" >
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
import { computed, reactive, toRefs, watch } from 'vue'
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import { getAnalysisItemList } from 'src/api/shop/shop.js'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { numFormat } from 'src/util/numFormat'
import { useMixPagination } from 'src/util/mixPagination.js'
import { useRouter } from 'vue-router'
import CategoryCascade from 'src/components/CategoryCascade.vue'
import router from 'src/router/index.js'
import { $t } from 'src/boot/i18n'
import NSelect from 'src/components/form/NSelect.vue'
import { NDownLoad } from 'src/util/download'
export default {
  components: { ConditionFrame, ResultFrame, ChartFrame, NTable, CategoryCascade, NSelect },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      showDialog: false,
      adsList: [
        { label: $t('$shop_ads_not_limit'), value: '' },
        { label: $t('$shop_ads_web'), value: 1 },
        { label: $t('$shop_ads_email'), value: 2 },
        { label: $t('$shop_ads_search'), value: 3 }
      ],
      adsList1: [],
      platform_shop_code: route.currentRoute.value.query.platform_shop_code ? decodeURIComponent(route.currentRoute.value.query.platform_shop_code) : '',
      cidPath: route.currentRoute.value.query.cid_path ? decodeURIComponent(route.currentRoute.value.query.cid_path) : '',
      adsType: '',
      adsType1: ''
    })
    const params = reactive({
      cid_path: state.cidPath,
      date: '',
      item_keyword_like: '',
      platform_shop_codes: state.platform_shop_code ? [state.platform_shop_code] : [],
      market: state.market,
      ads_Type: ''
    })
    state.adsList1 = computed(() => {
      if (state.market === 'rakuten') {
        if (state.adsType === 1) {
          return [
            { label: '全て', value: '' },
            { label: 'トップ', value: 'top' },
            { label: 'トップ(スマホ)', value: 'm_top' },
            { label: 'トップ特集', value: 'topevent' },
            { label: '特集', value: 'event' },
            { label: '特集(スマホ)', value: 'm_event' },
            { label: 'ジャンル', value: 'category' },
            { label: 'ジャンル(スマホ)', value: 'm_category' },
            { label: 'クーポン', value: 'coupon' },
            { label: 'あす楽', value: 'asuraku' },
            { label: '送料無料', value: 'freeshipping' },
            { label: '定期購入', value: 'regular' },
            { label: 'プロダクト', value: 'product' },
            { label: 'ランキング', value: 'ranking' }
          ]
        } else if (state.adsType === 3) {
          return [
            { label: '全て', value: '' },
            { label: '楽天メルマガ', value: 'email_0' },
            { label: 'ショップメルマガ', value: 'email_1' }
          ]
        } else {
          return [
            { label: '全て', value: '' },
            { label: 'サーチ広告', value: 'cpc' },
            { label: 'サーチ広告(スマホ)', value: 'm_cpc' }
          ]
        }
      } else {
        if (state.adsType === 1) {
          return [
            { label: '全て', value: '' },
            { label: 'トップ', value: 'top' },
            { label: 'トップ(スマホ)', value: 'm_top' },
            { label: '検索結果', value: 'search' },
            { label: '検索結果(スマホ)', value: 'm_search' },
            { label: '特集', value: 'event' },
            { label: '特集(スマホ)', value: 'm_event' },
            { label: 'ジャンル', value: 'category' },
            { label: 'ジャンル(スマホ)', value: 'm_category' },
            { label: 'クーポン', value: 'coupon' },
            { label: 'クーポン(スマホ)', value: 'm_coupon' },
            { label: 'レビュー', value: 'review' },
            { label: 'レビュー(スマホ)(スマホ)', value: 'm_review' },
            { label: 'ランキング', value: 'ranking' },
            { label: 'ランキング(スマホ)', value: 'm_ranking' },
            { label: 'クリック', value: 'clk' },
            { label: 'クリック(スマホ)', value: 'm_clk' }
          ]
        } else if (state.adsType === 3) {
          return [
            { label: '全て', value: '' },
            { label: 'Yhaooメルマガ', value: 'email_0' },
            { label: 'ショップメルマガ', value: 'email_1' }
          ]
        } else {
          return [
            { label: '全て', value: '' },
            { label: 'サーチ広告', value: 'cpc' }
          ]
        }
      }
    })
    watch(
      () => state.adsType,
      (newVal, oldVal) => {
        state.adsType1 = 'all'
      }
    )
    state.tableName = [ // img 商品名 category 价格 广告出稿 包邮 在库 point (7 14 30) 评价 评分 出品者数 fba出品者数 追击 操作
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
        width: 180,
        render(h, scope) {
          return h(
            <div class="table-category">{ scope?.category ? Object.keys(scope?.category)?.map((item, index) => <span> {index > 0 ? <span class="red">»</span> : ''} <span class="table-title" onClick={() => { goToPath('goBack', item) }}>{scope?.category[item]}</span></span>) : '' }</div>
          )
        }
      },
      {
        label: $t('$price2'),
        prop: 'price',
        width: 100,
        fitColumn: true
      },
      {
        label: $t('$point'),
        prop: 'point',
        width: 80,
        render(h, scope) {
          return h(
            <div> <span>{scope.point !== '' ? scope.point + $t('$pointUnit') : ''}</span></div>
          )
        }
      },
      { label: $t('$shop_tableName12'), prop: 'category_title', width: 120, fitColumn: true },
      { label: $t('$shop_tableName12'), prop: 'pre_rank', width: 100, fitColumn: true },
      { label: $t('$shop_tableName12'), prop: 'after_rank', width: 100, fitColumn: true },
      { label: $t('$shop_tableName13'), prop: 'title_change_count', width: 120, fitColumn: true },
      { label: $t('$shop_tableName14'), prop: 'price_change_count', width: 120, fitColumn: true },
      { label: $t('$shop_tableName15'), prop: 'point_change_count', width: 120, fitColumn: true },
      {
        prop: 'shop_count',
        width: 180,
        label: $t('$shop_item_ads'),
        fitColumn: true,
        render(h, scope) {
          return h(
            <div class="table-category">{scope?.ads?.length > 0 ? scope?.ads?.map((item, index) => <span><span class="table-ads"><span class="ads_content">特</span><span class="ads_unit">{item.ads_num}</span></span></span>) : '' }</div>
          )
        }
      },
      {
        label: $t('$operate'),
        width: 100,
        render(h, scope) {
          return h(
            <div>
              <span
                class="shop-operate"
                onClick={() => { goToPath('detail', scope.unique_item_code) }}>
                {$t('$shop_ads')}
              </span>
              <span
                class="shop-operate b-marginLeft5"
                onClick={() => { goToPath('detail', scope.unique_item_code) }}>
                {$t('$shop_add')}
              </span>
            </div>
          )
        }
      }
    ]
    const { loading, curPage, pageSize, result: tableData, totalNum, resData, queryData } = useMixPagination({
      step: 10,
      apiFunc: getAnalysisItemList,
      params,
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
        item.shop_count = numFormat(item.shop_count)
        item.shop_fba_count = numFormat(item.shop_fba_count)
      })
      return data
    }
    function getData(type, info) {
      if (state.adsType === '') {
        params.ads_Type = ''
      } else {
        params.ads_Type = state.adsType + '-' + state.adsType1
      }
      if (type === 'download') {
        NDownLoad(params, '/marketing/get-analysis-item-list', info)
        return
      }
      queryData(1, true)
    }
    function getCategory(category) {
      params.cid_path = category
    }
    const tableTitle = computed(() => {
      const length = tableData.value.length || 0
      return $t('$shop_table_title', { value: length, value1: (curPage.value - 1) * pageSize.value + 1, value2: curPage.value * pageSize.value > length ? length : curPage.value * pageSize.value })
    })
    function goToPath(type, code) {
      if (type === 'index') {
        router.push({ name: 'shopList', query: { market: state.market } })
      } else if (type === 'goBack') {
        router.push({ name: 'AnalysisItemList', query: { market: state.market, platform_shop_codes: encodeURIComponent(state.platform_shop_code), cid_path: encodeURIComponent(code) } })
      } else {
        router.push({ name: 'index', query: { market: state.market, unique_item_code: code } })
      }
    }
    function headerMethod({ row, column, rowIndex, columnIndex }) {
      if (row[0].level === 1) {
        row[0].colSpan = 0
        row[1].colSpan = 2
        row[5].colSpan = 0
        row[6].colSpan = 0
        row[7].colSpan = 3
        if (columnIndex === 0 || columnIndex === 5 || columnIndex === 6) {
          return { display: 'none' }
        }
      }
    }
    return {
      ...toRefs(state),
      ...toRefs(params),
      loading,
      curPage,
      pageSize,
      tableData,
      tableTitle,
      totalNum,
      resData,
      getCategory,
      headerMethod,
      getData
    }
  }
}
</script>
