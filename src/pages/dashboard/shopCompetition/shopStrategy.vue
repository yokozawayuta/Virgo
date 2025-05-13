<template>
  <BannerLayout>
    <div class="shop-breadCrumb1">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0">></span>
        <span :class="item.type">
          {{ item.title }}
        </span>
      </template>
    </div>
  </BannerLayout>

  <div class="main-box">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form
        label-width="120px"
        label-position="left"
        class="shop-form"
        id="shopId"
      >
        <el-form-item :label="$t('$logDate')">
          <NDatePicker
            :disabled-date="disabledDate"
            v-model="date"
          ></NDatePicker>
        </el-form-item>
        <el-form-item>
          <template #label>
            {{ $t('$shop_list_30') }}
            <Tooltip :msg="$t('$dashboard_grow_title15')"></Tooltip>
          </template>
          <el-checkbox
            v-model="checkAll"
            @change="handleCheckAllChange"
            class="b-margin-right20"
          >
            ALL
          </el-checkbox>
          <el-checkbox-group v-model="shops" @change="changeShops">
            <el-checkbox
              v-for="item in shopList"
              :key="item.platform_shop_code"
              :label="item.platform_shop_code"
              :class="item.marketing_noticed * 1 < 1 ? 'main-red' : ''"
            >
              {{ item.shop_title }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item prop="Col.prop" :label="$t('$shop_ads_type')">
          <NSelect
            v-model="ad_type"
            :dataList="adsList"
            class="select-Width1"
          ></NSelect>
        </el-form-item>
        <div class="b-flex">
          <NButton colorType="blue" @click="getData('search')">
            {{ $t('$shop_compareShop_15') }}
          </NButton>
        </div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <ChartFrame
        :chartId="chartId"
        @resize="resize"
        class="n-margin-bottom20"
        @download="getData('download', $event)"
        :collapse="true"
      >
        <template #title>
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ $t('$dashboard_grow_title18') }}
        </template>
        <template #content>
          <div class="table-content" v-loading2="loading">
            <NTable border :tableName="tableName" :tableData="tableData">
              <template #empty>
                {{ $t('$scale_table9') }}
              </template>
            </NTable>
          </div>
          <div class=".shop-pagination-content">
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
      <ChartFrame
        :chartId="chartId"
        @resize="resize"
        class="n-margin-bottom20"
        @download="getData('download1', $event)"
        :collapse="true"
      >
        <template #title>
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ $t('$dashboard_grow_title19') }}
        </template>
        <template #content>
          <div class="table-content" v-loading2="loading">
            <NTable
              border
              :tableName="tableName1"
              :tableData="tableData1"
              :headerMethod="headerMethod"
            >
              <template #empty>
                {{ $t('$scale_table9') }}
              </template>
            </NTable>
          </div>
          <div class=".shop-pagination-content">
            <el-pagination
              background
              layout="prev, pager, next"
              :total="totalNum1"
              v-model:current-page="curPage1"
              :pageSize="pageSize1"
              class="b-justify-end q-mt-md"
            />
          </div>
          <div class="margin-collapse"></div>
        </template>
      </ChartFrame>
    </ResultFrame>
  </div>
