<template>
  <div>
    <div v-if="showType==='sales'" class="total"> {{$t("$shop_detail_44",{value:formatSalesUnit(data.summary.sales, 2)})}}</div>
    <div v-else class="total">{{$t("$shop_detail_45",{value:numFormat(data.summary.hot_item_num)})}}</div>
    <div :id="chartId + 'pie'" style="height: 400px; padding: 20px"></div>

  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { useChart } from 'src/util/chart.js'
import { cloneDeep } from 'lodash'
import { formatSalesUnit, numFormat } from 'src/util/numFormat.js'
export default {
  name: 'PieChart',
  components: {

  },
  props: {
    data: {
    },
    showType: {
    }
  },
  emits: ['search'],
  setup(props, { emit }) {
    const state = reactive({
      chartId: 'category' + props.showType
    })

    const { mergeOption, init, resize, getMyChart } = useChart({
      type: 'pie',
      id: 'category' + props.showType + 'pie'
    })

    const option = {
      tooltip: {
        // trigger: 'axis',
        // confine: true,
        formatter: function (params) {
          const data = `<div>
                           <div style="font-weight:900">${params.data.name}:</div>
                        </div>
                        <div>
                         シェア:<span style="font-weight:900">${params.percent}%</span>
                        </div>
                        `
          const html =
            '<div style="font-size:10px;  color:#000">' + data + '</div>'
          return html
        }
      },
      series: []
    }

    function geneData() {
      const seriesData = []
      const list = cloneDeep(props.data.list)
      const data = []
      list.forEach((item, index) => {
        if (index < 20) {
          data.push({ value: item[props.showType], name: item.category[item.category.length - 1].cid_path_title, cid: item.cid_path })
        } else if (index === 20) {
          data.push({ value: item[props.showType], name: 'other', cid: '' })
        } else {
          data[20].value += item[props.showType]
        }
      })
      seriesData.push({
        name: 'NoSense',
        data,
        label: {
          normal: {
            formatter: '{b}:{d}%'
          }
        }
      })

      return {
        seriesData
      }
    }

    onMounted(() => {
      const { seriesData } = geneData()
      option.series = seriesData

      mergeOption(option)
      init()

      const myChart = getMyChart()
      myChart.on('click', function (params) {
        if (params.data.cid) {
          emit('search', params.data.cid)
        }
      })
    })
    return {
      ...toRefs(state),
      resize,
      formatSalesUnit,
      numFormat
    }
  }
}
</script>
<style scoped lang="scss">

.total {
  padding-top: 20px;
  text-align: center;
  font-weight: 600;
}

</style>
