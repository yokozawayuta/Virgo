<template>
  <BannerLayout>
    <div class="shop-breadCrumb">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0">></span>
        <span
          :class="item.path ? 'shop-hover-underline' : ''"
          @click="item.path ? goToPath(item.path) : ''"
        >
          {{ item.title }}
        </span>
      </template>
    </div>
  </BannerLayout>

  <ConditionFrame icon="fas fa-sliders-h">
    <div>
      <el-row>
        <el-col :span="8">
          <el-form class="shop-form" label-position="left">
            <el-form-item :label="$t('$logDate')">
              <NDatePicker v-model="dateStart"></NDatePicker>
              &nbsp;〜&nbsp;
              <NDatePicker v-model="dateEnd"></NDatePicker>
            </el-form-item>
            <el-form-item :label="$t('$shop_detail_34')">
              <NRadio v-model="type" :dataList="typeList"></NRadio>
            </el-form-item>
            <span @click="getData('search', '')" class="shop-search">
              {{ $t('$search') }}
            </span>
          </el-form>
        </el-col>
        <el-col :span="15">
          <div class="condition-right">
            <div class="asin-info">
              <el-row>
                <span class="item-title">
                  {{ $t('$itemName') }}:
                  <a :href="resData?.info?.item_url" target="_blank">
                    {{ resData?.info?.item_title }}
                  </a>
                </span>
              </el-row>
              <el-row>
                <el-col :span="12">
                  <span>{{ $t('$asin') }}:</span>
                  <span>{{ resData?.info?.asin }}</span>
                </el-col>
                <el-col :span="12">
                  <span>{{ $t('$shop_tableName28') }}:</span>
                  <span>{{ resData?.info?.rank_asin }}</span>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="12">
                  <span>{{ $t('$price2') }}:</span>
                  <span>{{ resData?.info?.price }}</span>
                </el-col>
                <el-col :span="12">
                  <span>{{ $t('$updateTime') }}:</span>
                  <span>{{ resData?.info?.updated_at }}</span>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="12">
                  <span>{{ $t('$reviewNum2') }}:</span>
                  <span>{{ resData?.info?.review_num }}</span>
                </el-col>
                <el-col :span="12">
                  <span>{{ $t('$evaluation') }}:</span>
                  <span>{{ resData?.info?.review_rate }}</span>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="12">
                  <span>{{ $t('$visitors') }}:</span>
                  <span>{{ resData?.info?.shop_count }}</span>
                </el-col>
                <el-col :span="12">
                  <span>{{ $t('$fba') + $t('$visitors') }}:</span>
                  <span>{{ resData?.info?.shop_fba_count }}</span>
                </el-col>
              </el-row>
            </div>
            <img
              :src="resData?.info?.item_image"
              width="110px"
              height="110px"
            />
          </div>
        </el-col>
      </el-row>
    </div>
  </ConditionFrame>
  <div class="margin-collapse"></div>
  <ResultFrame v-loading2="loading">
    <ChartFrame :chartId="chartId" @resize="resize" class="n-margin-bottom20">
      <template #btns>
        <spna></spna>
      </template>
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ $t('$shop_list_42') }}
      </template>
      <template #content>
        <div class="table-content" v-loading2="loading">
          <NTable
            border
            :tableName="tableName"
            :tableData="tableData"
            height="600px"
            v-show="searchType === 'table'"
          ></NTable>
          <div
            id="line1"
            style="height: 400px; width: 100%"
            v-show="searchType === 'chart'"
          ></div>
          <div
            id="line2"
            style="height: 400px; width: 100%"
            v-show="searchType === 'chart'"
          ></div>
        </div>
        <div></div>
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
  </ResultFrame>
