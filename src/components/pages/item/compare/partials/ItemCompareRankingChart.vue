<template>
  <ChartFrame
    :chartId="chartId"
    @resize="mResize"
    @download="emitDownload"
    :collapse="true"
    class="q-mb-lg"
  >
    <template #title>
      <font-awesome-icon :icon="['fas', 'chart-line']" class="b-mr-10" />
      {{ $t('$ranking') }}
    </template>
    <template #btns>
      <div class="q-mr-xs" v-if="!getAllAuthPro('CsvDownloadForbidden')">
        <NButton
          colorType="white"
          class="btn"
          @click.stop="emitDownload('xls')"
        >
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS DL
        </NButton>
      </div>
      <div class="q-mr-md" v-if="!getAllAuthPro('CsvDownloadForbidden')">
        <NButton
          colorType="white"
          class="btn"
          @click.stop="emitDownload('csv')"
        >
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          CSV DL
        </NButton>
      </div>
    </template>
    <template #content>
      <div v-loading2="loading">
        <div class="chart-title">
          {{ title }}
        </div>
        <div :id="chartId" :style="styleHeight"></div>
      </div>
    </template>
  </ChartFrame>
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  watch,
  inject,
  onMounted
} from 'vue'
import { useRoute } from 'vue-router'

// import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { numFormat } from 'src/util/'
import { useChart } from 'src/util/chart.js'

import { ChartFrame, NButton } from 'src/components/'

