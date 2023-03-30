<template>
  <div ref='test' class='refOption'></div>
</template>

<script>
import * as echarts from 'echarts'
import { ref, onMounted } from 'vue'
import { dom } from 'quasar'
export default {
  name: 'charts',
  props: {
    height: {
      type: String,
      default: '500px'
    },
    options: {
      type: Object,
      default: () => ({})
    }
  },
  setup(prop, context) {
    const test = ref(null)
    onMounted(() => {
      if (prop.options?.series?.[0]?.data?.length > 0) {
        const { css } = dom
        css(test.value, {
          height: prop.height
        })
        const myChart = echarts.init(test.value, null, { renderer: 'svg' })
        myChart.setOption(prop.options)
        window.addEventListener('resize', function () {
          myChart.resize()
        })
        myChart.on('click', function (params) {
          context.emit('chart-click', params)
        })
      }
    })
    return {
      test
    }
  }
}
</script>

<style scoped lang='scss'>
</style>
