<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form class="shop-form" label-position="left" label-width="70px">
      <el-form-item :label="$t('$logDate')">
        <NDatePicker v-model="dateStart" :clearable="false"></NDatePicker>
        <span class="b-margin10">〜</span>
        <NDatePicker v-model="dateEnd" :clearable="false"></NDatePicker>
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
      @download="getData('download', $event)"
      @resize="resize"
      class="n-margin-bottom20"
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
          <NTable border :tableName="tableName" :tableData="tableData"></NTable>
        </div>
        <div class="margin-collapse"></div>
      </template>
    </ChartFrame>
  </ResultFrame>
</template>
<script>
import { reactive, toRefs } from 'vue'
import { useRouter } from 'vue-router'

import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'

import { getAnalysisItemDetail } from 'src/api/shop/shop.js'
import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import { getHtml, filterParams } from 'src/util/diff'
import { NDownLoad } from 'src/util/download'

import ChartFrame from 'src/components/ChartFrame'
import ConditionFrame from 'src/components/ConditionFrame'
import NTable from 'src/components/NTable'
import ResultFrame from 'src/components/ResultFrame'
import Tooltip from 'src/components/Tooltip.vue'
import NDatePicker from 'src/components/form/NDatePicker.vue'

import AdIconVue from '../component/adIcon/AdIcon.vue'
import HtmlText from '../component/htmlText.vue'
import { getCompareShop } from '../list/compare/compare'
export default {
  //   路由接收参数 platform_shop_code,  date_start, date_end,unique_item_code
  components: { ConditionFrame, ResultFrame, ChartFrame, NTable, NDatePicker },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tableName: [],
      tableData: [],
      loading: true,
      date: route.currentRoute.value.query?.date || '',
      dateStart: route.currentRoute.value.query?.date_start
        ? route.currentRoute.value.query?.date_start
        : '',
      dateEnd: route.currentRoute.value.query?.date_end
        ? route.currentRoute.value.query?.date_end
        : '',
      platform_shop_code: route.currentRoute.value.query.platform_shop_code
        ? decodeURIComponent(route.currentRoute.value.query.platform_shop_code)
        : '',
      unique_item_code: route.currentRoute.value.query.unique_item_code
        ? decodeURIComponent(route.currentRoute.value.query.unique_item_code)
        : ''
    })
    function getDisabledDate(time) {
      const date = new Date(time)
      const year = date.getFullYear()
      const month = date.getMonth() //
      const day2 = new Date(year, month + 1, 0)
      const a = dayjs(`${year}-${month}-01`).format('YYYY-MM-DD')
      const b = dayjs(
        `${day2.getFullYear()}-${day2.getMonth() + 1}-${day2.getDate()}`
      ).format('YYYY-MM-DD')
      return [a, b]
    }
    if (!state.dateStart && state.date) {
      state.dateStart = getDisabledDate(state.date)[0]
      state.dateEnd = getDisabledDate(state.date)[1]
      if (
        new Date(state.dateEnd) >
        new Date(getCompareShop('shop-dateRange').dayRange.end)
      ) {
        state.dateEnd = getCompareShop('shop-dateRange').dayRange.end
      }
    } else {
      if (
        !state.dateStart ||
        new Date(state.dateStart).getTime() <
          new Date(getCompareShop('shop-dateRange').dayRange.start).getTime() ||
        new Date(state.dateStart).getTime() >
          new Date(getCompareShop('shop-dateRange').dayRange.end).getTime()
      ) {
        state.dateStart = dayjs(
          new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)
        ).format('YYYY-MM-DD')
        if (
          new Date(state.dateStart).getTime() >
          new Date(state.dateEnd).getTime()
        ) {
          state.dateEnd = state.dateStart
        }
      }
      if (
        !state.dateEnd ||
        new Date(state.dateEnd).getTime() >
          new Date(getCompareShop('shop-dateRange').dayRange.end).getTime() ||
        new Date(state.dateEnd).getTime() <
          new Date(getCompareShop('shop-dateRange').dayRange.start).getTime()
      ) {
        const now = new Date()
        state.dateEnd = dayjs(now.getTime() - 3600 * 24 * 2 * 1000).format(
          'YYYY-MM-DD'
        )
        if (
          new Date(state.dateStart).getTime() >
          new Date(state.dateEnd).getTime()
        ) {
          state.dateEnd = state.dateStart
        }
      }
    }

    const params = reactive({
      date_start: state.dateStart,
      date_end: state.dateEnd,
      market: state.market,
      unique_item_codes: state.unique_item_code ? [state.unique_item_code] : []
    })
    function formatter(data) {
      state.tableData = []
      data.forEach((item) => {
        item.date = dayjs(item.date).format('YYYY-MM-DD')
        item.category_rank.forEach((items, index) => {
          item['rank' + index] = items.rank * 1 > 0 ? items.rank : '--'
        })
        state.tableData.push(item)
      })
    }
    function getData(type, info) {
      if (type === 'download') {
        NDownLoad(
          { ...params, dl_type: info },
          '/marketing/get-analysis-item-detail',
          info
        )
      } else {
        if (
          params.date_start === state.dateStart &&
          params.date_end === state.dateEnd
        ) {
          // 页面条件不变
          state.loading = true
          setTimeout(() => {
            state.loading = false
          }, 1000)
        } else {
          params.date_start = state.dateStart
          params.date_end = state.dateEnd
          getTableData()
        }
      }
    }
    function getTableData() {
      state.loading = true
      getAnalysisItemDetail(params)
        .then((res) => {
          if (res.data.code === 20000) {
            formatterTableName(res.data.data)
            formatter(res.data.data)
          } else {
            ElMessage.error(res.data.message)
          }
          state.loading = false
        })
        .catch(() => {})
    }
    function formatterTableName(data) {
      state.tableName = [
        {
          label: $t('$logDate'),
          width: 120,
          prop: 'date',
          fitCloumn: true
        }
      ]
      if (data[0].category_rank.length > 0) {
        data[0].category_rank.forEach((item, index) => {
          const obj = {
            label: item.rank_name,
            width: 100,
            prop: 'rank' + index,
            fitCloumn: true,
            headerRender(h, scope) {
              return h(
                <span>
                  <span>{item.rank_name}</span>
                  <Tooltip
                    msg={
                      index === 0
                        ? $t('$shop_1v0_rank_tooltip')
                        : $t('$shop_tableName22', {
                            value: [
                              '一',
                              '二',
                              '三',
                              '四',
                              '五',
                              '六',
                              '七',
                              '八',
                              '九'
                            ][index - 1]
                          })
                    }
                  ></Tooltip>
                </span>
              )
            }
          }
          state.tableName.push(obj)
        })
      }
      state.tableName.push(
        {
          prop: 'shop_count',
          width: 180,
          label: $t('$shop_item_ads'),
          fitColumn: true,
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
                            item.main_type + '-' + item.ads_type,
                            scope.date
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
          label: $t('$addChangeName'),
          width: 'auto',
          minWidth: 300,
          prop: 'ads_title',
          fitCloumn: true,
          render(h, scope) {
            return h(
              <div>
                <HtmlText
                  text={getHtml(scope.pre_title, scope.after_title, 'pre')}
                ></HtmlText>
                <p class="noPadding">{scope.pre_title ? '=>' : ''}</p>
                <HtmlText
                  text={getHtml(scope.pre_title, scope.after_title, 'new')}
                ></HtmlText>
              </div>
            )
          }
        },
        {
          label: $t('$shop_tableName5'),
          width: 120,
          prop: 'ads_url',
          fitCloumn: true,
          render(h, scope) {
            return (
              <span>
                <span>{scope.pre_price ? scope.pre_price : ''}</span>
                <span>{scope.pre_price ? '=>' : ''}</span>
                <span>{scope.after_price ? scope.after_price : ''}</span>
              </span>
            )
          }
        },
        {
          width: 120,
          prop: 'ads_content',
          fitCloumn: true,
          headerRender(h, scope) {
            return h(
              <span>
                <span>{$t('$shop_tableName6')}</span>
                <Tooltip msg={$t('$shop_point_tooltip')}></Tooltip>
              </span>
            )
          },
          render(h, scope) {
            return (
              <span>
                <span class={scope.point_flag === 1 ? 'isSuperdeal' : ''}>
                  {scope.pre_point ? scope.pre_point : ''}
                </span>
                <span>{scope.pre_point ? '=>' : ''}</span>
                <span class={scope.point_flag === 2 ? 'isSuperdeal' : ''}>
                  {scope.after_point ? scope.after_point : ''}
                </span>
              </span>
            )
          }
        }
      )
    }
    getTableData()
    function goToPath(adType, date) {
      router.push({
        name: 'itemAds',
        query: filterParams({
          Cpage: state.market,
          unique_item_code: encodeURIComponent(state.unique_item_code),
          platform_shop_code: encodeURIComponent(state.platform_shop_code),
          ad_type: adType || '',
          date,
          form: route.currentRoute.value.query?.date
        })
      })
    }
    return {
      ...toRefs(state),
      getData
    }
  }
}
</script>
