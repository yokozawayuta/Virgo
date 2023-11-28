<template>
  <p class="asin-top-10-chart-title">{{ $t('$asinTop10Share') }}</p>
  <div :id="asinTop10ChartId"></div>
</template>

<script>
import { defineComponent, ref, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'
import { numFormat } from 'src/util'
import { useChart, PieBaseOption } from 'src/util/chart.js'
export default defineComponent({
  props: {
    asinList: { require: true }
  },
  setup(props, { emit }) {
    const route = useRoute()
    const router = useRouter()
    const asinTop10ChartId = 'asin-top-10-pie-chart'
    const { resize, setOption, drawChart, getMyChart } = useChart({
      type: 'pie',
      id: asinTop10ChartId
    })
    const tooltipHtml = ({ name, value, color, percent }) => {
      return `
        <div class="tooltip" style="border-color: ${color};">
          <div class="tooltip-box">
            <div class="tooltip-box">
              <span class="tooltip-label-list-style" style="background-color: ${color};"></span>
              <span class="tooltip-label-box tooltip-label-title">${name}</span>
              <div class="tooltip-body">
                <div>
                  ${$t('$asinSalesUnit')} : ${numFormat(value)}${$t('$yen')}
                </div>
                <div>${$t('$asinSalesShare')} : ${percent}%</div>
              </div>
            </div>
          </div>
        </div>`
    }
    const selectIndex = ref(0)
    const updateOption = () => {
      props.asinList.forEach((item, index) => {
        if (item.asin === route.query.asin) {
          selectIndex.value = index
        }
      })
      const list = props.asinList
      const option = {
        ...PieBaseOption,
        type: 'pie',
        height: 260,
        tooltip: { formatter: tooltipHtml },
        series: [
          {
            type: 'pie',
            name: '',
            center: ['50%', '50%'],
            radius: ['0%', '60%'],
            data: list.map((item, index) => {
              return {
                name: item.asin,
                value: item.sales
              }
            }),
            labelLine: {
              length: 10,
              length2: 10
            }
          }
        ]
      }
      if (!list.length) return
      setOption(option)
      const dom = document.getElementById(asinTop10ChartId)
      drawChart(dom)
      const myChart = getMyChart()
      if (route.query.asin) {
        myChart.dispatchAction({
          type: 'highlight',
          seriesIndex: 0,
          dataIndex: selectIndex.value
        })
      }

      myChart.on('mouseover', (v) => {
        myChart.dispatchAction({
          type: 'highlight',
          seriesIndex: 0,
          dataIndex: v.dataIndex
        })
      })
      myChart.on('mouseout', (v) => {
        myChart.dispatchAction({
          type: 'downplay',
          seriesIndex: 0,
          dataIndex: v.dataIndex
        })
        if (route.query.asin) {
          myChart.dispatchAction({
            type: 'highlight',
            seriesIndex: 0,
            dataIndex: selectIndex.value
          })
        }
      })
      myChart.on('click', function (params) {
        if (params.event.event.ctrlKey || params.event.event.metaKey) {
          if (params.name !== 'その他') {
            window.open(
              `${process.env.BASEURL}/v/item/asinTrend?Cpage=${
                route.query.Cpage
              }&catalogId=${
                route.query.catalogId || 0
              }&unique_item_code=${encodeURIComponent(
                route.query.unique_item_code
              )}&asin=${params.name}`
            )
          }
        } else {
          if (params.name !== 'その他') {
            router.push({
              name: 'itemPriceTrend',
              query: {
                Cpage: route.query.Cpage,
                catalogId: route.query.catalogId,
                unique_item_code: encodeURIComponent(
                  decodeURIComponent(route.query.unique_item_code)
                ),
                asin: params.name
              }
            })
          }
        }
      })
    }

    watch(
      () => props.asinList,
      () => {
        updateOption()
      }
    )
    watch(
      () => route.query,
      () => {
        updateOption()
      },
      {
        deep: true
      }
    )
    onMounted(() => {
      window.onresize = () => {
        return (() => {
          resize()
        })()
      }
    })
    return {
      asinTop10ChartId,
      getMyChart,
      resize
    }
  }
})
</script>

<style scoped lang="scss">
#asin-top-10-pie-chart {
  height: 260px;
  margin: 0 auto;
  width: 100%;
}

.asin-top-10-chart-title {
  margin-bottom: 0;
  margin-top: 10px;
  text-align: center;
}

:deep(.tooltip) {
  background-color: #fff;
  border-radius: 4px;
  border-style: solid;
  border-width: 0;
  box-shadow: rgba(0 0 0 / 20%) 1px 2px 10px;
  color: #666;
  display: block;
  left: 0;
  padding: 10px;
  pointer-events: none;
  position: absolute;
  top: 0;
  transition: opacity 0.2s cubic-bezier(0.23, 1, 0.32, 1) 0s,
    visibility 0.2s cubic-bezier(0.23, 1, 0.32, 1) 0s,
    transform 0.4s cubic-bezier(0.23, 1, 0.32, 1) 0s;
  white-space: nowrap;
  will-change: transform;
  z-index: 9999999;

  .tooltip-box {
    line-height: 1;
    margin: 0;
  }

  .tooltip-label-box {
    color: #666;
    font-size: 10px;
    font-weight: 400;
    margin-left: 2px;
  }

  .tooltip-label-list-style {
    border-radius: 10px;
    display: inline-block;
    height: 10px;
    margin-right: 4px;
    width: 10px;
  }

  .tooltip-label-title {
    font-size: 14px;
    font-weight: bold;
  }

  .tooltip-body {
    font-size: 10px;
    line-height: 1.48;
    padding: 5px;
  }
}
</style>
