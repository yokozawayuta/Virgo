<template>
  <div class="b-mb20">
    <ChartFrame @resize="resize" @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-line"></q-icon>
          {{ $t('$shop_compareShop_60') }}
        </div>
      </template>
      <template #content>
        <div class="chart-title">
          {{ searchCategory }}
          {{
            $t('$shop_compareShop_61', {
              value: data?.summary?.sales
                ? numFormat(data?.summary?.sales / 1000000)
                : 0
            })
          }}
        </div>
        <div
          :id="chartId + 'bar'"
          :style="{ height: height + 'px', minHeight: '400px' }"
        ></div>
        <div class="tip">{{ $t('$shop_compareShop_58') }}</div>
        <div class="margin-collapse"></div>
      </template>
      <div class="margin-collapse"></div>
    </ChartFrame>
  </div>
</template>

<script>
import { reactive, toRefs, onMounted, nextTick } from 'vue'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
export default {
  name: 'CategoryCompare',
  components: { ChartFrame },
  props: ['data', 'searchCategory'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: true,
      chartId: 'category',
      height: 400,
      categoryIndex: []
    })
    const { mergeOption, init, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'bar',
        id: state.chartId + 'bar',
        unitType: 'sales'
      })

    const option = {
      tooltip: {
        trigger: 'axis',
        enterable: true,
        // confine: true,
        formatter: function (param) {
          let str = `<div class="dashboard-bar-tootip">
          <p class="title">${param[0].name}</p>`
          param.forEach((item, index) => {
            str += `<p>
            <span class="${'tootip' + index}">${item.seriesName}:</span>
            <span>${numFormat(item.value / 1000)}${$t('$kunit')}</span>
            </p>`
          })
          str += `</div>`
          return str
        }
      },
      yAxis: { data: [] },
      series: []
    }

    function geneData() {
      const seriesData = {}
      const yAxisData = []

      const list = props.data.list

      const map = {}
      props.data.shops.forEach((shop) => {
        seriesData[shop.platform_shop_code] = {
          name: shop.shop_title,
          data: []
        }
        map[shop.platform_shop_code] = shop.shop_title
      })

      list.forEach((category) => {
        const myChart = getMyChart()
        let avg = 0
        let sum = 0
        let num = 0
        let legend = {}
        if (myChart) {
          legend = myChart.getModel().getComponent('legend').option.selected
        }

        category.sales.forEach((shop) => {
          if (
            legend[map[shop.platform_shop_code]] ||
            legend[map[shop.platform_shop_code]] === undefined
          ) {
            sum += shop.sales * 1
            num++
          }
        })

        if (num > 0) {
          avg = sum / num
        }

        category.sales.forEach((shop) => {
          seriesData[shop.platform_shop_code].data.push({
            date: props.data.dates,
            cid_path_title: category.cid_path_title,
            cid_path: category.cid_path,
            avg,
            shop_name: shop.shop_title,
            platform_shop_code: shop.platform_shop_code,
            value: shop.sales * 1,
            sales_max_diff: shop.sales_max_diff
          })
        })

        yAxisData.push({
          value: category.cid_path_title,
          cid_path: category.cid_path
        })
        state.categoryIndex.push(category.cid_path)
      })

      state.height = list.length * 30 * (props.data.shops.length + 1) + 80
      return {
        seriesData,
        yAxisData
      }
    }

    onMounted(() => {
      if (!props.data || props.data.list.length === 0) {
        state.showNoData = true
      } else {
        state.showNoData = false
        nextTick(() => {
          const { seriesData, yAxisData } = geneData()
          option.series = Object.values(seriesData)
          option.yAxis.data = yAxisData

          mergeOption(option)

          const mergedOption = getOption()
          mergedOption.series[option.series.length - 1].itemStyle = {
            normal: { color: '#7e84a3e6' }
          }
          mergedOption.series.forEach((item) => {
            item.barMinWidth = 17
            item.barWidth = 17
          })
          mergedOption.legend = {
            show: true,
            y: 'bottom'
          }
          mergedOption.grid.bottom = '50px'
          mergedOption.grid.right = '10px'
          mergedOption.grid.left = '5%'
          setOption(mergedOption)
          init()

          const myChart = getMyChart()
          const mergedOption1 = getOption()
          const colorArr = [
            'rgb(252, 164, 140)',
            'rgb(84, 212, 220)',
            'rgb(188, 172, 236)',
            'rgb(244, 196, 140)',
            'rgb(108, 236, 243)'
          ]
          mergedOption1.series.forEach((item, index) => {
            item.itemStyle.normal.color = colorArr[index]
          })
          myChart.setOption(mergedOption1)
          const buttonContainer = document.createElement('div')
          buttonContainer.classList.add('button-container')

          myChart.on('click', function (params) {
            emit(
              'goToItem',
              params.data.cid_path,
              params.data.platform_shop_code
            )
          })

          myChart.on('legendselectchanged', function (params) {
            const mergedOption = getOption()
            const { seriesData } = geneData()
            mergedOption.series.forEach((series) => {
              Object.values(seriesData).forEach((newSeries) => {
                if (series.name === newSeries.name) {
                  series.data = newSeries.data
                }
              })
            })

            const num = Object.values(
              myChart.getModel().getComponent('legend').option.selected
            ).filter((item) => item === false).length
            if (mergedOption.series.length === num) {
              mergedOption.yAxis.show = false
              const self =
                document.getElementsByClassName('button-container')[0]
              const parent = self.parentElement
              parent.removeChild(self)
            } else {
              mergedOption.yAxis.show = true
              document
                .getElementById('categorybar')
                .appendChild(buttonContainer)
            }
            myChart.setOption(mergedOption)
          })

          // 添加一个和 ECharts 图表大小位置相同的透明层
          document.getElementById('categorybar').appendChild(buttonContainer)
        })
      }
    })

    function emitDownload(type) {
      emit('download', type)
    }
    return {
      ...toRefs(state),
      resize,
      numFormat,
      emitDownload
    }
  }
}
</script>
<style>
.question-mark {
  display: inline-block;
  width: 19px;
  height: 22px;
  margin: 0 2px;
  background: url('../../../assets/img/question-mark.png') no-repeat;
  cursor: pointer;
  vertical-align: bottom;
}

#categorybar {
  position: relative;
}

.button-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.strategy_btn_position {
  position: absolute;
}

.strategy_btn {
  pointer-events: all;
  width: 39px;
  height: 24px;
  font-family: 'Noto Sans JP';
  font-style: normal;
  font-weight: 700;
  font-size: 12px;
  line-height: 21px;
  color: #7e84a3;
  background: #ffffff;
  border: 1px solid #7e84a3;
  border-radius: 3px;
  cursor: pointer;
  text-align: center;
  display: inline-block;
}
</style>
<style scoped lang="scss">
.tip {
  margin: 10px 30px;
  font-weight: 700;
  font-size: 10px;
  height: 30px;
}
</style>
