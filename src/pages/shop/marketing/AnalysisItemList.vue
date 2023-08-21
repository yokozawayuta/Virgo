<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form
      class="shop-form"
      label-position="left"
      label-width="70px"
      v-loading="conditionLoading"
    >
      <el-form-item prop="Col.prop" :label="$t('$itemName')">
        <el-input
          v-model="item_title"
          class="shop-input"
          :placeholder="market === 'amazon' ? $t('$shop_plachehodle_asin') : ''"
        ></el-input>
      </el-form-item>
      <el-form-item :label="$t('$shop_ads_type')">
        <NSelect
          v-model="adType"
          :dataList="adsList"
          class="select-Width2"
        ></NSelect>
        <NSelect
          v-model="adType1"
          :dataList="adsList1"
          class="select-Width3"
          v-if="adType"
        ></NSelect>
      </el-form-item>
      <el-form-item prop="Col.prop" :label="$t('$category')">
        <CategoryCascade
          :cidPath="cidPath"
          @callback="getCategory"
          v-if="showCategory"
        ></CategoryCascade>
      </el-form-item>
      <span @click="getData('search', '')" class="shop-search">
        {{ $t('$search') }}
      </span>
    </el-form>
  </ConditionFrame>
  <div class="margin-collapse"></div>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      class="n-margin-bottom20"
      @download="getData('download', $event)"
      :collapse="true"
    >
      <template #title>
        <q-icon
          name="fa fa-fw aj_panel-header-icon-primary fa-th-list"
        ></q-icon>
        {{ tableTitle }}
      </template>
      <template #content>
        <div class="table-content" v-loading="loading">
          <NTable
            border
            :tableName="tableName"
            :tableData="tableData"
            :headerMethod="headerMethod"
          ></NTable>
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
import { computed, nextTick, reactive, toRefs, watch } from 'vue'
import { useRouter } from 'vue-router'

import { getAnalysisItemList } from 'src/api/shop/shop.js'
import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import { filterParams, setShopSession } from 'src/util/diff'
import { NDownLoad } from 'src/util/download'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { numFormat } from 'src/util/numFormat'

import CategoryCascade from 'src/components/CategoryCascade.vue'
import ChartFrame from 'src/components/ChartFrame'
import ConditionFrame from 'src/components/ConditionFrame'
import NTable from 'src/components/NTable'
import ResultFrame from 'src/components/ResultFrame'
import NSelect from 'src/components/form/NSelect.vue'

import { getAdTypeList } from '../commonJs/shopAdType'
import AdIconVue from '../component/adIcon/AdIcon.vue'

