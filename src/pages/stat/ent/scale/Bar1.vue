<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-bar"></q-icon>
          ジャンル別流通額
          <div>
            <Tooltip
              class="tooltip"
              msg="2021年2月以降の「年齢」別セグメント条件に関しては反映されておりません。過去の情報をご参考下さい。"
            ></Tooltip>
          </div>
        </div>
      </template>
      <template #content>
        <div class="total" v-if="showType === 'num'">  {{ $t('販売指数(合計2,728.94千個)', {value:formatNumUnit(data.summary.condition_total)}) }}</div>
        <div class="total" v-else> {{ $t('売上指数(合計5,821.40百万円)', {value:formatNumUnit(data.summary.condition_total)}) }}</div>
        <div :id="chartId + 'bar'" :style="{height: height + 'px'}" v-if="!showNoData"></div>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
        <div class="b-flex b-justify-center">
          <NLegend :legend="legend" :legendToggleSelect="legendToggleSelect"> </NLegend>
        </div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import ChartFrame from 'src/components/ChartFrame'
import NLegend from 'src/components/NLegend'
import Tooltip from 'src/components/Tooltip'
import { reactive, toRefs, onMounted } from 'vue'
import { useChart } from 'src/util/chart.js'
import { formatNumUnit, formatSalesUnit } from 'src/util/numFormat.js'
// import { $t } from 'src/boot/i18n'
export default {
  name: 'Bar1',
  components: {
    ChartFrame,
    NLegend,
    Tooltip
  },
  props: {
    data: {
      default() {
        return {
          summary: {
            condition_total: 100001, // 元/个
            top_total: 3000000, // 元/个
            top_share: 0.3161,
            shop_num: 1000,
            item_num: 1000, // 制品数 / 商品数
            avg_price: 3016
          },
          list: [
            {
              index: 1,
              title: '类目1',
              info: {
                // 规模
                cid_path: '1#0@1#1@',
                maker_title: 'maker1',
                price_start: 0,
                price_end: 20000,
                age: 1,
                tag_id: 10000,
                gender: 1
              },
              sales: 1700000, // 元
              num: 1200,
              sales_share: 0.1936,
              num_share: 0.0361,
              sales_dod: 1.5634,
              sales_yoy: 1.5634,
              num_dod: 1.5634,
              num_yoy: 1.5634
            },
            {
              index: 2,
              title: '类目2',
              info: {
                // 规模
                cid_path: '1#0@1#1@',
                maker_title: 'maker1',
                price_start: 0,
                price_end: 20000,
                age: 1,
                tag_id: 10000,
                gender: 1
              },
              sales: 1700000, // 元
              num: 1200,
              sales_share: 0.1936,
              num_share: 0.0361,
              sales_dod: 1.5634,
              sales_yoy: 1.5634,
              num_dod: 1.5634,
              num_yoy: 1.5634
            }
          ],
          total_data: {
            top_sum: {
              index: 201,
              title: 'top200累计',
              sales: 1700000, // 元
              num: 1200
            },
            other_sum: {},
            condition_sum: {},
            category_sum: {},
            category_sum_cut: {}
          }
        }
      }
    },
    segmentType: {},
    showType: {
      default: 'sales'
    }
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'scale',
      legend: [],
      height: 400
    })

    const { getMyChart, mergeOption, init, legendToggleSelect, resize } = useChart({
      type: 'bar',
      id: state.chartId + 'bar',
      unitType: props.showType
    })

    const option = {
      tooltip: {
        // trigger: 'axis',
        // confine: true,
        formatter: function (params) {
          const data = `<div style="display:flex">
                           <div>${params.name}:</div>
                           <div style="margin-left:30px">${
                             props.showType === 'sales'
                               ? formatSalesUnit(params.data.value, 2)
                               : formatNumUnit(params.data.value, 2)
                           }</div>
                        </div>`
          const html =
            '<div style="font-size:10px; font-weight: 700; color:#000">' + data + '</div>'
          return html
        }
      },
      yAxis: { data: [] },
      series: []
    }

    function geneData() {
      const legend = []
      const seriesData = []
      const yAxisData = []

      const list = props.data.list

      const label = props.showType === 'sales' ? '売上指数' : '販売指数'
      legend.push({
        title: label,
        name: label,
        isActive: true
      })
      const data = []
      list.forEach((item) => {
        data.push({ value: item[props.showType], info: item.info })
        yAxisData.push(item.title)
      })
      seriesData.push({
        name: label,
        data
      })

      state.height = list.length * 25
      return {
        legend,
        seriesData,
        yAxisData
      }
    }

    function emitDownload(type) {
      emit('download', type)
    }
    onMounted(() => {
      const { legend, seriesData, yAxisData } = geneData()
      option.series = seriesData
      option.yAxis.data = yAxisData
      state.legend = legend

      mergeOption(option)
      init()
      const myChart = getMyChart()
      myChart.on('click', function (params) {
        console.log(params)
        emit('research', { segmentType: props.segmentType, info: params.data.info })
      })
    })
    return {
      ...toRefs(state),
      legendToggleSelect,
      resize,
      formatSalesUnit,
      formatNumUnit,
      emitDownload
    }
  }
}
</script>
<style scoped lang="scss">
.title {
  display: flex;
  align-items: center;

  .tooltip {
    height: 45px;
    vertical-align: middle;
    :deep(.q-icon) {
      color: white !important;
    }
  }
}
.total {
  padding-top: 20px;
  text-align: center;
  font-weight: 600;
}
</style>
