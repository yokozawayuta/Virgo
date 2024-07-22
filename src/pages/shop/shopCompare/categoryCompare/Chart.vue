<template>
  <div>
    <ChartFrame @resize="resize" @download="emitDownload">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'chart-bar']" class="b-mr-10" />
          {{
            dataShowType === 'sales'
              ? $t('$shop_compareShop_1')
              : $t('$sku_category_compare')
          }}
        </div>
      </template>
      <template #content>
        <template v-if="!showNoData">
          <div class="chart-title">
            {{ searchCategory }}
            {{
              dataShowType === 'sales'
                ? $t('$shop_compareShop_2', {
                    value: numFormat(data.summary?.sales / 1000)
                  })
                : $t('$sku_total2', {
                    value: numFormat(data.summary?.s_item_count)
                  })
            }}
          </div>
          <div
            :id="chartId + 'bar'"
            :style="{ height: height + 'px', minHeight: '400px' }"
          ></div>
          <div class="tip">
            <button class="strategy_btn" style="cursor: unset">
              {{ $t('$shop_compareShop_3') }}
            </button>
            {{ $t('$shop_compareShop_4') }}
          </div>
          <div class="tip">{{ $t('$shop_compareShop_5') }}</div>
          <div class="margin-collapse"></div>
        </template>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
      </template>
    </ChartFrame>
  </div>
</template>

<script>
import { reactive, toRefs, onMounted, nextTick } from 'vue'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'