export default defineComponent({
  name: 'RankingChart',
  components: {
    ChartFrame,
    NButton
  },
  provides: [],
  props: {
    loading: {
      default: false
    }
  },
  emits: ['download'],
  injects: ['trendRankResult'],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      title: $t('$daily') + $t('$ranking'),
      showNoData: false,
      chartId: 'rankline',
      styleHeight: { height: 'auto', minHeight: '500px' },
      result: inject('trendRankResult'),
      max: 0,
      legend: {},
      currentDisplayed: null,
      option: {
        xAxis: { data: [], axisLabel: { rotate: 45 } },
        series: []
      }
    })

    const symbols = ['circle', 'square', 'diamond', 'triangle', 'triangle-down']
    const colors = [
      '#0f4ca1',
      '#eaa819',
      '#dd3757',
      '#1d9858',
      '#733cb2',
      '#8aaf27',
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

    const getRankMax = () => {
      // const currentMax = state.max
      const selected = getMyChart().getOption().legend[0].selected
      const count = Object.values(selected).filter(
        (value) => value === true
      ).length

      if (count > state.currentDisplayed) {
        state.currentDisplayed = count
        const list2 = getOption().series
        const result = Object.entries(selected)
          .filter(([key, value]) => value === true)
          .reduce((acc, [key, value]) => {
            acc[key] = value
            return acc
          }, {})
        const keys = Object.keys(result)
        const filteredList = Object.keys(list2)
          .filter((key) => keys.includes(list2[key].name))
          .reduce((obj, key) => {
            obj[key] = list2[key]
            return obj
          }, {})
        const valuesArray = Object.values(filteredList)
        valuesArray?.forEach((item, index) => {
          item?.data.forEach((i, index2) => {
            if (i !== 1005 && i > state.max) {
              state.max = i
            }
          })
        })
        const mergedOption = getOption()
        mergedOption.yAxis = [
          {
            max: state.max
          }
        ]
        mergedOption.legend.selected = selected
        // if (currentMax !== state.max) {
        //   ElMessage.success('グラフのY軸を変更します')
        // }
        getMyChart().setOption(mergedOption)
      } else {
        state.currentDisplayed = count
        state.max = 0
        const list2 = getOption().series
        const result = Object.entries(selected)
          .filter(([key, value]) => value === true)
          .reduce((acc, [key, value]) => {
            acc[key] = value
            return acc
          }, {})
        const keys = Object.keys(result)
        const filteredList = Object.keys(list2)
          .filter((key) => keys.includes(list2[key].name))
          .reduce((obj, key) => {
            obj[key] = list2[key]
            return obj
          }, {})
        const valuesArray = Object.values(filteredList)
        valuesArray?.forEach((item, index) => {
          item?.data.forEach((i, index2) => {
            if (i !== 1005 && i > state.max) {
              state.max = i
            }
          })
        })
        const mergedOption = getOption()
        mergedOption.yAxis = [
          {
            max: state.max
          }
        ]
        mergedOption.legend.selected = selected
        // if (currentMax !== state.max) {
        //   ElMessage.success('グラフのY軸を変更します')
        // }
        getMyChart().setOption(mergedOption)
      }
    }

    const generateChart = () => {
      const list = state.result.list
      const dates = state.result.dates

      const symbolSizes = []
      dates?.forEach((_) => {
        symbolSizes.push('10')
      })

      const xAxisDate = []
      dates.forEach((item) => {
        xAxisDate.push(item)
      })
      state.option.xAxis.data = xAxisDate

      const all = []
      const info = []

      const count = () => {
        if (list?.length < 5) {
          return list.length
        } else {
          return 5
        }
      }
      let uic = []
      const fastMarket = route.query?.Cpage || 'rakuten'
      const itemData = localStorage.getItem(fastMarket + 'CompareItems')
        ? JSON.parse(localStorage.getItem(fastMarket + 'CompareItems'))
        : []
      uic = itemData.map((item) => {
        return item.unique_item_code
      })
      for (let index = 0; index < count(); index++) {
        const item = list[index]
        let flag = false
        let name = ''
        item?.category_rank.forEach((i, index2) => {
          const data = []
          i.trend.forEach((item3, index3) => {
            if (i.cid_path_level === 3) {
              if (item3.rank > state.max) {
                state.max = item3.rank
              }
            }
            const rank = item3.rank === 0 ? 1005 : item3.rank
            data.push(rank)
          })

          const composedName =
            list[index].info.compare_title +
            '...　(Lv' +
            i.cid_path_level +
            '：' +
            i.cid_path_title +
            ')：商品' +
            (uic.indexOf(list[index].info.unique_item_code) + 1)
          name = composedName
          all.push({
            name: composedName,
            level: i.cid_path_level + '_',
            data,
            type: 'line',
            z: 999,
            symbol: symbols[index],
            symbolSize: (_, param) => {
              return symbolSizes[param.dataIndex]
            },
            itemStyle: {
              color: colors[index]
            },
            emphasis: {
              itemStyle: {
                borderColor: 'rgba(100, 100, 100, 0.3)',
                borderWidth: 10,
                shadowBlur: 10,
                shadowColor: 'rgba(200, 200, 200, 0.1)',
                shadowOffsetY: 5
              }
            }
          })
          info.push({
            shop_title: trim(list[index].info.shop_title, 10),
            price: list[index].info.price,
            title: trim(list[index].info.item_title, 20),
            cid: 'Lv' + i.cid_path_level + '：' + i.cid_path_title,
            level: i.cid_path_level + '_',
            ad_count: list[index].ad_count
          })

          if (i.cid_path_level === 3) {
            flag = true
            state.legend[composedName] = true
          } else {
            state.legend[composedName] = false
          }
        })
        if (!flag) {
          state.legend[name] = true
        }
      }
      all.sort(function (a, b) {
        return a.level.localeCompare(b.level)
      })
      info.sort(function (a, b) {
        return a.level.localeCompare(b.level)
      })
      state.option.series = all

      setOption(lineBaseOption)
      mergeOption(state.option)
      const mergedOption = getOption()
      mergedOption.tooltip = {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        textStyle: {
          color: 'black'
        },
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderColor: 'rgba(255,255,255,0.8)',
        formatter: (params) => {
          const date = params[0].axisValue
          let html = `<div style="color:black; font-weight:700; font-size: 12px;"><div>${date}:</div><table>`
          params.forEach((item, index) => {
            const ads =
              info[item.seriesIndex].ad_count[params[0].dataIndex].value
            html += `<tr>
              <td style="color:${item.color}">${
              item.seriesIndex + 1 + '. '
            }</td>
              <td style="color:${item.color}">${
              info[item.seriesIndex].shop_title
            }</td>
              <td style="width:5px">&nbsp;</td>
              <td style="color:${item.color}">${
              info[item.seriesIndex].title
            }</td>
              <td style="width:5px">&nbsp;</td>
              <td style="color:${item.color}">${info[item.seriesIndex].cid}</td>
              <td style="width:5px">&nbsp;</td>
              <td align="right" style="font-size: 14px;">${
                item.data < 1005 ? `${item.data}位` : '圏外'
              }</td>
              <td style="width:5px">&nbsp;</td>
              <td align="right" style="color:${item.color}">${numFormat(
              info[item.seriesIndex].price
            )}円</td>`
            if (ads > 0) {
              html += `<td align="right" style="color:${item.color}">${$t(
                '$advertisement'
              )}: ${$t('$with')} </td></tr>`
            } else {
              html += `</tr>`
            }
          })
          html += '</table></div>'
          return html
        }
      }

      const normalLegend = {
        show: true,
        bottom: '10',
        textStyle: {
          fontSize: 10,
          fontWeight: 'bold'
        },
        formatter: function (params) {
          return params + '\r\r\r\r\r\r'
        },
        selected: state.legend
      }

      mergedOption.legend = normalLegend

      const bottomMargin = () => {
        if (state.option.series?.length >= 23) {
          return '200px'
        } else if (state.option.series?.length >= 14) {
          return '160px'
        } else if (state.option.series?.length >= 9) {
          return '120px'
        } else {
          return '100px'
        }
      }
      mergedOption.grid.bottom = bottomMargin()

      const fitHeight = () => {
        if (state.option.series?.length > 29) {
          return { height: 'auto', minHeight: '700px' }
        } else if (state.option.series?.length > 14) {
          return { height: 'auto', minHeight: '550px' }
        } else if (state.option.series?.length > 9) {
          return { height: 'auto', minHeight: '500px' }
        } else {
          return { height: '500px', minHeight: '500px' }
        }
      }
      state.styleHeight = fitHeight()

      const isSaturday = (day) => new Date(day).getDay() === 6
      const isSunday = (day) => new Date(day).getDay() === 0
      mergedOption.xAxis.axisLabel.color = (day) => {
        if (isSunday(day)) {
          return '#FF7113'
        } else if (isSaturday(day)) {
          return '#2B5FCB'
        } else {
          return '#666666'
        }
      }

      mergedOption.yAxis = [
        {
          type: 'value',
          inverse: true,
          min: 1,
          minInterval: 1,
          max: state.max,
          name: $t('$daily') + $t('$ranking'),
          position: 'left',
          nameLocation: 'middle',
          nameGap: 60,
          nameRotate: 90,
          splitLine: {
            show: true
          },
          axisLabel: {
            color: '#000',
            fontStyle: 'normal',
            fontWeight: 'normal',
            fontFamily: 'Helvetica',
            fontSize: 11
          }
        }
      ]
      setOption(mergedOption)
      init()

      const selected = getMyChart().getOption().legend[0].selected
      state.currentDisplayed = Object.values(selected).filter(
        (value) => value === true
      ).length
    }

    watch(
      () => state.result,
      () => {
        if (state.result) {
          if (getMyChart()) {
            state.max = 0
          }
          generateChart()
          getRankMax()
        }
      }
    )

    const trim = (str, length) => {
      if (str.length > length) {
        const trimmedString = str.substr(0, length)
        return trimmedString + '...'
      } else {
        return str
      }
    }

    const mResize = () => {
      if (getMyChart()) {
        resize()
      }
    }

    const emitDownload = (type) => {
      emit('download', type)
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    const { mergeOption, init, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'line',
        id: 'rankline',
        unitType: 'sales'
      })

    onMounted(() => {
      const targetElement = document.querySelector('#rankline')
      targetElement.addEventListener('click', function (event) {
        getRankMax()
      })
    })

    const img = new Image()
    img.src = require('src/assets/img/graph_backtile_logo-plane-glay.png')
    const lineBaseOption = {
      xAxis: {
        type: 'category',
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 12,
          interval: 0,
          formatter: function (value) {
            if (value.length > 11) {
              return value.slice(0, 11) + '...'
            } else {
              return value
            }
          }
        }
      },
      yAxis: {
        type: 'value',
        splitLine: {
          show: true
        },
        minInterval: 1,
        zlevel: 0,
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 10
        }
      },
      series: [],
      legend: { show: true },
      grid: {
        left: '80',
        right: '3%',
        top: '3%',
        bottom: '1%',
        containLabel: true
      },
      graphic: [
        {
          type: 'image',
          id: 'logo',
          right: 'center',
          bottom: '40%',
          z: 3,
          bounding: 'all',
          style: {
            image: img,
            width: 140,
            height: 40
          }
        }
      ]
    }

    return {
      lineBaseOption,
      trim,
      mResize,
      generateChart,
      emitDownload,
      getAllAuthPro,
      ...toRefs(state)
    }
  }
})
</script>
