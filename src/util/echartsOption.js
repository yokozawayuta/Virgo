// 散点图
import dayjs from 'dayjs'

import { colorArr } from './chart'
import { formatSalesUnit, numFormat } from './numFormat'
import logo from '../assets/img/graph_backtile_logo-plane-glay.png'

import { $t } from '@/boot/i18n'
import { symbolList } from '@/pages/stat/component/lineSymbol'


const img = new Image()
// img.src = require('../assets/img/graph_backtile_logo-plane-glay.png')
img.src = logo

const iconType = [
  'path://M 8 6 C 14.66 6 14.66 16 8 16 C 1.3399999999999999 16 1.3399999999999999 6 8 6 Z',
  'path://M 8 6 L 13 11 8 16 3 11 Z',
  'path://M 3 6 L 13 6 13 16 3 16 Z',
  'path://M 8 6 L 13 16 3 16 Z',
  'path://M 3 6 L 13 6 8 16 Z'
]
export const statScatterOption = function (data) {
  let setSeries = []
  if (data.length === 0) {
    return {}
  } else {
    setSeries = data.map((item, index) => {
      return {
        name: item.name,
        type: 'scatter',
        symbol: iconType[index % 5],
        symbolSize: 10,
        itemStyle: {
          normal: {
            color: colorArr[index]
          }
        },
        data: [item.value]
      }
    })
  }
  const options = {
    legend: {
      type: 'scroll', // 分页类型
      orient: 'vertical', // 纵向
      height: 258,
      pageIconColor: '#274b6d', // 翻页箭头颜色
      pageTextStyle: {
        color: 'black' // 翻页数字颜色
      }, // 翻页数字设置
      pageIconSize: 12,
      // data: data.map(item => {
      //   return item.name
      // }),
      pageButtonPosition: 'end',
      textStyle: {
        // 图例文字的样式
        color: '#333333',
        fontSize: 12,
        fontWeight: 'bold'
      },
      itemHeight: 10,
      itemWidth: 10,
      itemGap: 7,
      left: 50,
      top: 360 + 16 * (setSeries.length > 13 ? 0 : 13 - setSeries.length),
      bottom: 40,
      formatter: function (name) {
        name = name.substr(0, name.length)
        return name.length > 100 ? name.slice(0, 100) + '...' : name
      },
      tooltip: {
        show: true,
        trigger: 'item',
        padding: [10, 10],
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderColor: 'rgba(255,255,255,0.8)',
        formatter: function (param) {
          if (param.name.length > 100) {
            let str = ''
            const n = parseInt(param.name.length / 50)
            for (let i = 0; i <= n; i++) {
              str = str + param.name.substring(i * 50, (i + 1) * 50) + '</br>'
            }
            return str
          }
        }
      }
    },
    grid: {
      left: 80,
      right: '5%',
      top: 20,
      bottom: 360 - 16 * (setSeries.length > 13 ? 0 : 13 - setSeries.length),
      containLabel: true
    },
    tooltip: {
      position: 'top',
      borderWidth: '0',
      padding: 0,
      confine: true,
      backgroundColor: 'rgba(255,255,255,0.8)',
      borderColor: 'rgba(255,255,255,0.8)',
      formatter: function (param) {
        return `<div class="toolTip-table-div">
        <div class="toolTip-title">${param.seriesName}</div>
        <table>
        <tbody>
        <tr>
        <td>販売数:
        </td>
        <td>${param.data[1].toLocaleString()}個
        </td>
        </tr>
        <tr>
        <td>平均価格:
        </td>
        <td>${param.data[0].toLocaleString()}円
        </td>
        </tr>
        </tbody>
        </table>
        </div>
       `
      }
    },
    xAxis: {
      name: '平均価格 (円)',
      nameRotate: 0,
      nameGap: 20,
      nameLocation: 'middle',
      boundaryGap: false,
      splitLine: {
        show: false
      }
    },
    yAxis: {
      name: '販売数(個)',
      nameRotate: 90,
      nameTextStyle: {
        padding: [0, 0, 60, 0]
      },
      minInterval: 1,
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      nameLocation: 'middle',
      boundaryGap: false
    },
    series: setSeries,
    textStyle: { fontFamily: 'Noto Sans' }
  }
  return options
}
export const lineOption = function (data) {
  const seriesArr = []
  if (data.length > 0) {
    data.forEach((item, index) => {
      seriesArr.push({
        name: item.title,
        type: 'line',
        data: item.value,
        smooth: true,
        ...symbolList[index % 5]
      })
    })
  }

  const option = {
    legend: {
      data:
        data.length > 0
          ? data.map((item) => {
              return item.title
            })
          : []
    },
    grid: {
      left: 120,
      right: '4%',
      bottom: 90,
      containLabel: false
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'line',
        lineStyle: {
          shadowColor: '#cccccc',
          type: 'solid',
          width: 34,
          color: 'rgba(204,214,235,0.25)'
        }
      },
      backgroundColor: 'rgba(255,255,255,0.8)',
      borderColor: 'rgba(255,255,255,0.8)'
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: data.length > 0 ? data[0].xData : []
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      nameTextStyle: {
        padding: [0, 0, 60, 0]
      },
      nameRotate: 90,
      nameLocation: 'middle',
      boundaryGap: true
    },
    color: colorArr,
    series: seriesArr,
    textStyle: { fontFamily: 'Noto Sans' }
  }
  return option
}
export const barOption = function (data) {
  //   格式 data:[
  //     {
  //         "shop_title":"aaaaa",
  //         "platform_shop_code":"aaaaaa",
  //         "data":[
  //              {
  //                 "date":"2021-01-01 | 2021/01",
  //                 "sales":10000000,
  //                 "rakuten_event":[],
  //                 "strategy": "広告、価格、改名変更あり"
  //             },
  //              {
  //                 "date":"2021-01-01 | 2021/01",
  //                 "sales":10000000,
  //                 "rakuten_event":[],
  //                 "strategy": "広告、価格、改名変更あり"
  //             },
  //         ]
  //     }
  // ]
  const rakutenArr = []
  const seriesData = data.map((item, index) => {
    return {
      name: item.shop_title,
      type: 'bar',
      maxBarWidth: '15',
      data: item.data.map((items) => {
        if (items.rakuten_event.length > 0) {
          rakutenArr.push('rgba(253,252,231)')
        } else {
          rakutenArr.push('')
        }
        return {
          value: items.sales,
          rakuten_event: items.rakuten_event,
          strategy: items.strategy,
          date: items.date
        }
      })
    }
  })
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
        lineStyle: {
          shadowColor: '#cccccc'
        }
      },
      backgroundColor: 'rgba(255,255,255,0.8)',
      borderColor: 'rgba(255,255,255,0.8)',
      formatter: function (param) {
        let str = `<div class="toolTip-table-div">
        <div class="toolTip-title">${param[0].name}</div>`

        let str1 = ''
        param.forEach((item, index) => {
          str1 += `<tr>
          <td style="color:${item.color}">${item.seriesName}:</td>
          <td>${numFormat(item.value / 1000)}${$t('$kunit')}</td>
          </tr>`
        })
        if (param[0].data?.rakuten_event?.length > 0) {
          str1 += `<tr><td>${$t('$dashboard_grow_title')}:</td><td>${
            param[0].data?.rakuten_event[0]
          }</td></tr>`
        }
        str += `<table><tbody>${str1}</tbody></table>`
        return str
      }
    },

    legend: {
      data: data.map((item) => {
        return item.shop_title
      }),
      bottom: '3%',
      icon: 'circle'
    },
    graphic: [
      {
        type: 'image', // 图形元素类型
        id: 'logo', // 更新或删除图形元素时指定更新哪个图形元素，如果不需要用可以忽略。
        right: 'center', // 根据父元素进行定位 （居中）
        bottom: '40%', // 根据父元素进行定位   （0%）, 如果bottom的值是 0，也可以删除该bottom属性值。
        z: 3, // 层叠
        bounding: 'all', // 决定此图形元素在定位时，对自身的包围盒计算方式
        style: {
          image: img, // 这里一定要注意、注意，必须是https开头的图片路径地址
          width: 140,
          height: 40
        }
      }
    ],
    grid: {
      left: 120,
      right: '4%',
      bottom: 90
    },
    calculable: true,
    xAxis: {
      type: 'category',
      data: data[0].data?.map((item) => {
        return dayjs(item.date).format('MM/DD')
      }),
      splitArea: {
        show: true,
        interval: 0,
        areaStyle: {
          color: rakutenArr // 这里重点，用于设置颜色的数组，
          // （有了这个属性，那我们完全可以自己在根据某些条件来生成这样一个数组）
        }
      }
    },
    yAxis: [
      {
        name: '売上指数',
        nameTextStyle: {
          padding: [0, 0, 60, 0]
        },
        nameRotate: 90,
        nameLocation: 'middle',
        boundaryGap: true,
        type: 'value',
        show: true,
        minInterval: 1,
        axisLabel: {
          width: 100,
          formatter: function (value) {
            let data = formatSalesUnit(value, 2, true)
            data = data.replace('.00', '')
            return data
          }
        }
      }
    ],
    color: colorArr,
    series: seriesData,
    textStyle: { fontFamily: 'Noto Sans' }
  }

  return option
}
export const dashboardLineOption = function (data, categoryTitle) {
  //   格式 data:[
  //     {
  //         "shop_title":"aaaaa",
  //         "platform_shop_code":"aaaaaa",
  //         "data":[
  //              {
  //                 "date":"2021-01-01 | 2021/01",
  //                 "sales":10000000,
  //                 "rakuten_event":[],
  //             },
  //              {
  //                 "date":"2021-01-01 | 2021/01",
  //                 "sales":10000000,
  //                 "rakuten_event":[],
  //             },
  //         ]
  //     }
  // ]
  const seriesArr = []
  data.forEach((item, index) => {
    seriesArr.push({
      name: item.shop_title,
      type: 'line',
      symbol: iconType[index],
      symbolSize: 12,
      data: item.data.map((items) => {
        return items.sales
      }),
      smooth: true,
      ...symbolList[index % 5]
    })
  })
  const option = {
    legend: {
      // data: data.map((item, index) => {
      //   return {
      //     name: item.shop_title
      //     // icon: iconType[index]
      //   }
      // }),
      // itemHeight: 11,
      // itemWidth: 11,
      bottom: 10
    },
    graphic: [
      {
        type: 'image', // 图形元素类型
        id: 'logo', // 更新或删除图形元素时指定更新哪个图形元素，如果不需要用可以忽略。
        right: 'center', // 根据父元素进行定位 （居中）
        bottom: '40%', // 根据父元素进行定位   （0%）, 如果bottom的值是 0，也可以删除该bottom属性值。
        z: 3, // 层叠
        bounding: 'all', // 决定此图形元素在定位时，对自身的包围盒计算方式
        style: {
          image: img, // 这里一定要注意、注意，必须是https开头的图片路径地址
          width: 140,
          height: 40
        }
      }
    ],
    grid: {
      left: 120,
      right: '4%',
      bottom: '80'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
        lineStyle: {
          shadowColor: '#cccccc'
        }
      },
      backgroundColor: 'rgba(255,255,255,0.8)',
      borderColor: 'rgba(255,255,255,0.8)',
      formatter: function (param) {
        let str1 = ''
        param.forEach((item, index) => {
          str1 += `<tr>
          <td style="color:${item.color}">${item.seriesName}:</td>
          <td>${numFormat(item.value / 1000)}${$t('$kunit')}</td>
          </tr>`
        })
        const str = `<div class="toolTip-table-div">
        <div class="toolTip-title">${param[0].name}</div>
        <table>
          <tbody>
          <tr>
          <td class="main-red">${$t('$category')}:</td>
          <td>${categoryTitle}</td>
          </tr>
          ${str1}
          </tbody>
        </table>

        `

        return str
      }
    },
    xAxis: {
      type: 'category',
      data: data[0].data?.map((item) => {
        return item.date
      })
    },
    yAxis: {
      name: '売上指数',
      nameRotate: 90,
      nameTextStyle: {
        padding: [0, 0, 60, 0]
      },
      nameLocation: 'middle',
      type: 'value',
      show: true,
      minInterval: 1,
      axisLabel: {
        formatter: function (value) {
          let data = formatSalesUnit(value, 2, true)
          data = data.replace('.00', '')
          return data
        }
      }
    },
    color: colorArr,
    series: seriesArr,
    textStyle: { fontFamily: 'Noto Sans' }
  }

  return option
}