</template>
<script>
import { computed, reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import { getReportConfig, getShopStrategyData } from '@/api/dashboard'
import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import ConditionFrame from '@/components/ConditionFrame'
import NButton from '@/components/NButton'
import NTable from '@/components/NTable.vue'
import ResultFrame from '@/components/ResultFrame'
import Tooltip from '@/components/Tooltip.vue'
import NDatePicker from '@/components/form/NDatePicker.vue'
import NSelect from '@/components/form/NSelect.vue'
import BannerLayout from '@/layouts/BannerLayout.vue'
import HtmlText from '@/pages/shop/component/htmlText.vue'
import { NDownLoad, getSmallImg, useMixPagination, getHtml } from '@/util/'

export default {
  components: {
    ConditionFrame,
    NButton,
    NSelect,
    ResultFrame,
    NTable,
    Tooltip,
    NDatePicker,
    ChartFrame,
    BannerLayout
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      report_id: route.query.report_id,
      date: route.query.date,
      breadCrumb: [],
      shops: [decodeURIComponent(route.query.platform_shop_codes)],
      shopList: [],
      dateRange: [],
      checkAll: false,
      ad_type: 'web',
      adsList: [
        { label: $t('$webAd'), value: 'web' },
        { label: $t('$rppAd'), value: 'search' },
        { label: $t('$mailMagazine'), value: 'mail' },
        { label: $t('$priceChange'), value: 'price' },
        { label: $t('$pointMultiplier'), value: 'point' },
        { label: $t('$rename'), value: 'title' }
      ],
      tableName: [],
      tableName1: []
    })
    state.tableName = [
      {
        label: $t('$shopName'),
        prop: 'shop_title',
        width: '120'
      },
      {
        label: $t('$dashboard_grow_title16'),
        prop: 'ad_type',
        width: '120'
      },
      {
        label: $t('$detail'),
        prop: 'ad_type',
        minWidth: '200',
        render(h, scope) {
          return <div v-html={scope.ad_detail}></div>
        }
      },
      {
        label: $t('$stat_day'),
        width: '120',
        render(h, scope) {
          return <span>{params.date}</span>
        }
      }
    ]
    state.tableName1 = [
      {
        label: $t('$shopName'),
        prop: 'shop_title',
        width: '120'
      },
      {
        label: $t('$dashboard_grow_title16'),
        prop: 'ad_type',
        width: '120'
      },
      {
        label: $t('$detail'),
        prop: 'ad_detail',
        minWidth: '300',
        align: 'left',
        render(h, scope) {
          if (params.ad_type === 'title') {
            return h(
              <div>
                <strong>
                  新：
                  <HtmlText
                    text={getHtml(scope.pre_title, scope.after_title, 'new')}
                  ></HtmlText>
                </strong>
                <p>
                  旧：
                  <HtmlText
                    text={getHtml(scope.pre_title, scope.after_title, 'pre')}
                  ></HtmlText>
                </p>
              </div>
            )
          } else {
            return (
              <div>
                <div v-html={scope.ad_detail}></div>
              </div>
            )
          }
        }
      },
      {
        label: $t('$itemName'),
        width: 85,
        render(h, scope) {
          return <img src={scope.item_image} width="70" height="70" />
        }
      },
      {
        label: $t('$itemName'),
        width: 'auto',
        minWidth: 250,
        render(h, scope) {
          return (
            <div class="table-title">
              <a target="_blank" href={scope.item_url}>
                {scope.item_title}
              </a>
            </div>
          )
        }
      },
      {
        label: $t('$stat_day'),
        width: '120',
        render(h, scope) {
          return <span>{params.date}</span>
        }
      }
    ]
    const params = reactive({
      report_id: state.report_id,
      date: state.date,
      platform_shop_codes: state.shops,
      require: 'shop',
      ad_type: state.ad_type
    })
    const params1 = reactive({
      report_id: state.report_id,
      date: state.date,
      platform_shop_codes: state.shops,
      require: 'item',
      ad_type: state.ad_type
    })
    const disabledDate = (time) => {
      if (
        time.getTime() > new Date(state.dateRange[1]).getTime() ||
        time.getTime() <
          new Date(state.dateRange[0]).getTime() - 3600 * 24 * 1000
      ) {
        return true
      }
      return false
    }
    async function init() {
      const param = {
        report_id: state.report_id,
        report_type: 3
      }
      const res = await getReportConfig(param)
      state.shopList = res.data.data.shops
      state.dateRange = [res.data.data.date_start, res.data.data.date_end]
      getData()
    }
    const {
      loading,
      queryData,
      curPage,
      pageSize,
      totalNum,
      result: tableData,
      resData
    } = useMixPagination({
      step: 10,
      apiFunc: getShopStrategyData,
      params,
      resultFunc: formatter,
      cancelMountedQuery: true
    })
    state.breadCrumb = computed(() => {
      const arr = [{ title: $t('$dashboard_report_3') }]
      if (state.date) {
        arr.push({ title: route.query.date })
      }
      if (resData.value?.rakuten_event?.length > 0) {
        arr.push({
          title: resData.value?.rakuten_event?.join(','),
          type: 'red'
        })
      }
      arr.push({ title: $t('$dashboard_grow_title14') })
      return arr
    })
    const {
      loading1,
      queryData: queryData1,
      curPage: curPage1,
      pageSize: pageSize1,
      totalNum: totalNum1,
      result: tableData1
    } = useMixPagination({
      step: 10,
      apiFunc: getShopStrategyData,
      params: params1,
      resultFunc: formatter1,
      cancelMountedQuery: true
    })
    function formatter1(data) {
      data.forEach((item, index) => {
        item.item_image = getSmallImg(route.query.Cpage, item.item_image)
        state.adsList.forEach((items) => {
          if (items.value === item.ad_type) {
            item.ad_type = items.label
          }
        })
        item.ad_detail = '<span>' + item.ad_detail + '</span>'
      })
      return data
    }
    function formatter(data) {
      data.forEach((item, index) => {
        state.adsList.forEach((items) => {
          if (items.value === item.ad_type) {
            item.ad_type = items.label
          }
        })
        item.ad_detail = '<span>' + item.ad_detail + '</span>'
      })
      return data
    }
    function getData(type, dltype) {
      if (type === 'search') {
        params1.date = params.date = state.date
        params1.platform_shop_codes = params.platform_shop_codes = state.shops
        params1.ad_type = params.ad_type = state.ad_type
        params1.dl_type = params.dl_type = ''
        queryData(1, true)
        queryData1(1, true)
      } else if (type === 'download') {
        params.dl_type = dltype
        NDownLoad(
          { ...params, require: 'shop' },
          '/dashboard/get-shop-strategy-data',
          dltype
        )
      } else if (type === 'download1') {
        params.dl_type = dltype
        NDownLoad(
          { ...params, require: 'item' },
          '/dashboard/get-shop-strategy-data',
          dltype
        )
      } else {
        queryData(1, true)
        queryData1(1, true)
      }
    }
    init()
    function handleCheckAllChange(val) {
      if (val) {
        state.shopList.forEach((item) => {
          state.shops.push(item.platform_shop_code)
        })
      } else {
        state.shops = []
      }
    }
    function changeShops() {
      if (state.shops.length === state.shopList.length) {
        state.checkAll = true
      } else {
        state.checkAll = false
      }
    }
    function headerMethod({ row, column, rowIndex, columnIndex }) {
      if (row[0].level === 1) {
        row[3].colSpan = 0
        row[4].colSpan = 2
        if (columnIndex === 3) {
          return { display: 'none', width: '70px' }
        }
      }
    }
    return {
      ...toRefs(state),
      disabledDate,
      handleCheckAllChange,
      changeShops,
      loading,
      tableData,
      tableData1,
      loading1,
      curPage,
      curPage1,
      totalNum,
      totalNum1,
      pageSize,
      pageSize1,
      headerMethod,
      getData,
      resData
    }
  }
}
</script>
<style scoped lang="scss">
.red {
  color: rgb(255 0 0);
}

.main-box {
  background: #fff;
  border: 1px solid transparent;
  margin-bottom: 40px;
  padding: 0 20px 20px;
}
</style>