export default {
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NTable,
    CategoryCascade,
    NSelect
  },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      adsList: [
        { label: $t('$shop_ads_not_limit'), value: '' },
        { label: $t('$shop_ads_web'), value: 1 },
        { label: $t('$shop_ads_email'), value: 3 },
        { label: $t('$shop_ads_search'), value: 2 }
      ],
      showCategory: true,
      adsList1: [],
      date: route.currentRoute.value.query?.date || '',
      item_title: route.currentRoute.value.query?.item_title
        ? decodeURIComponent(route.currentRoute.value.query?.item_title)
        : '',
      platform_shop_code: route.currentRoute.value.query.platform_shop_code
        ? decodeURIComponent(route.currentRoute.value.query.platform_shop_code)
        : '',
      uniqueItemCode: route.currentRoute.value.query.unique_item_code
        ? decodeURIComponent(route.currentRoute.value.query.unique_item_code)
        : '',
      cidPath: route.currentRoute.value.query.cid_path
        ? decodeURIComponent(route.currentRoute.value.query.cid_path)
        : '',
      adType: '',
      conditionLoading: false,
      adType1: ''
    })
    state.adsList1 = computed(() => {
      const arr = getAdTypeList(state.market, state.adType)
      return arr
    })
    if (route.currentRoute.value.query.ad_type) {
      state.adType = route.currentRoute.value.query.ad_type.split('-')[0] * 1
      state.adType1 = route.currentRoute.value.query.ad_type.split('-')[1]
    } else {
      state.adType = ''
    }
    const params = reactive({
      cid_path: state.cidPath,
      date: state.date,
      item_keyword_like: state.item_title,
      platform_shop_codes: state.platform_shop_code
        ? [state.platform_shop_code]
        : [],
      unique_item_code: state.uniqueItemCode ? [state.uniqueItemCode] : [],
      market: state.market,
      ad_type: state.adType === '' ? '' : state.adType + '-' + state.adType1
    })
    watch(
      () => state.adType,
      (newVal, oldVal) => {
        state.adType1 = 'all'
      }
    )
    state.tableName = [
      // img 商品名 category 价格 广告出稿 包邮 在库 point (7 14 30) 评价 评分 出品者数 fba出品者数 追击 操作
      {
        label: $t('$itemName'),
        width: 70,
        render(h, scope) {
          return <img src={scope.item_image} width="60" height="60" />
        }
      },
      {
        label: $t('$itemName'),
        minWidth: 170,
        render(h, scope) {
          return (
            <div class="table-title">
              <a
                target="_blank"
                href={scope.item_url}
                v-html={scope.item_title}
              ></a>
            </div>
          )
        }
      },
      {
        label: $t('$category'),
        minWidth: 120,
        render(h, scope) {
          return h(
            <div class="table-category">
              {scope?.category
                ? Object.keys(scope?.category)?.map((item, index) => (
                    <span>
                      {' '}
                      {index > 0 ? <span class="red">»</span> : ''}{' '}
                      <span
                        class="table-title"
                        onClick={() => {
                          goToPath('goBack', item)
                        }}
                      >
                        {scope?.category[item]}
                      </span>
                    </span>
                  ))
                : ''}
            </div>
          )
        }
      },
      {
        label: $t('$price2'),
        prop: 'price',
        align: 'right',
        fitColumn: true,
        minWidth: 60
      },
      {
        label: $t('$point'),
        prop: 'point',
        minWidth: 30,
        render(h, scope) {
          return h(
            <div>
              {' '}
              <span>
                {scope.point !== '' ? scope.point + $t('$pointUnit') : ''}
              </span>
            </div>
          )
        }
      },
      { label: $t('$shop_tableName12'), prop: 'category_title', minWidth: 80 },
      {
        label: $t('$shop_tableName12'),
        prop: 'now_rank',
        minWidth: 60,
        align: 'right'
      },
      {
        label: $t('$shop_tableName12'),
        align: 'right',
        prop: 'change_rank',
        fitColumn: true,
        minWidth: 60,
        render(h, scope) {
          return h(
            <span class="table-price">
              {scope.change_rank !== '--'
                ? '(' + scope.change_rank
                : scope.change_rank}
              <i
                class={
                  scope.rank_flag * 1 === 1
                    ? 'fa fa-2x fa-arrow-up up-icon'
                    : scope.rank_flag * 1 === 2
                    ? 'fa fa-2x fa-arrow-down down-icon'
                    : ''
                }
              ></i>
              {scope.change_rank !== '--' ? ')' : ''}
            </span>
          )
        }
      },
      {
        align: 'right',
        fitColumn: true,
        prop: 'title_change_count',
        width: 70,
        headerRender(h, scope) {
          return h(
            <div class="render-header-right">
              <span> {$t('$itemName')}</span>
              <span>{$t('$shop_list_37')}</span>
            </div>
          )
        },
        render(h, scope) {
          return h(
            <span
              class="shop-hover-underline"
              onClick={() => goToPath('itemAdd', scope, 'title')}
            >
              {scope.title_change_count}
            </span>
          )
        }
      },
      {
        align: 'right',
        fitColumn: true,
        prop: 'price_change_count',
        width: 70,
        headerRender(h, scope) {
          return h(
            <div class="render-header-right">
              <span> {$t('$price2')}</span>
              <span>{$t('$shop_list_37')}</span>
            </div>
          )
        },
        render(h, scope) {
          return h(
            <span
              class="shop-hover-underline"
              onClick={() => goToPath('itemAdd', scope, 'price')}
            >
              {scope.price_change_count}
            </span>
          )
        }
      },
      {
        align: 'right',
        fitColumn: true,
        prop: 'point_change_count',
        width: 70,
        headerRender(h, scope) {
          return h(
            <div class="render-header-right">
              <span> {$t('$point')}</span>
              <span>{$t('$shop_list_37')}</span>
            </div>
          )
        },
        render(h, scope) {
          return h(
            <span
              class="shop-hover-underline"
              onClick={() => goToPath('itemAdd', scope, 'point')}
            >
              {scope.point_change_count}
            </span>
          )
        }
      },
      {
        prop: 'shop_count',
        minWidth: 140,
        label: $t('$shop_item_ads'),
        render(h, scope) {
          return h(
            <div>
              {scope?.ads?.length > 0
                ? scope?.ads?.map((item, index) => (
                    <AdIconVue
                      type={item.ads_type}
                      value={item.ads_num}
                      onClick={() =>
                        goToPath(
                          'itemAds',
                          scope,
                          item.main_type + '-' + item.ads_type
                        )
                      }
                    ></AdIconVue>
                  ))
                : ''}
            </div>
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
                onClick={() => {
                  goToPath('adsAnalysis', scope)
                }}
              >
                {$t('$shop_ads')}
              </span>
              <span
                class="shop-operate b-marginLeft5"
                onClick={() => {
                  goToPath('itemAdd', scope)
                }}
              >
                {$t('$shop_add')}
              </span>
            </div>
          )
        }
      }
    ]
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
      apiFunc: getAnalysisItemList,
      params,
      resultFunc: formatter
    })
    function formatter(data) {
      data.forEach((item, index) => {
        item.item_image = getSmallImg(state.market, item.item_image)
        item.price = numFormat(item.price)
        item.category_title = item.category_title || '--'
        item.now_rank = item.now_rank || '--'
        item.change_rank = item.change_rank || '--'
      })
      return data
    }
    function getData(type, info) {
      if (type === 'download') {
        NDownLoad(
          { ...params, dl_type: info },
          '/marketing/get-analysis-item-list',
          info
        )
      } else if (type === 'search') {
        if (
          params.date === state.date &&
          params.cid_path === state.cidPath &&
          params.item_keyword_like === state.item_title &&
          params.ad_type ===
            (state.adType === '' ? '' : state.adType + '-' + state.adType1)
        ) {
          // 页面条件不变
          loading.value = true
          setTimeout(() => {
            loading.value = false
          }, 1000)
        } else {
          params.date = state.date
          params.cid_path = state.cidPath
          params.item_keyword_like = state.item_title
          params.ad_type =
            state.adType === '' ? '' : state.adType + '-' + state.adType1
          queryData(1, true)
        }
      }
    }
    function getCategory(category, flag) {
      if (!flag) {
        state.conditionLoading = true
      } else {
        state.cidPath = category
        state.conditionLoading = false
      }
    }
    const tableTitle = computed(() => {
      const length = tableData.value.length || 0
      if (length > 0) {
        return $t('$shop_table_title', {
          value: totalNum.value,
          value1: (curPage.value - 1) * pageSize.value + 1,
          value2:
            curPage.value * pageSize.value > totalNum.value
              ? totalNum.value
              : curPage.value * pageSize.value
        })
      } else {
        return ''
      }
    })
    function goToPath(type, code, adType) {
      if (type === 'goBack') {
        params.cid_path = code
        state.showCategory = false
        state.cidPath = code
        nextTick(() => {
          state.showCategory = true
        })
        queryData(1, true)
      } else if (
        type === 'itemAds' ||
        type === 'adsAnalysis' ||
        type === 'itemAdd'
      ) {
        setShopSession(code.unique_item_code, code.item_title)
        router.push({
          name: type,
          query: filterParams({
            Cpage: state.market,
            unique_item_code: encodeURIComponent(code.unique_item_code),
            platform_shop_code: encodeURIComponent(state.platform_shop_code),
            ad_type: type === 'itemAds' ? adType : '',
            date: state.date,
            type: type === 'itemAdd' ? adType : '',
            from: type
          })
        })
      }
    }
    function headerMethod({ row, column, rowIndex, columnIndex }) {
      nextTick(() => {
        const x =
          document.getElementsByClassName('el-table__header')[0].rows[0].cells
        x[0].colSpan = 2
        x[1].style.display = 'none'
        x[5].colSpan = 3
        x[6].style.display = 'none'
        x[7].style.display = 'none'
      })
    }
    return {
      ...toRefs(state),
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
