<template>
  <p class="asin-top-10-chart-title">{{ $t('$asinTop10Share') }}</p>
  <div :id="asinTop10ChartId"></div>
</template>

<script>
import { defineComponent, onMounted, watch } from 'vue'

import { $t } from 'src/boot/i18n'
import { numFormat } from 'src/util'
import { useChart, PieBaseOption } from 'src/util/chart.js'

export default defineComponent({
  props: {
    asinList: { require: true }
  },
  setup(props, { emit }) {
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
    const colors = [
      '#7aace6',
      '#3b3b3f',
      '#9ae57a',
      '#ea9c5a',
      '#747de1',
      '#de5e75',
      '#decc58',
      '#3e8283',
      '#e15d54',
      '#98e1dc'
    ]
    const updateOption = () => {
      const list = props.asinList
      const option = {
        ...PieBaseOption,
        type: 'pie',
        height: 260,
        radius: '50%',
        tooltip: { formatter: tooltipHtml },
        series: [
          {
            type: 'pie',
            name: '',
            data: list.slice(0, 10).map((item, index) => {
              return {
                name: item.asin,
                value: item.sales,
                itemStyle: { color: colors[index] }
              }
            })
          }
        ]
      }
      if (!list.length) return
      setOption(option)

      const dom = document.getElementById(asinTop10ChartId)
      drawChart(dom)
    }

    onMounted(() => {
      updateOption()
    })

    watch(
      () => props.asinList,
      () => {
        updateOption()
      }
    )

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
  width: 500px;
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
    font-size: 16px;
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
    font-size: 16px;
    font-weight: bold;
  }

  .tooltip-body {
    font-size: 16px;
    line-height: 1.48;
    padding: 5px;
  }
}
</style>