import { init as initQuestionMark } from '../strategyCompare/question-mark.js'
export default {
  name: 'CategoryCompare',
  components: { ChartFrame },
  props: {
    data: {},
    searchCategory: {},
    dataShowType: {}
  },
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
        unitType: props.dataShowType
      })

    const option = {
      tooltip: {
        trigger: 'axis',
        enterable: true,
        // confine: true,
        formatter: function (params) {
          if (params.length === 1 && !params[0].data?.date) {
            return ''
          }
          let data = ''
          if (params[0].data.date.length > 1) {
            data += `<div>${params[0].data.date[0]} - ${
              params[0].data.date[params[0].data.date.length - 1]
            }</div>`
          } else {
            data += `<div>${params[0].data.date[0]} - ${params[0].data.date[0]}</div>`
          }

          data += `<div>${$t('$shop_compareShop_6')}: ${
            params[0].axisValue
          }</div>`
          data += `<div>${
            props.dataShowType === 'sales'
              ? $t('$shop_compareShop_7')
              : $t('$sku_compare_avg')
          }:${
            props.dataShowType === 'sales'
              ? numFormat(params[0].data.avg / 1000)
              : numFormat(params[0].data.avg)
          }${
            props.dataShowType === 'sales'
              ? $t('$shop_compareShop_8')
              : $t('$sku_unit')
          }</div>`
          data += `<table>
                    <tr>
                        <td></td>
                        <td>${
                          props.dataShowType === 'sales'
                            ? $t('$shop_compareShop_9')
                            : $t('$sku')
                        }</td>
                        <td>${
                          props.dataShowType === 'sales'
                            ? $t('$shop_compareShop_10')
                            : $t('$sku_diff')
                        }<span class="question-mark" data-pop="${
            props.dataShowType === 'sales'
              ? $t('$shop_compareShop_11')
              : $t('$sku_diff_tooltip')
          }"></span></td>
                    </tr>`
          params.forEach((shop, index) => {
            if (shop.seriesName !== '平均値') {
              data += `<tr>
                        <td style="color:${shop.color}">${
                shop.data.shop_name
              }</td>
                        <td>${
                          props.dataShowType === 'sales'
                            ? numFormat(shop.data.value / 1000)
                            : numFormat(shop.data.value)
                        }${
                props.dataShowType === 'sales'
                  ? $t('$shop_compareShop_8')
                  : $t('$sku_unit')
              }</td>
                        <td style="${
                          shop.data.sales_max_diff * 1 ? 'color: #F47459' : ''
                        }">${
                props.dataShowType === 'sales'
                  ? numFormat(shop.data.sales_max_diff / 1000)
                  : numFormat(shop.data.s_item_count_max_diff)
              }${
                props.dataShowType === 'sales'
                  ? $t('$shop_compareShop_8')
                  : $t('$sku_unit')
              }</td>
                    </tr>`
            }
          })
          const html =
            '<div style="font-size:10px; font-weight: 700; color:#000">' +
            data +
            '</div>'
          setTimeout(() => {
            initQuestionMark()
          }, 100)
          return html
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
      props.data.shop.forEach((shop) => {
        seriesData[shop.platform_shop_code] = {
          name: shop.shop_title,
          data: []
        }
        map[shop.platform_shop_code] = shop.shop_title
      })

      seriesData.avg = {
        name: $t('$shop_compareShop_12'),
        data: []
      }

      list.forEach((category) => {
        const myChart = getMyChart()
        let avg = 0
        let sum = 0
        let num = 0
        let legend = {}
        if (myChart) {
          legend = myChart.getModel().getComponent('legend').option.selected
        }

        category[props.dataShowType].forEach((shop) => {
          if (
            legend[map[shop.platform_shop_code]] ||
            legend[map[shop.platform_shop_code]] === undefined
          ) {
            sum += shop[props.dataShowType] * 1
            num++
          }
        })

        if (num > 0) {
          avg = sum / num
        }

        category[props.dataShowType].forEach((shop) => {
          seriesData[shop.platform_shop_code].data.push({
            date: props.data.dates,
            cid_path_title: category.cid_path_title,
            cid_path: category.cid_path,
            avg,
            shop_name: shop.shop_title,
            platform_shop_code: shop.platform_shop_code,
            value: shop[props.dataShowType] * 1,
            [props.dataShowType + '_max_diff']:
              shop[props.dataShowType + '_max_diff']
          })
        })

        seriesData.avg.data.push({ value: avg })

        yAxisData.push({
          value: category.cid_path_title,
          cid_path: category.cid_path
        })
        state.categoryIndex.push(category.cid_path)
      })

      state.height = list.length * 30 * (props.data.shop.length + 1) + 80
      return {
        seriesData,
        yAxisData
      }
    }

    onMounted(() => {
      if (!props.data) {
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
          mergedOption.grid.right = '30px'
          mergedOption.grid.left = '5%'
          setOption(mergedOption)
          init()

          const myChart = getMyChart()
          const buttonContainer = document.createElement('div')
          buttonContainer.classList.add('button-container')

          myChart.on('click', function (params) {
            emit('next', params.data.cid_path)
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

          myChart.on('finished', function () {
            // 清除已有按钮，避免重复添加
            buttonContainer.innerHTML = ''

            // 在每个 x 轴标签上添加按钮
            option.yAxis.data.forEach(function (value, index) {
              const textDom =
                myChart._dom.children[0].children[0].children[1].getElementsByTagName(
                  'text'
                )[index] // 计算按钮位置
              const width = textDom.getBoundingClientRect().width
              const left = textDom.transform.baseVal[0].matrix.e
              const top = textDom.transform.baseVal[0].matrix.f

              const button = document.createElement('button')
              button.classList.add('strategy_btn')
              button.classList.add('strategy_btn_position')
              button.textContent = $t('$shop_compareShop_3')
              button.style.left = left - width - 50 + 'px'
              button.style.top = top - 10 + 'px'
              button.onclick = function () {
                emit('jumpToStrategy', value.cid_path)
              }
              buttonContainer.appendChild(button)
            })
          })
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
<style scoped>
.question-mark {
  background: url('../../../../assets/img/question-mark.png') no-repeat;
  cursor: pointer;
  display: inline-block;
  height: 22px;
  margin: 0 2px;
  vertical-align: bottom;
  width: 19px;
}

#categorybar {
  position: relative;
}

.button-container {
  height: 100%;
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  width: 100%;
}

.strategy_btn_position {
  position: absolute;
}

.strategy_btn {
  background: #fff;
  border: 1px solid #7e84a3;
  border-radius: 3px;
  color: #7e84a3;
  cursor: pointer;
  display: inline-block;
  font-family: 'Noto Sans JP';
  font-size: 12px;
  font-style: normal;
  font-weight: 700;
  height: 24px;
  line-height: 21px;
  pointer-events: all;
  text-align: center;
  width: 39px;
}
</style>
<style scoped lang="scss">
.tip {
  font-size: 10px;
  font-weight: 700;
  margin: 10px 30px;
}
</style>
