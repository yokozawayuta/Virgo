<template>
    <div ref="chartDom" style="width:180px;height:90px">
    </div>
</template>
<script>
import * as echarts from 'echarts'
import { ref, onMounted } from 'vue'
export default {
  name: 'Chart',
  setup() {
    const chartDom = ref(null)
    onMounted(() => {
      const myChart = echarts.init(chartDom.value)
      const img = new Image()
      img.src = require('../../../assets/img/graph_backtile_logo-plane-glay.png')
      const option = {
        xAxis: {
          type: 'category',
          data: ['', '', '', '', '', '', '']
        },
        yAxis: {
          type: 'value',
          show: false
        },

        graphic: [
          {
            type: 'image', // 图形元素类型
            id: 'logo', // 更新或删除图形元素时指定更新哪个图形元素，如果不需要用可以忽略。
            right: 'center', // 根据父元素进行定位 （居中）
            bottom: '40%', // 根据父元素进行定位   （0%）, 如果bottom的值是 0，也可以删除该bottom属性值。
            z: 0, // 层叠
            bounding: 'all', // 决定此图形元素在定位时，对自身的包围盒计算方式
            style: {
              image: img, // 这里一定要注意、注意，必须是https开头的图片路径地址
              width: 140,
              height: 40
            }
          }
        ],
        series: [
          {
            data: [120, 200, 150, 80, 70, 110, 130],
            type: 'bar',
            itemStyle: {
              normal: {
                color: '#0d54ac'
              }
            }
          }
        ]
      }

      option && myChart.setOption(option)
    })

    return {
      chartDom
    }
  }
}
</script>
