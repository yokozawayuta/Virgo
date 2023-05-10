<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form class="shop-form" label-position="left" label-width="70px">
      <el-form-item prop="Col.prop" :label="$t('$shop_ads_type')">
        <NSelect v-model="ads_type" :dataList="adsList" class="select-Width2"></NSelect>
        <NSelect v-model="ads_type1" :dataList="adsList1" class="select-Width3"></NSelect>
      </el-form-item>
      <el-form-item  :label="$t('$logDate')">
        <NDatePicker v-model="date_start" :type="date" :clearable="false"></NDatePicker>
        <span class="b-margin10">〜</span>
        <NDatePicker v-model="date_end" :type="date" :clearable="false"></NDatePicker>
      </el-form-item>
      <span @click="getData('search','')" class="shop-search">{{$t('$search')}}</span>
    </el-form>
  </ConditionFrame>
  <div class="margin-collapse"></div>
  <ResultFrame>
    <ChartFrame :chartId="chartId" @download="getData('download')" @resize="resize" class="n-margin-bottom20"  :collapse="true">
      <template #title>
        <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
        {{ tableTitle }}
      </template>
      <template #content>
        <div class="table-content"  v-loading="loading">
          <NTable border :tableName="tableName" :tableData="tableData" >
            <template v-slot:empty>
              <div class="noData">{{$t('$noNoticeData')}}<el-button @click="goToItemAnalyse">{{ $t('$itemMove') }}</el-button></div>
            </template>
          </NTable>
        </div>
        <div class="margin-collapse"></div>
      </template>
    </ChartFrame>
  </ResultFrame>
</template>
<script>
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import { computed, reactive, toRefs, watch } from 'vue'
import NSelect from 'src/components/form/NSelect.vue'
import NDatePicker from 'src/components/form/NDatePicker.vue'
import { useRouter } from 'vue-router'
import { getAnalysisItemAd } from 'src/api/shop/shop.js'
import { NDownLoad } from 'src/util/download'
import { numFormat } from 'src/util/numFormat'
import { getSmallImg } from 'src/util/getSmallImg.js'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { $t } from 'src/boot/i18n'
export default {
  components: { ConditionFrame, ResultFrame, ChartFrame, NTable, NSelect, NDatePicker },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      showDialog: false,
      tableName: [],
      tableData: [],
      adsList: [],
      adsList1: [],
      ads_type: 1,
      ads_type1: 'all',
      date_start: '',
      date_end: '',
      platform_shop_codes: route.currentRoute.value.query.platform_shop_code ? decodeURIComponent(route.currentRoute.value.query.platform_shop_code) : ''
    })
    state.adsList = [
      { label: 'WEB広告', value: 1 },
      { label: 'メール広告', value: 3 },
      { label: 'サーチ広告', value: 2 }
    ]
    state.adsList1 = computed(() => {
      if (state.market === 'rakuten') {
        if (state.ads_type === 1) {
          return [
            { label: '全て', value: 'all' },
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
        } else if (state.ads_type === 3) {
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
        if (state.ads_type === 1) {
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
        } else if (state.ads_type === 3) {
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
      () => state.ads_type,
      (newVal, oldVal) => {
        state.ads_type1 = 'all'
      }
    )
    const now = new Date()
    state.date_end = dayjs(now.getTime() - 3600 * 24 * 2 * 1000).format('YYYY-MM-DD')
    state.date_start = dayjs(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)).format('YYYY-MM-DD')
    function formatter(data) {
      data.forEach(item => {
        item.item_image = getSmallImg(state.market, item.item_image)
        item.date = dayjs(item.date).format('YYYY-MM-DD')
        item.total_rank = numFormat(item.pre_price)
        item.rank1 = item.category_rank[0].rank
        item.rank2 = item.category_rank[1].rank
        item.rank3 = item.category_rank[2].rank
        state.tableData.push(item)
      })
    }
    function getData(type, info) {
      const params = {
        market: state.market,
        ads_type: '',
        date_start: state.date_start,
        date_end: state.date_end,
        // platform_shop_codes: state.platform_shop_code ? [state.platform_shop_code] : []
        platform_shop_codes: ['1#:@oimoya']
      }
      params.ads_type = state.ads_type + '-' + state.ads_type1
      if (type === 'download') {
        NDownLoad(params, '/marketing/get-analysis-item-ad', info)
      } else {
        getAnalysisItemAd(params).then(res => {
          if (res.data.code === 20000) {
            formatterTableName(res.data.data.list)
            formatter(res.data.data.list)
          } else {
            ElMessage.error(res.data.message)
          }
        })
      }
    }
    function formatterTableName(data) {
      state.tableName = [
        {
          label: $t('$logDate'),
          width: 120,
          prop: 'date',
          fitCloumn: true
        },
        {
          label: $t('$shop_total'),
          width: 100,
          prop: 'total_rank',
          fitCloumn: true
        },
        {
          label: data[0].category_rank[0].lv1name,
          width: 120,
          prop: 'rank1',
          fitCloumn: true
        },
        {
          label: data[0].category_rank[1].lv2name,
          width: 120,
          prop: 'rank2',
          fitCloumn: true
        },
        {
          label: data[0].category_rank[2].lv3name,
          width: 120,
          prop: 'rank3',
          fitCloumn: true
        },
        {
          label: $t('$shop_tableName1'),
          width: 120,
          prop: 'ads',
          fitCloumn: true
        },
        {
          label: $t('$shop_tableName2'),
          width: 120,
          prop: 'ads_title',
          fitCloumn: true
        },
        {
          label: $t('$shop_tableName3'),
          width: 'auto',
          minWidth: 300,
          prop: 'ads_url',
          fitCloumn: true
        },
        {
          label: $t('$shop_tableName4'),
          width: 'auto',
          minWidth: 200,
          prop: 'ads_content',
          fitCloumn: true
        }
      ]
    }
    getData()

    return {
      ...toRefs(state),
      getData
    }
  }
}
</script>