</template>
<script>
import { nextTick, reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import dayjs from 'dayjs'
import * as echarts from 'echarts'

import { getLocal } from '../list/compare/compare'

import { getItemInfo } from '@/api/item'
import { getShopDetail } from '@/api/shop'
import { getAmazonItemTrend } from '@/api/shop/shop'
import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import ConditionFrame from '@/components/ConditionFrame'
import NTable from '@/components/NTable'
import ResultFrame from '@/components/ResultFrame'
import NDatePicker from '@/components/form/NDatePicker.vue'
import NRadio from '@/components/form/NRadio.vue'
import BannerLayout from '@/layouts/BannerLayout.vue'
import router from '@/router/index.js'
import { colorArr } from '@/util/chart'
import { filterParams, getShopSession } from '@/util/diff'
import { lineOption } from '@/util/echartsOption'
import { numFormat } from '@/util/numFormat'

export default {
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NTable,
    NDatePicker,
    NRadio,
    BannerLayout
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      platformShopCode: route.query.platform_shop_code
        ? decodeURIComponent(route.query.platform_shop_code)
        : '',
      uniqueItemCode: route.query.unique_item_code
        ? decodeURIComponent(route.query.unique_item_code)
        : '',
      dateStart: route.query?.date_start || '',
      dateEnd: route.query?.date_end || '',
      type: route.query?.type || 'chart',
      tableName: [],
      tableData: [],
      resData: {},
      loading: true,
      breadCrumb: [],
      lineCompareOption1: null,
      lineCompareOption2: null,
      typeList: [
        { value: 'chart', label: $t('$shop_detail_35') },
        { value: 'table', label: $t('$trend_table6') }
      ]
    })
    const now = new Date()
    if (!state.dateStart) {
      state.dateStart = dayjs(
        new Date(now.getFullYear(), now.getMonth() - 1, 1)
      ).format('YYYY-MM-DD')
      if (
        new Date(state.dateStart).getTime() <
          new Date(
            getLocal(state.market + 'shop-dateRange').dayRange.start
          ).getTime() ||
        new Date(state.dateStart).getTime() >
          new Date(
            getLocal(state.market + 'shop-dateRange').dayRange.end
          ).getTime()
      ) {
        state.dateStart = dayjs(
          new Date(
            getLocal(
              state.market + 'shop-dateRange'
            ).dayRange.end.getFullYear(),
            getLocal(state.market + 'shop-dateRange').dayRange.end.getMonth() -
              1,
            1
          )
        ).format('YYYY-MM-DD')
      }
    }
    if (!state.dateEnd) {
      state.dateEnd = dayjs(now.getTime() - 3600 * 24 * 5 * 1000).format(
        'YYYY-MM-DD'
      )
      if (
        !state.dateEnd ||
        new Date(state.dateEnd).getTime() >
          new Date(
            getLocal(state.market + 'shop-dateRange').dayRange.end
          ).getTime() ||
        new Date(state.dateEnd).getTime() <
          new Date(
            getLocal(state.market + 'shop-dateRange').dayRange.start
          ).getTime()
      ) {
        state.dateEnd = dayjs(
          getLocal(state.market + 'shop-dateRange').dayRange.end.getTime() -
            3600 * 24 * 5 * 1000
        ).format('YYYY-MM-DD')
      }
    }
    if (state.market !== 'amazon') {
      router.push({ name: '404' })
    }
    state.breadCrumb.push(
      { title: 'Amazon' },
      { title: $t('$shopAnalysis') },
      { title: $t('$shop_all'), path: 'shopList' }
    )
    function getShopInfo() {
      const params = {
        market: state.market,
        platform_shop_code: state.platformShopCode
      }
      if (getShopSession(state.platformShopCode)) {
        state.breadCrumb.push(
          {
            title: getShopSession(state.platformShopCode),
            path: 'list'
          },
          { title: $t('$shop_tableName35'), path: 'itemList' }
        )
        getItemDetail()
      } else {
        getShopDetail(params).then((res) => {
          if (res.data.code === 20000) {
            state.breadCrumb.push(
              {
                title: res.data.data.shop_title,
                path: 'list'
              },
              { title: $t('$shop_tableName35'), path: 'itemList' }
            )
            getItemDetail()
          }
        })
      }
    }
    function getItemDetail() {
      const params = {
        market: state.market,
        unique_item_codes: [state.uniqueItemCode]
      }
      if (getShopSession(state.uniqueItemCode)) {
        state.breadCrumb.push(
          { title: getShopSession(state.uniqueItemCode) },
          { title: $t('$shop_tableName27') }
        )
      } else {
        getItemInfo(params).then((res) => {
          if (res.data.code === 20000) {
            state.breadCrumb.push(
              { title: res.data.data.list[0].item_title },
              { title: $t('$shop_tableName27') }
            )
          }
        })
      }
    }
    getShopInfo()
    const params = reactive({
      market: state.market,
      date_start: state.dateStart,
      searchType: state.type,
      date_end: state.dateEnd,
      platform_shop_code: state.platformShopCode,
      unique_item_code: state.uniqueItemCode
    })
    function getTableName(data) {
      state.tableName = [
        {
          label: $t('$logDate'),
          minWidth: 80,
          prop: 'date'
        },
        {
          label: $t('$price2'),
          minWidth: 80,
          prop: 'price'
        },
        {
          label: $t('$shop_tableName29'),
          minWidth: '240',
          children: [
            { label: $t('$shop_tableName30'), children: [] },
            { label: $t('$shop_tableName31'), children: [] }
          ]
        }
      ]
      if (data.category_rank?.length <= 0 || !data.category_rank) {
        state.tableName.splice(2, 1)
      } else {
        data.category_rank.forEach((item, index) => {
          if (index === 0) {
            state.tableName[2].children[0].children.push({
              label: item.cid_path_title,
              prop: 'category0',
              width: 'auto',
              minWidth: 80
            })
          } else {
            state.tableName[2].children[1].children.push({
              label: item.cid_path_title,
              prop: 'category' + index,
              minWidth: 80
            })
          }
        })
        if (data.category_rank?.length === 1) {
          state.tableName[2].children.splice(1, 1)
        }
      }
    }
    function getTableData() {
      state.loading = true
      getAmazonItemTrend(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.resData = res.data.data.list[0]
            state.resData.info.price = numFormat(state.resData.info.price)
            state.resData.info.review_num = numFormat(
              state.resData.info.review_num
            )
            state.resData.info.shop_count =
              state.resData?.info?.shop_count === null ||
              state.resData?.info?.shop_count === ''
                ? '--'
                : state.resData?.info?.shop_count
            state.resData.info.shop_fba_count =
              state.resData?.info?.shop_fba_count === null ||
              state.resData?.info?.shop_fba_count === ''
                ? '--'
                : state.resData?.info?.shop_fba_count
            state.loading = false
            state.resData.info.item_image = state.resData.info.item_image
              ? state.resData.info.item_image.replace('_AC_US60_da.', '')
              : ''
            getTableName(res.data.data.list[0])
            formatter(res.data.data.list[0])
            const priceArr = [
              {
                title: state.resData.info.item_title,
                value: [],
                xData: []
              }
            ]
            res.data.data.list[0].price.forEach((item) => {
              priceArr[0].value.push(item.value)
              priceArr[0].xData.push(item.date)
            })
            state.lineCompareOption1 = lineOption(priceArr)
            state.lineCompareOption1.title = {
              text: $t('$price5'),
              x: 'center',
              y: 'top'
            }
            state.lineCompareOption1.legend.data = []
            state.lineCompareOption1.yAxis.name = $t('$price2')
            state.lineCompareOption1.tooltip.formatter = function (params) {
              const data = `<div>
                      <div>${params[0].name}</div>
                      <div><span class="red">${$t('$price4')}:</span>${
                params[0].value
              }</div>
                  </div>
                  `
              const html =
                '<div style="font-size:10px; font-weight: 700; color:#000">' +
                data +
                '</div>'
              return html
            }
            const categoryList = []
            if (res.data.data.list[0].category_rank.length === 0) {
              state.lineCompareOption2 = lineOption([])
              state.lineCompareOption2.tooltip.formatter = function (params) {
                let data = ''
                params.forEach((item, index) => {
                  data += `<div>
                        <div>
                          <span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:${
                            colorArr[index]
                          }"></span>
                          <span>${item.seriesName}:</span>
                          <span>${item.value > 100 ? '圈外' : item.value}</span>
                        </div>
                      </div>
                  `
                })
                const html =
                  '<div style="font-size:10px; font-weight: 700; color:#000">' +
                  data +
                  '</div>'
                return html
              }
              state.lineCompareOption2.tooltip.position = function (
                point,
                params,
                dom,
                rect,
                size
              ) {
                // 鼠标坐标和提示框位置的参考坐标系是：以外层div的左上角那一点为原点，x轴向右，y轴向下
                // 提示框位置
                let x = 0 // x坐标位置
                let y = 0 // y坐标位置

                // 当前鼠标位置
                const pointX = point[0]
                const pointY = point[1]

                // 外层div大小
                const viewWidth = size.viewSize[0]
                // 提示框大小
                const boxWidth = size.contentSize[0]
                const boxHeight = size.contentSize[1]

                // boxWidth > pointX 说明鼠标左边放不下提示框
                if (viewWidth - pointX > boxWidth) {
                  x = pointX + 20
                } else {
                  // 左边放的下
                  x = pointX - boxWidth - 10
                }

                // boxHeight > pointY 说明鼠标上边放不下提示框
                if (boxHeight > pointY) {
                  y = 5
                } else {
                  // 上边放得下
                  y = pointY - boxHeight
                }

                return [x, y]
              }
              state.lineCompareOption2.title = {
                text: $t('$shop_rank'),
                x: 'center',
                y: 'top'
              }
              state.lineCompareOption2.legend = {
                bottom: '10'
              }
              state.lineCompareOption2.xAxis.data = priceArr[0].xData
              state.lineCompareOption2.yAxis.inverse = true
              state.lineCompareOption2.yAxis.name = $t('$shop_rank')
            } else {
              res.data.data.list[0].category_rank.forEach((item, index) => {
                categoryList.push({
                  title: item.cid_path_title,
                  xData: [],
                  value: []
                })
                item.trend.forEach((items) => {
                  categoryList[index].value.push(
                    items.rank * 1 > 0 ? items.rank : 150
                  )
                  categoryList[index].xData.push(items.date)
                })
              })
              state.lineCompareOption2 = lineOption(categoryList)
              state.lineCompareOption2.tooltip.formatter = function (params) {
                let data = ''
                params.forEach((item, index) => {
                  data += `<div>
                        <div>
                          <span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:${
                            colorArr[index]
                          }"></span>
                          <span>${item.seriesName}:</span>
                          <span>${item.value > 100 ? '圈外' : item.value}</span>
                        </div>
                      </div>
                  `
                })
                const html =
                  '<div style="font-size:10px; font-weight: 700; color:#000">' +
                  data +
                  '</div>'
                return html
              }
              state.lineCompareOption2.tooltip.position = function (
                point,
                params,
                dom,
                rect,
                size
              ) {
                // 鼠标坐标和提示框位置的参考坐标系是：以外层div的左上角那一点为原点，x轴向右，y轴向下
                // 提示框位置
                let x = 0 // x坐标位置
                let y = 0 // y坐标位置

                // 当前鼠标位置
                const pointX = point[0]
                const pointY = point[1]

                // 外层div大小
                const viewWidth = size.viewSize[0]
                // 提示框大小
                const boxWidth = size.contentSize[0]
                const boxHeight = size.contentSize[1]

                // boxWidth > pointX 说明鼠标左边放不下提示框
                if (viewWidth - pointX > boxWidth) {
                  x = pointX + 20
                } else {
                  // 左边放的下
                  x = pointX - boxWidth - 10
                }

                // boxHeight > pointY 说明鼠标上边放不下提示框
                if (boxHeight > pointY) {
                  y = 5
                } else {
                  // 上边放得下
                  y = pointY - boxHeight
                }

                return [x, y]
              }
              state.lineCompareOption2.title = {
                text: $t('$shop_rank'),
                x: 'center',
                y: 'top'
              }
              state.lineCompareOption2.legend = {
                bottom: '10'
              }
              state.lineCompareOption2.yAxis.inverse = true
              state.lineCompareOption2.yAxis.name = $t('$shop_rank')
              state.lineCompareOption2.series[0].markLine = {
                silent: true,
                symbol: ['none', 'none'], // none为标线两端的样式为无，可更改
                lineStyle: {
                  normal: {
                    color: 'red', // 这儿设置安全基线颜色
                    type: 'dashed', // 虚线
                    width: 2
                  }
                },
                data: [
                  {
                    silent: false,
                    yAxis: 100
                  }
                ],
                label: {
                  normal: {
                    padding: [6, 3, 16, -20]
                  },
                  name: ''
                }
              }
            }
            nextTick(() => {
              const myChart1 = echarts.init(document.getElementById('line1'))
              const myChart2 = echarts.init(document.getElementById('line2'))
              myChart1.group = 'group1'
              myChart2.group = 'group1'
              echarts.connect('group1')
              state.lineCompareOption2.xAxis = {
                ...state.lineCompareOption2?.xAxis,
                axisLabel: {
                  fontSize: 11,
                  color: '#000',
                  fontStyle: 'normal',
                  fontWeight: 'normal',
                  fontFamily: 'Helvetica',
                  rotate: 45
                }
              }
              state.lineCompareOption2.yAxis = {
                ...state.lineCompareOption2.yAxis,
                axisLabel: {
                  formatter: function (value) {
                    const texts = []
                    if (value > 100) {
                      texts.push('')
                    } else {
                      texts.push(value)
                    }
                    return texts
                  }
                }
              }
              state.lineCompareOption1.xAxis = {
                ...state.lineCompareOption1.xAxis,
                axisLabel: {
                  fontSize: 11,
                  color: '#000',
                  fontStyle: 'normal',
                  fontWeight: 'normal',
                  fontFamily: 'Helvetica',
                  rotate: 45
                }
              }
              myChart2.setOption(state.lineCompareOption2)
              myChart1.setOption(state.lineCompareOption1)
            })
          }
        })
        .catch(() => {})
    }
    function formatter(obj) {
      state.tableData = []
      obj?.price.forEach((item) => {
        const object = {
          date: item.date,
          price: numFormat(item.value)
        }
        obj?.category_rank?.forEach((items, index) => {
          items.trend.forEach((params) => {
            if (params.date === item.date) {
              object['category' + index] = params.rank
            }
          })
        })
        state.tableData.push(object)
      })
    }
    getTableData()
    function getData(type, info) {
      if (
        params.date_start === state.dateStart &&
        params.date_end === state.dateEnd
      ) {
        params.searchType = state.type
        state.loading = true
        setTimeout(() => {
          state.loading = false
        }, 1000)
      } else {
        params.date_start = state.dateStart
        params.date_end = state.dateEnd
        params.searchType = state.type
        router.push({
          name: 'amazonDetail',
          query: filterParams({
            Cpage: state.market,
            platform_shop_code: state.platformShopCode
              ? encodeURIComponent(state.platformShopCode)
              : '',
            unique_item_code: state.uniqueItemCode
              ? encodeURIComponent(state.uniqueItemCode)
              : '',
            date_start: state.dateStart || '',
            date_end: state.dateEnd || '',
            type: params.searchType || ''
          })
        })
      }
    }
    function goToPath(path, code) {
      if (path === 'goBack') {
        router.push({
          name: 'trendDetail',
          query: filterParams({
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platformShopCode),
            cid_path: encodeURIComponent(code),
            date: params.date,
            type: params.date_type
          })
        })
      } else if (path === 'list') {
        router.push({
          name: 'shopList',
          query: filterParams({
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platformShopCode)
          })
        })
      } else if (path === 'shopList') {
        router.push({
          name: path,
          query: filterParams({
            Cpage: state.market
          })
        })
      } else {
        router.push({
          name: path,
          query: filterParams({
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platformShopCode)
          })
        })
      }
    }

    window.addEventListener('resize', function () {
      const myChart1 = echarts.init(document.getElementById('line1'))
      const myChart2 = echarts.init(document.getElementById('line2'))
      myChart1.resize()
      myChart2.resize()
    })
    return {
      ...toRefs(state),
      ...toRefs(params),
      getData,
      goToPath
    }
  }
}
</script>
<style scoped lang="scss">
.condition-right {
  align-items: flex-start;
  display: flex;
  flex-flow: row nowrap;
  justify-content: flex-start;

  img {
    height: 160px;
    width: 160px;
  }

  .asin-info {
    flex: 1;
    width: 0;

    .el-col {
      height: 30px;
      line-height: 30px;
    }
  }

  .item-title {
    -webkit-box-orient: vertical;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
    text-overflow: -o-ellipsis-lastline;
    text-overflow: ellipsis;
  }
}

.table-content {
  margin-bottom: 20px;
  margin-top: 10px;
}
</style>
