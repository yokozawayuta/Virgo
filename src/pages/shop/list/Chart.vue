<template>
  <div ref="chartDom" class="chart-size"></div>
</template>
<script>
import { useChart } from 'src/util/chart.js'
import { ref, onMounted } from 'vue'
import { numFormat } from 'src/util/numFormat.js'
import { $t } from 'src/boot/i18n'
export default {
  name: 'Chart',
  props: {
    data: {
      default: []
    }
  },
  setup(props) {
    const chartDom = ref(null)
    const { mergeOption, getOption, setOption, init } = useChart({
      type: 'bar',
      dom: chartDom
    })
    const option = {
      tooltip: {
        // trigger: 'axis',
        confine: true,
        formatter: function (params) {
          const data = `<div style="font-weight: 700; text-align:left">${params.data.date}:</div>
                        <div style="display:flex">
                           <div>${$t('$shop_list_1')}: &nbsp;</div>
                           <div>${
                             numFormat(params.data.value / 1000)
                           }</div>
                        </div>`
          const html =
            '<div style="font-size:10px; color:#000;">' + data + '</div>'
          return html
        },
        backgroundColor: 'rgba(255,255,255,0.8)'// 通过设置rgba调节背景颜色与透明度

      },
      series: []
    }

    function geneData() {
      const seriesData = []
      const data = []
      props.data.forEach((item) => {
        data.push({ value: item.sales, date: item.date })
      })
      seriesData.push({
        name: '',
        data
      })
      return {
        seriesData
      }
    }

    onMounted(() => {
      const { seriesData } = geneData()
      option.series = seriesData
      mergeOption(option)
      const oriOption = getOption()
      const xAxis = oriOption.xAxis
      const yAxis = oriOption.yAxis
      oriOption.xAxis = yAxis
      oriOption.yAxis = xAxis
      oriOption.yAxis.show = false
      oriOption.xAxis.axisLabel.show = false
      oriOption.series[0].barMinWidth = 7
      oriOption.series[0].barWidth = 7
      oriOption.series[0].barMinHeight = 0
      oriOption.grid = {}
      oriOption.graphic[0].z = 1
      oriOption.xAxis.inverse = false
      setOption(oriOption)
      init()
    }
    )

    return {
      chartDom
    }
  }
}
</script>
<style scoped lang="scss">
.chart-size {
  width: 180px;
  height: 90px;
}
</style>
