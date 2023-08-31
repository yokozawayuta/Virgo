<template>
  <div>
    <div v-if="showType === 'sales'" class="total">
      {{ data.summary.cid_path_name }}
      {{
        $t('$shop_detail_44', { value: formatSalesUnit(data.summary.sales, 2) })
      }}
    </div>
    <div v-else class="total">
      {{ data.summary.cid_path_name }}
      {{
        $t('$shop_detail_45', { value: numFormat(data.summary.hot_item_num) })
      }}
    </div>
    <div :id="chartId + 'pie'" style="height: 400px; padding: 20px"></div>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'

import { cloneDeep } from 'lodash'

import { useChart } from 'src/util/chart.js'
import { formatSalesUnit, numFormat } from 'src/util/numFormat.js'
export default {
  name: 'PieChart',
  components: {},
  props: {
    data: {},
    showType: {}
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
          const data = `
                        <table>
                        <tr>
                          <td>${params.data.name}:</td>
                          
                        </tr>
                        <tr>
                          <td>シェア:</td>
                          <td>${params.percent}%</td>
                        </tr>
                        </table>
                        `
          const html = '<div class="toolTip-table-div">' + data + '</div>'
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
        data.push({
          value: item[props.showType],
          name: item.category[item.category.length - 1].cid_path_title,
          cid: item.cid_path
        })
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
        if (params?.data?.cid) {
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
  font-weight: 600;
  padding-top: 20px;
  text-align: center;
}
</style>
