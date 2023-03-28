import { cloneDeep } from 'lodash'
import * as echarts from 'echarts'
import { nextTick } from 'vue'
/* eslint-disable camelcase */
import { colors } from 'quasar'
import { numFormat } from './numFormat'
/*
    options = {
       type:  'line'||'bar',
       id: 'xxx',
       unitType: 'sales||num'
    }
 */

const barBaseOption = {}
const lineBaseOption = {
  xAxis: {
    type: 'category'
  },
  yAxis: {
    type: 'value',
    splitLine: {
      show: true
    },
    zlevel: 1,
    axisLabel: {
      color: '#A3A3A3',
      fontStyle: 'normal',
      fontWeight: 'normal',
      fontFamily: 'Helvetica',
      fontSize: 10
    }
  },
  series: [],
  legend: { show: false },
  grid: {
    left: '0',
    right: '0',
    top: '5%',
    bottom: '1%',
    containLabel: true
  }
}

const { lighten } = colors
const createColors = function (pre_colorBases, pre_color_step) {
  let base, i, j, k, l, len, len1, m, ref, ref1
  const colors = []
  const colorStpVal = 50 / pre_color_step
  for (
    i = j = 0, ref = pre_color_step;
    ref >= 0 ? j <= ref : j >= ref;
    i = ref >= 0 ? ++j : --j
  ) {
    for (k = 0, len = pre_colorBases.length; k < len; k++) {
      base = pre_colorBases[k]
      colors.push(lighten(base, i * colorStpVal).toString())
    }
  }
  for (
    i = l = 0, ref1 = pre_color_step;
    ref1 >= 0 ? l <= ref1 : l >= ref1;
    i = ref1 >= 0 ? ++l : --l
  ) {
    for (m = 0, len1 = pre_colorBases.length; m < len1; m++) {
      base = pre_colorBases[m]
      colors.push(lighten(base, -i * colorStpVal).toString())
    }
  }
  const temp = []
  for (const i in colors) {
    const t = colors[i].indexOf('#f')
    if (t < 0) {
      temp.push(colors[i])
    }
  }
  return temp
}

function deepMerge(target, source) {
  // 如果源对象为空，则直接返回目标对象
  if (source == null) return target

  // 如果目标对象为空，则直接返回源对象
  if (target == null) return source

  // 如果源对象和目标对象不是对象类型，则直接返回源对象
  if (typeof source !== 'object' || typeof target !== 'object') {
    return source
  }

  // 如果源对象和目标对象都是数组，则合并数组
  if (Array.isArray(source) && Array.isArray(target)) {
    return [...target, ...source]
  }

  // 合并对象
  return Object.keys({ ...target, ...source }).reduce((result, key) => {
    // eslint-disable-next-line no-prototype-builtins
    if (target.hasOwnProperty(key) && source.hasOwnProperty(key)) {
      result[key] = deepMerge(target[key], source[key])
      // eslint-disable-next-line no-prototype-builtins
    } else if (target.hasOwnProperty(key)) {
      result[key] = target[key]
    } else {
      result[key] = source[key]
    }
    return result
  }, {})
}

function formatSalesUnit(item) {
  if (item >= 100000000) {
    return numFormat(item / 100000000) + ' 億円'
    // } else if(this.value>=1000000){
    // return this.value/1000000 + " 億円";
  } else if (item >= 10000) {
    return numFormat(item / 10000) + ' 萬円'
  } else {
    return numFormat(item) + ' 円'
  }
}

function formatNumUnit(item) {
  //   if (item >= 1000000) {
  //     item = item / 1000000
  //     item = numFormat(item)
  //     return item + t('$numbwunit')
  //   } else if (item >= 1000) {
  //     item = item / 1000
  //     item = numFormat(item)
  //     return item + t('$numqunit')
  //   } else {
  //     item = numFormat(item)
  return item
  //   }
}
const colorBases_ec = [
  '#0D54AC',
  '#ECC81D',
  '#E74C3C',
  '#1ca78b',
  '#a73dba',
  '#808080'
]
const COLOR_STEP1 = 4
const COLOR_STEP2 = 8
const colorArr1 = createColors(colorBases_ec, COLOR_STEP1)
const colorArr = createColors(colorArr1, COLOR_STEP2)

function useChart(options) {
  const domId = options.id
  let myChart = null
  let baseOption
  if (options.type === 'line') {
    baseOption = cloneDeep(lineBaseOption)
  } else if (options.type === 'line') {
    baseOption = cloneDeep(barBaseOption)
  }

  baseOption.yAxis.formatter = {
    formatter: function (value) {
      if (options.unitType === 'sales') {
        return formatSalesUnit(value)
      } else {
        return formatNumUnit(value)
      }
    }
  }

  function drawChart(dom) {
    const chartDom = dom
    myChart = echarts.init(chartDom)
    baseOption && myChart.setOption(baseOption)
  }

  function mergeOption(option) {
    baseOption = deepMerge(baseOption, option)
    if (options.type === 'line') {
      baseOption.series.forEach((item, index) => {
        item = Object.assign(item, {
          type: 'line',
          smooth: true,
          itemStyle: {
            normal: {
              color: colorArr[index]
            },
            emphasis: {
              borderWidth: 4, //  拐点边框宽度
              shadowBlur: 6 //  阴影渐变范围控制
            }
          },
          emphasis: {
            focus: 'series'
          }
        })
      })
    }
  }

  function getOption() {
    return baseOption
  }

  function init() {
    const dom = document.getElementById(domId)
    drawChart(dom)
  }

  function legendToggleSelect(item) {
    item.isActive = !item.isActive
    myChart.dispatchAction({
      type: 'legendToggleSelect',
      // 图例名称
      name: item.name // 此处为series的data中设置的name属性
    })
  }

  function resize() {
    nextTick(() => {
      myChart.resize()
    })
  }
  return {
    baseOption,
    mergeOption,
    drawChart,
    getOption,
    init,
    legendToggleSelect,
    resize
  }
}

export { useChart, colorArr }
