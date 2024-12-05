<template>
  <Breadcrumb
    :breadcrumb="breadcrumb"
  />
  <Calculation
    :market="market"
    :syncLocal="true"
    @change="windowReload"
    classType="save-to-local-type"
  />
  <div class="b-flex">
    <a
      class="stat-tab"
      :class="{
        link: currentTab !== 'sales',
        'stat-tab-active': currentTab === 'sales'
      }"
      @click.prevent="linkTo('sales', $event)"
      :href="keywordRegisterUrl"
    >
    <span>
        <q-icon name="fas fa-folder"></q-icon>
        {{ $t('$sales') }}
    </span>
    </a>
    <a
      class="stat-tab"
      :class="{
          link: currentTab !== 'keyword-register',
          'stat-tab-active': currentTab === 'keyword-register'
      }"
      @click.prevent="linkTo('keyword-register', $event)"
      :href="salesUrl"
    >
    <span>
      <!--// FIXME: 検索の実装-->
      <q-icon name="fas fa-search"></q-icon>
      {{ $t('$registerKeyword') }}
    </span>
    </a>
  </div>
  <div class="main-box item">
    <div class="condition-frame">
      <ConditionFrame>
        <div class='sales-select-container'>
          <el-form
            label-position="left"
          >
            <el-row>
              <el-col :span="12">
                <el-form-item
                    class="add"
                    :label="$t('$salesDataPeriod')"
                  >
                  <el-radio-group
                    v-model="selectedValue"
                    @change="updateGraph"
                  >
                    <el-radio
                      v-for="(option) in keywordOptions"
                      :key="option.value"
                      :label="option.value"
                    >
                      {{ option.text }}
                    </el-radio>
                  </el-radio-group>
                </el-form-item>
                <el-form-item
                    class="add"
                    :label="$t('$registerKeyword')"
                  >
                  <el-select
                    class="keyword-select"
                    v-model="keyword"
                    :placeholder= "$t('$keywordPlaceholder')"
                    @change="updateGraph"
                  >
                    <el-option
                      v-for="(item, index) in itemInfo.keywords"
                      :key="index"
                      :label="item"
                      :value="item"
                    >
                      {{ item }}
                    </el-option>
                  </el-select>
                </el-form-item>
                <NButton
                  id="rakuten_yahoo"
                  type="default"
                  class="row"
                  colorType="green"
                  @click.stop="search"
                >
                  <q-icon name="fas fa-search" class="q-mr-xs"></q-icon>
                  {{$t('$search')}}
                </NButton>
              </el-col>
              <el-col :span="12" style="align-items: center; display: flex;">
                <div class="container" v-loading="loading">
                    <img v-if="itemInfo.item_image" class="img" :src="itemInfo.item_image" alt="Item Image"/>
                    <div v-else class="img" style="background-color: #fff;" alt="sample"></div>
                    <div v-if="itemInfo.item_image" class="item-detail">
                      <div class="item-title">
                        {{$t('$itemName')}}：{{ trimmedTitle }}
                      </div>
                    </div>
                    <div v-else class="item-detail">
                      <div class="item-title">Loading...</div>
                    </div>
                </div>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </ConditionFrame>
    </div>
    <div class="result-frame">
      <ResultFrame>
        <el-row class="q-mb-sm q-mt-sm">
          <el-col :span="9">
            <div class="sales-wrapper">
              <div class="title" data-v-5596dd60="">
                <i class="q-icon fas fa-tachometer-alt"></i>
                <span data-v-5596dd60="">{{ $t('$result') }}</span>
              </div>
              <div class="item-detail">
                <div class="sales-container">
                  <div class="sales-count sales-count--1day">
                    {{$t('$salesInTheLastFewDays',{num : 7})}}
                    <p class="sales-num">
                      {{ formatNumber(itemInfo.last_7_num) }}
                    </p>
                  </div>
                  <div class="sales-count sales-count--7days">
                    {{$t('$salesInTheLastFewDays',{num : 14})}}
                    <p class="sales-num">
                      {{ formatNumber(itemInfo.last_14_num) }}
                    </p>
                  </div>
                  <div class="sales-count sales-count--7days">
                    {{$t('$salesInTheLastFewDays',{num : 30})}}
                    <p class="sales-num">
                      {{ formatNumber(itemInfo.last_30_num) }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </el-col>
          <el-col :span="3"></el-col>
          <el-col :span="12"></el-col>
        </el-row>
        <ChartFrame
          :chartId="chartId"
          @resize="resize"
          @download="emitDownload"
          :collapse="false"
        >
          <template #title>
            <font-awesome-icon
              :icon="['fas', 'th-list']"
              class="b-mr-10"
            />
            {{ $t('$trendsInSalesAndRanking') }}
          </template>
          <template #btns>
            &nbsp;
          </template>
          <template #content>
            <div ref="chart" class="q-pb-lg" style="height: 400px; width: 100%;"></div>
          </template>
        </ChartFrame>
      </ResultFrame>
    </div>
  </div>
</template>
<script>

import { defineComponent, reactive, toRefs, ref, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import * as echarts from 'echarts'

import {
  getSeoItemDetail,
  getSeoTrend
} from 'src/api/seo'
import { $t } from 'src/boot/i18n'
import { breadcrumbUtils } from 'src/util'

import { ConditionFrame, ResultFrame, ChartFrame, Breadcrumb, NButton } from 'src/components/'
import Calculation from 'src/components/Calculation'

export default defineComponent({
  name: 'Sales',
  components: {
    Breadcrumb,
    Calculation,
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NButton,
  },
  setup(props, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const chart = ref(null)

    const DataType = {
      DailyPrice: 1,
      DailyPoint: 2,
      DailySeoRank: 3,
      DailySales: 4
    }
    Object.freeze(DataType)

    const market = route.query?.Cpage || 'rakuten'
    const path = route.path.split('/').filter(segment => segment)
    const kit = breadcrumbUtils()

    const state = reactive({
      loading: true,
      market,
      itemInfo: {},
      trendData: [],
      currentTab: route.name || 'search',
      keywordRegisterUrl: `${process.env.BASEURL}/v/seo/keyword-register`,
      salesUrl: `${process.env.BASEURL}/v/seo/sales`,
      keyword: '',
      selectedValue: 30,
      keywordOptions: [
        { value: 30, text: $t('$lastXXDays',{num : 30}) },
        { value: 60, text: $t('$lastXXDays',{num : 60}) },
        { value: 90, text: $t('$lastXXDays',{num : 90}) }
      ],
      breadcrumb: [
        // ...kit.getBreadcrumb(market, path, route.query),
        {
          label: kit.getLv1(market, path),
          link: {
            name: 'mall',
            path: '/',
            query: {
              Cpage: market
            },
          }
        },
        {
          label: kit.getLv2(market, path[0]),
          link: {
            name: 'analysis',
            path: `/${path[0]}/`,
            query: {
              Cpage: market
            },
          }
        },
        {
          label: $t('$trackingList'),
          link: {
            name: 'tracked-items',
            path: `/seo/tracked-items`,
            query: {
              Cpage: market
            },
          }
        },
        {
          label: $t('$sales'),
          link: {
            name: 'current'
          }
        }
      ]
    })

    const trimmedTitle = computed(()=>{
      return trim(state.itemInfo.item_title, 160)
    })

    const getUniqueItemCodeFromUrl = () => {
      const decodedPath = decodeURIComponent(window.location.href)

      // 正規表現を使って unique_item_code の値を取得
      const match = decodedPath.match(/unique_item_code=([^&]+)/)
      return match ? match[1] : null
    }

    const linkTo = (name, $event) => {
      const uniqueItemCode = getUniqueItemCodeFromUrl()
      if (!uniqueItemCode) {
        return
      }

      const baseUrl = name === 'keyword-register'
        ? state.trackedItemsUrl
        : state.salesUrl

      const urlWithQuery = `${baseUrl}?unique_item_code=${encodeURIComponent(uniqueItemCode)}`

      if ($event.ctrlKey || $event.metaKey) {
        window.open(urlWithQuery)
      } else {
        router.push({
          name,
          query: {
            unique_item_code: uniqueItemCode
          }
        })
        state.currentTab = name
      }
    }

    const conditionRef = ref(null)
    const windowReload = () => {
      if (state.market === 'rakuten' || state.market === 'yahoo') {
        if (conditionRef.value) {
          conditionRef.value.submitForm()
        }
      }
    }

    const formatNumber = (num) => {
      const number = Number(num)
      return number ? number.toLocaleString() : '-'
    }

    const updateGraph = async () => {
      const uniqueItemCode = getUniqueItemCodeFromUrl()
      try {
        const response = await getSeoTrend({
          market: state.market,
          unique_item_code: uniqueItemCode,
          days: state.selectedValue,
          types: [DataType.DailySeoRank, DataType.DailySales],
          keyword: state.keyword
        })

        state.trendData = response.data.data
        initChart(state.trendData)
      } catch (error) {
        console.error("Error fetching trend data:", error);
      }
    }

    const trim = (string, num) => {
      if (string) {
        if(string.length > num) {
          return string.substr(0, num)+'...'
        } else {
          return string
        }
      }
    }

    onMounted(async () => {
      const uniqueItemCode = getUniqueItemCodeFromUrl()
      try {
        const itemDetailRes = await getSeoItemDetail({
          market: state.market,
          unique_item_code: uniqueItemCode
        })

        state.itemInfo = itemDetailRes.data.data
        state.breadcrumb.push({
          label: trim(itemDetailRes.data.data.item_title, 56),
          link: {name: 'current'}
        })
        state.keyword = state.itemInfo.keywords[0]

        const trendParams = {
          market: state.market,
          unique_item_code: uniqueItemCode,
          days: 30,
          types: [DataType.DailySeoRank, DataType.DailySales],
          keyword: state.keyword ? state.keyword : undefined
        }

        const trendData = await getSeoTrend(trendParams);
        state.trendData = trendData.data.data

        initChart(state.trendData)
      } catch (error) {
        console.error(error);
      }
    })

    watch(
      () => state.itemInfo,
      () => {
        setTimeout(() => {
          state.loading = false
        }, 300)
      }
    )

    const initChart = (trendData) => {
      if (chart.value) {
        const myChart = echarts.init(chart.value)
        const dates = trendData.map(data => data.date)
        const sales = trendData.map(data => data.sales)
        const ranks = trendData.map(data => data.rank).map(rank => rank === 0 ? null : rank)

        const option = {
          // title: {
          //   text: '売上と検索順位の推移',
          //   left: 'center',
          //   textStyle: {
          //     fontSize: 20,
          //     fontWeight: 'bold',
          //   },
          // },
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'cross',
              label: {
                backgroundColor: '#6a7985'
              }
            }
          },
          legend: {
            data: [$t('$salesTransition'), $t('$searchRanking')],
            bottom: 0,
            textStyle: {
              fontSize: 12,
            },
          },
          xAxis: {
            type: 'category',
            data: dates,
            axisLabel: {
              rotate: 45,
              formatter: (value) => value.replace(/-/g, '/')
            },
            axisLine: {
              lineStyle: {
                color: '#888'
              }
            },
          },
          yAxis: [
            {
              type: 'value',
              name: $t('$salesTransition'),
              position: 'left',
              splitLine: { show: false },
              axisLine: {
                lineStyle: {
                  color: '#888'
                }
              },
              axisLabel: {
                formatter: '{value} ¥',
              },
            },
            {
              type: 'value',
              position: 'right',
              splitLine: { show: false },
              inverse: true,
              min: 1,
              axisLine: {
                lineStyle: {
                  color: '#888'
                }
              },
              axisLabel: {
                formatter: '{value} 位',
              },
            },
          ],
          series: [
            {
              name: $t('$salesTransition'),
              type: 'line',
              data: sales,
              yAxisIndex: 0,
              itemStyle: {
                color: '#5470C6',
              },
              lineStyle: {
                width: 3,
              },
            },
            {
              name: $t('$searchRanking'),
              type: 'scatter',
              data: ranks,
              yAxisIndex: 1,
              itemStyle: {
                color: '#91CC75',
              },
              symbolSize: 10,
            },
          ],
          grid: {
            left: '3%',
            right: '4%',
            bottom: '10%',
            containLabel: true,
          },
        }

        myChart.setOption(option)
      }
    }

    return {
        ...toRefs(state),
        trimmedTitle,
        linkTo,
        windowReload,
        conditionRef,
        chart,
        updateGraph,
        formatNumber
      }
    },
  })
