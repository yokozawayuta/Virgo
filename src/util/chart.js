import { nextTick } from 'vue'

import * as echarts from 'echarts'
import { cloneDeep } from 'lodash'
import tinycolor from 'tinycolor2'

import { formatSalesUnit, formatNumUnit, formatSkuUnit } from './numFormat'
import logo from '../assets/img/graph_backtile_logo-plane-glay.png'

import { getRotate } from '@/util/chartsRotate.js'
/* eslint-disable camelcase */
/*
    options = {
       type:  'line'||'bar'||"pie",
       id: 'xxx',   //id or dom
       dom: dom,
       unitType: 'sales||num'   //not necessary
    }
 */
const img = new Image()
// img.src = require('../assets/img/graph_backtile_logo-plane-glay.png')
img.src = logo

const barBaseOption = {
  xAxis: {
    type: 'value',
    splitNumber: 30,
    splitLine: {
      show: true
    },

    axisLabel: {
      color: '#000',
      fontStyle: 'normal',
      fontWeight: 'normal',
      fontFamily: 'Helvetica',
      fontSize: 10
    }
  },
  yAxis: {
    type: 'category',
    inverse: true,
    nameTextStyle: {
      padding: [0, 0, 60, 0]
    },
    axisLine: {
      lineStyle: {
        color: '#CCD6EB',
        width: 1 // 这里是为了突出显示加上的
      }
    },
    axisLabel: {
      color: '#000',
      interval: 0
      // formatter: function (value) {
      //   if (value.length > 11) {
      //     return value.slice(0, 11) + '...'
      //   } else {
      //     return value
      //   }
      // }
    }
  },
  series: [],
  legend: { show: false },
  grid: {
    left: '4%',
    right: '2%',
    top: '2%',
    bottom: '1%',
    containLabel: true
  },
  graphic: [
    {
      type: 'image', // 图形元素类型
      id: 'logo', // 更新或删除图形元素时指定更新哪个图形元素，如果不需要用可以忽略。
      right: 'center', // 根据父元素进行定位 （居中）
      bottom: '40%', // 根据父元素进行定位   （0%）, 如果bottom的值是 0，也可以删除该bottom属性值。
      z: 3, // 层叠
      silent: true,
      bounding: 'all', // 决定此图形元素在定位时，对自身的包围盒计算方式
      style: {
        image: img, // 这里一定要注意、注意，必须是https开头的图片路径地址
        width: 140,
        height: 40
      }
    }
  ],
  tooltip: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderColor: 'rgba(255,255,255,0.8)'
  },
  textStyle: { fontFamily: 'Noto Sans' }
}
const lineBaseOption = {
  xAxis: {
    type: 'category',
    axisLabel: {
      color: '#000',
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
    nameTextStyle: {
      padding: [0, 0, 60, 0]
    },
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
  legend: { show: false },
  grid: {
    left: '4%',
    right: '2%',
    top: '5%',
    bottom: '1%',
    containLabel: true
  },
  graphic: [
    {
      type: 'image', // 图形元素类型
      id: 'logo', // 更新或删除图形元素时指定更新哪个图形元素，如果不需要用可以忽略。
      right: 'center', // 根据父元素进行定位 （居中）
      bottom: '40%', // 根据父元素进行定位   （0%）, 如果bottom的值是 0，也可以删除该bottom属性值。
      z: 3, // 层叠
      silent: true,
      bounding: 'all', // 决定此图形元素在定位时，对自身的包围盒计算方式
      style: {
        image: img, // 这里一定要注意、注意，必须是https开头的图片路径地址
        width: 140,
        height: 40
      }
    }
  ],
  tooltip: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderColor: 'rgba(255,255,255,0.8)'
  },
  textStyle: { fontFamily: 'Noto Sans' }
}

const PieBaseOption = {
  series: [],
  legend: { show: false },
  grid: {
    left: '4%',
    right: '2%',
    top: '1%',
    bottom: '1%',
    containLabel: true
  },
  label: {
    fontWeight: 'bold'
  },

  graphic: [
    {
      type: 'image', // 图形元素类型
      id: 'logo', // 更新或删除图形元素时指定更新哪个图形元素，如果不需要用可以忽略。
      right: 'center', // 根据父元素进行定位 （居中）
      bottom: '40%', // 根据父元素进行定位   （0%）, 如果bottom的值是 0，也可以删除该bottom属性值。
      z: 3, // 层叠
      silent: true,
      bounding: 'all', // 决定此图形元素在定位时，对自身的包围盒计算方式
      style: {
        image: img, // 这里一定要注意、注意，必须是https开头的图片路径地址
        width: 140,
        height: 40
      }
    }
  ],
  tooltip: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderColor: 'rgba(255,255,255,0.8)'
  },
  textStyle: { fontFamily: 'Noto Sans' }
}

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
      colors.push(
        tinycolor(base)
          .lighten(i * colorStpVal)
          .toString()
      )
    }
  }
  for (
    i = l = 0, ref1 = pre_color_step;
    ref1 >= 0 ? l <= ref1 : l >= ref1;
    i = ref1 >= 0 ? ++l : --l
  ) {
    for (m = 0, len1 = pre_colorBases.length; m < len1; m++) {
      base = pre_colorBases[m]
      colors.push(
        tinycolor(base)
          .darken(i * colorStpVal)
          .toString()
      )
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

const colorBases_ec = [
  '#0D54AC',
  '#E74C3C',
  '#ECC81D',
  '#1ca78b',
  '#a73dba',
  '#808080'
]
const COLOR_STEP1 = 4
// const COLOR_STEP2 = 8
const colorArr = createColors(colorBases_ec, COLOR_STEP1)
// const colorArr = createColors(colorArr1, COLOR_STEP2)

function useChart(options) {
  const domId = options.id
  const dom = options.dom
  let myChart = null
  let baseOption
  if (options.type === 'line') {
    baseOption = cloneDeep(lineBaseOption)
  } else if (options.type === 'bar') {
    baseOption = cloneDeep(barBaseOption)
  } else if (options.type === 'pie') {
    baseOption = cloneDeep(PieBaseOption)
  }

  let axis = 'yAxis'
  if (options.type === 'line') {
    axis = 'yAxis'
  } else if (options.type === 'bar') {
    axis = 'xAxis'
  }

  if (options.unitType === 'sales') {
    baseOption[axis].axisLabel.formatter = function (value) {
      if (value < 5 && value > 0) {
        return ''
      }
      let data = formatSalesUnit(value, 2, true)
      data = data.replace('.00', '')
      return data
    }
  } else if (options.unitType === 'num') {
    baseOption[axis].axisLabel.formatter = function (value) {
      if (value < 5 && value > 0) {
        return ''
      }
      let data = formatNumUnit(value, 2, true)
      data = data.replace('.00', '')
      return data
    }
  } else if (options.unitType === 's_item_count') {
    baseOption[axis].axisLabel.formatter = function (value) {
      if (value < 5 && value > 0) {
        return ''
      }
      let data = formatSkuUnit(value, 2, true)
      data = data.replace('.00', '')
      return data
    }
  }

  function drawChart(dom) {
    const chartDom = dom
    echarts.dispose(chartDom)
    myChart = echarts.init(chartDom, null, { renderer: 'svg' })
    if (options.type === 'line') {
      baseOption.series.forEach((item, index) => {
        baseOption.series[index] = deepMerge(
          {
            type: 'line',
            smooth: true,
            itemStyle: {
              color: colorArr[index]
            },
            emphasis: {
              focus: 'series',
              borderWidth: 4, //  拐点边框宽度
              shadowBlur: 6 //  阴影渐变范围控制
            }
          },
          item
        )
      })

      baseOption.xAxis.axisLabel.rotate = getRotate(
        baseOption.xAxis.data,
        myChart
      )
    } else if (options.type === 'bar') {
      baseOption.series.forEach((item, index) => {
        baseOption.series[index] = deepMerge(
          {
            type: 'bar',
            barMaxWidth: 100,
            barMinWidth: 12,
            barMinHeight: 1,
            itemStyle: {
              normal: {
                color: colorArr[index]
              }
            },
            emphasis: {
              focus: 'series'
            }
          },
          item
        )
      })
      baseOption.xAxis.axisLabel.rotate = 30
    } else if (options.type === 'pie') {
      baseOption.series.forEach((item, index) => {
        baseOption.series[index] = deepMerge(
          {
            type: 'pie',
            emptyCircleStyle: {
              borderWidth: 1,
              color: 'rgba(255, 255, 255, 1)',
              borderColor: 'grey'
            },
            radius: '75%',
            // startAngle: 120,
            selectedMode: 'single',
            itemStyle: {
              normal: {
                color: function (colors) {
                  return colorArr[colors.dataIndex]
                }
              }
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              },
              focus: 'item'
            },
            labelLine: {
              length: 30,
              length2: 32
            },
            labelLayout: {
              hideOverlap: false
            }
          },
          item
        )
      })
    }

    baseOption && myChart.setOption(baseOption)
  }

  function mergeOption(option) {
    baseOption = deepMerge(baseOption, option)
  }

  function getOption() {
    return baseOption
  }

  function setOption(option) {
    baseOption = option
  }

  function init() {
    let dom1
    if (!dom) {
      dom1 = document.getElementById(domId)
    } else {
      dom1 = dom.value
    }
    drawChart(dom1)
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
      myChart?.resize()
    })
  }

  function getMyChart() {
    return myChart
  }
  return {
    baseOption,
    mergeOption,
    drawChart,
    getOption,
    setOption,
    init,
    legendToggleSelect,
    resize,
    getMyChart
  }
}

export {
  useChart,
  colorArr,
  formatSalesUnit,
  formatNumUnit,
  barBaseOption,
  PieBaseOption
}