</script>

<style scoped lang="scss">
.main-box {
  background: #fff;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  margin-bottom: 40px;
  padding: 20px;

  .title {
    align-items:center ;
    color: #777;
    display: flex;
    flex-flow: row nowrap;
    font-size: 18px;
    font-weight: normal;
    line-height: 26px;
    margin: 10px 0;

    i{
      font-size: 16px;
    }

    span {
      margin-left: 8px;
    }
  }

  .sales-wrapper {
    .item-detail {
      .sales-container{
        display: flex;
        justify-content: space-between;

        .sales-count {
          color: #212121;
          font-size: 12px;
          font-weight: 700;

          &+.sales-count {
            margin-left: 40px;
          }

          .sales-num {
            color: #3e9dea;
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 0;
            margin-top: 0;
          }
        }
      }
    }
  }

  .container {
    // background-color: #F5F6FA;
    // border: 1px solid #f0f1f8;
    border-radius: 0;
    display: flex;
    min-height: 86px;
    // padding: 12px;

    .img {
      height: 86px;
      width: 86px;
    }

    .item-detail {
      align-items: center;
      display: flex;
      margin-left: 16px;

      .item-title {
        color:#131523;
        font-size: 12px;
        font-weight: 400;
        line-height: 179%;
      }
    }
  }
}

.stat-tab {
  // FIXME: unknown color
  // background: #E6E9F4;
}

.stat-tab-active {
  background: #fff;
}

.condition-frame {
  :deep(.title) {
    margin-top: 0;
  }

  :deep(.el-form-item__label) {
    color: #333;
    font-weight: 700;
  }

  :deep(.el-button) {
    background-color: #337ab7;
    border: 1px solid #2e6da4;
    height: 32px!important;
  }
}

.result-frame {
  :deep(.title) {
    display: none;
  }

  .main{
    .title {
      display: flex;
    }
  }
}

:deep(.el-form-item) {
  margin-bottom: 0.6em;
}

:deep(.el-radio) {
  margin-right: 12px;

  .el-radio__label {
    padding-left: 4px;
  }
}

:deep(.el-select) {
  &.keyword-select {
    width: 300px;
  }
}
</style>
