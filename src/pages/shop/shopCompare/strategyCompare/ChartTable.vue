<template>
  <div>
    <ChartFrame
      :chartId="chartId"
      @resize="mResize"
      @download="emitDownload"
      :collapse="true"
    >
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'chart-line']" class="b-mr-10" />
          {{ $t('$shop_compareShop_16') }}
        </div>
      </template>
      <template #content>
        <template v-if="!showNoData">
          <div class="chart-title">{{ $t('$shop_compareShop_9') }}</div>
          <div
            :id="chartId + 'line'"
            :style="{ height: height + 'px', minHeight: '400px' }"
          ></div>
          <div id="chartTable"></div>
        </template>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
      </template>
    </ChartFrame>

    <el-dialog-v2
      @keyup.enter="dialogShow = false"
      v-model="dialogShow"
      modal-class="nint-dialog"
      :modal="false"
      style="width: 600px"
      :show-close="true"
      top="30vh"
    >
      <template #header>
        <div class="dialog-title">{{ $t('$shop_compareShop_26') }}</div>
      </template>
      <div class="dialog-text">
        <p>{{ $t('$shop_compareShop_27') }}</p>
        <p>
          {{ $t('$shop_compareShop_28') }}
          <span class="colorRed">{{ $t('$shop_compareShop_29') }}</span>
          {{ $t('$shop_compareShop_30') }}
          <span class="colorRed">{{ $t('$shop_compareShop_32') }}</span>
          {{ $t('$shop_compareShop_33') }}
        </p>
        <p>{{ $t('$shop_compareShop_31') }}</p>
      </div>
      <template #footer>
        <el-button @click="dialogShow = false" class="active">
          {{ $t('$confirm') }}
        </el-button>
      </template>
    </el-dialog-v2>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted, nextTick, computed } from 'vue'
import { useRoute } from 'vue-router'

import dayjs from 'dayjs'
import $j from 'jquery'

import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import store from 'src/store/index.js'
import { useChart } from 'src/util/chart.js'
import { numFormat, addPercent } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'

import { symbolList } from 'src/pages/stat/component/lineSymbol.js'

import { init as initQuestionMark } from './question-mark.js'
export default {
  name: 'ChartTable',
  components: {
    ChartFrame
  },
  props: {
    data: {},
    category: {
      default: 'all'
    },
    searchedCid: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      showNoData: false,
      chartId: 'chartTable',
      height: 400,
      market: route.query.Cpage || 'rakuten',
      dialogShow: false
    })
    const isSimple = computed(() =>
      store.getters['example/getAllAuthPro']('StatSimpleController')
    )

    const { mergeOption, init, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'line',
        id: state.chartId + 'line',
        unitType: 'sales'
      })

    const option = {
      tooltip: {
        trigger: 'axis',
        // confine: true,
        axisPointer: {
          type: 'shadow',
          shadowStyle: {
            color: 'rgba(255, 189, 175, 0.5)'
          }
        },
        enterable: true,
        formatter: function (params) {
          for (let i = 1; i <= props.data.dates.length; i++) {
            triggerTableHideHighlight(i)
          }
          triggerTableHiglight(params[0]?.dataIndex + 1 || -1)
          const date = params[0]?.axisValue
          let returnStr = '<div class="bold">'
          returnStr += `<small> ${
            date.slice(0, 4) + '/' + date.slice(5, 7)
          } </small>  <span class="mbutton" onClick="jumpAllShopItems('${
            date.slice(0, 4) + '-' + date.slice(5, 7)
          }')">${$t('$shop_compareShop_34')}</span></br>`
          returnStr +=
            '<small>' +
            $t('$shop_compareShop_39') +
            ': ' +
            props.category +
            '</small>'
          returnStr += '<table>'
          returnStr += `<tr class="tooltipTr">
                                          <td></td>
                                          <td>${$t('$shop_compareShop_35')}</td>
                                          <td>${$t('$shop_compareShop_36')}</td>
                                          <td>${$t(
                                            '$shop_compareShop_37'
                                          )}<span style="vertical-align:middle;" class="question-mark" data-pop="${$t(
            '$shop_compareShop_38'
          )}"></span></td>`
          returnStr += '</tr>'
          for (let i = 0; i < params.length; i++) {
            returnStr += [
              '<tr class="tooltipTr">',
              '<td style="color:' + params[i].color + '">',
              `<span class="mlink" onClick="jumpShopItems('${
                params[i].data.platform_shop_code
              }', '${date.slice(0, 4) + '-' + date.slice(5, 7)}' )">${
                params[i].data.shop_title
              }</span>`,
              '</td>',
              `<td class=${params[i].data.value < 0 ? 'color-red' : ''}>`,
              numFormat(params[i].data.value / 1000) +
                ' ' +
                $t('$shop_compareShop_40'),
              '</td>',
              `<td class=${
                params[i].data.sales_growth < 0
                  ? 'color-red'
                  : params[i].data.sales_growth > 0
                  ? 'color-green'
                  : ''
              }>`,
              addPercent(numFormat(params[i].data.sales_growth * 100, 2)),
              '</td>',
              `<td class=${
                params[i].data.sales_max_diff < 0 ? 'color-red' : ''
              }>`,
              numFormat(params[i].data.sales_max_diff / 1000) +
                ' ' +
                $t('$shop_compareShop_40'),
              '</td>'
            ].join('')
            returnStr += '</tr>'
          }
          returnStr += '</div>'
          returnStr = `<div id="strategyCompare">${returnStr}</div>`
          setTimeout(() => {
            initQuestionMark()
          }, 100)
          return returnStr
        }
      },
      xAxis: { data: [] },
      series: []
    }

    function geneData() {
      const seriesData = []
      const xAxisData = []
      const list = props.data.list
      let xAxisHasGened = false
      list.forEach((item, index) => {
        const data = []
        item.trend.forEach((item2) => {
          data.push({
            value: item2.sales,
            platform_shop_code: item.platform_shop_code,
            shop_title: item.shop_title,
            sales_max_diff: item2.sales_max_diff,
            sales_growth: item2.sales_growth
          })
          if (!xAxisHasGened) {
            xAxisData.push(item2.date)
          }
        })

        xAxisHasGened = true
        seriesData.push({
          name: item.shop_title,
          data,
          itemColor: 'red',
          ...symbolList[index % 5]
        })
      })

      return {
        seriesData,
        xAxisData
      }
    }

    function geneChart() {
      const { seriesData, xAxisData } = geneData()
      option.series = seriesData
      option.xAxis.data = xAxisData
      mergeOption(option)

      const mergedOption = getOption()

      // mergedOption.series[option.series.length - 1].itemStyle = {
      //   // normal: { color: 'rgb(252, 164, 140)' }
      // }
      mergedOption.legend = {
        show: true,
        bottom: 10
      }
      mergedOption.grid.bottom = '50px'
      mergedOption.grid.right = 20
      mergedOption.yAxis = {
        ...mergedOption.yAxis,
        name: $t('$asinSalesUnit'),
        nameRotate: 90,
        nameLocation: 'middle',
        boundaryGap: false
      }
      setOption(mergedOption)
      init()
      const myChart = getMyChart()
      myChart.on('legendselectchanged', function (params) {
        geneTable()
      })

      geneTable()
    }

    function triggerHighlight(index) {
      const myChart = getMyChart()
      myChart.dispatchAction({
        type: 'showTip',
        seriesIndex: 0,
        dataIndex: index
      })
    }

    function triggerHideHighlight() {
      const myChart = getMyChart()
      // 隐藏 tooltip
      myChart.dispatchAction({ type: 'hideTip' })
      // 隐藏 axisPointer
      myChart.dispatchAction({
        type: 'updateAxisPointer',
        currTrigger: 'leave'
      })
    }

    function geneTable() {
      const dateArr = props.data.dates
      const chartTableData = props.data.list

      // 第一行年份
      const dateRow = {}
      // 第二行月份
      const dateRow2 = []
      dateArr.forEach((date) => {
        const YYYY = date.slice(0, 4)
        const MM = date.slice(5, 7)
        if (dateRow[YYYY]) {
          dateRow[YYYY] = dateRow[YYYY] + 1
        } else {
          dateRow[YYYY] = 1
        }
        dateRow2.push(MM)
      })

      let dateHtml = '<tr class="bg2"><td class="mylabel borderRight"></td>'
      Object.keys(dateRow)
        .sort()
        .forEach((key) => {
          dateHtml += `<td class="mylabel myTd noBoxShadow" style="text-align: left">${key}</td>`
          for (let i = 0; i < dateRow[key] - 1; i++) {
            dateHtml += '<td class="myTd noBoxShadow"></td>'
          }
        })
      dateHtml += '</tr>'

      dateHtml +=
        '<tr class="bg1"><td class="mylabel borderRight blue">月次</td>'
      dateRow2.forEach((month) => {
        dateHtml += `<td class="myTd dateLabel">${month}</td>`
      })

      if (
        Object.hasOwnProperty.call(props.data, 'rakuten_event_days') &&
        state.market === 'rakuten'
      ) {
        dateHtml += `<tr><td class="mylabel borderRight">${$t(
          '$shop_compareShop_41'
        )}<span class="question-mark" data-pop="${$t(
          '$shop_compareShop_42'
        )}"></span></td>`
        props.data.rakuten_event_days.forEach((item) => {
          dateHtml += `<td class="myTd">${numFormat(item.count)}</td>`
        })
        dateHtml += '</tr>'
      }

      let strategyHtml = ''
      const keyMap1 = [
        { label: $t('$shop_compareShop_43'), key: 'sales' },
        { label: $t('$shop_compareShop_44'), key: 'num' },
        { label: $t('$shop_compareShop_45'), key: 'hot_item_num' }
      ]
      const keyMap2 = {
        item_ad: {
          label: $t('$shop_compareShop_46'),
          keyMap: [
            { label: $t('$shop_compareShop_47'), key: 'web', value: '1-all' },
            {
              label: $t('$shop_compareShop_48'),
              key: 'mail',
              value: '3-email_1'
            }, // value 是用于topItemList 的参数值
            { label: $t('$shop_compareShop_49'), key: 'search', value: '2-cpc' }
          ]
        },
        shop_ad: {
          label: $t('$shop_compareShop_50'),
          keyMap: [
            { label: $t('$shop_compareShop_51'), key: 'web', value: '1-all' },
            {
              label: $t('$shop_compareShop_52'),
              key: 'mail',
              value: '3-email_1'
            }
          ]
        }
      }

      if (!isSimple.value) {
        keyMap2.item_ad.keyMap.pop()
      }
      const keyMap3 = [
        {
          label: $t('$shop_compareShop_53'),
          key: 'price_change_count',
          value: 'price'
        },
        {
          label: $t('$shop_compareShop_54'),
          key: 'title_change_count',
          value: 'title'
        },
        {
          label: $t('$shop_compareShop_55'),
          key: 'point_change_count',
          value: 'point'
        },
        {
          label: $t('$shop_compareShop_56'),
          key: 'new_item_count',
          value: 'rank'
        }
      ]

      const instance = getMyChart()
      const legend = instance.getModel().getComponent('legend').option.selected
      chartTableData.forEach((item) => {
        let isActiveFlag = false

        if (legend[item.shop_title] || legend[item.shop_title] === undefined) {
          isActiveFlag = true
        }
        if (!isActiveFlag) {
          return
        }
        strategyHtml += `<tr class="shopName"><td>${item.shop_title}</td>`
        for (let i = 0; i < dateRow2.length; i++) {
          strategyHtml += '<td class="myTd noBoxShadow"></td>'
        }

        strategyHtml += '</tr>'

        keyMap1.forEach((keyMap) => {
          let row = ''
          let exist = false
          item.trend.forEach((trendData) => {
            if (Object.hasOwnProperty.call(trendData, keyMap.key)) {
              exist = true
            }
            row += `<td class="myTd">${
              keyMap.key === 'sales'
                ? numFormat(trendData[keyMap.key] / 1000)
                : numFormat(trendData[keyMap.key])
            }</td>`
          })
          if (exist) {
            row =
              `<tr><td class="mylabel borderRight">${keyMap.label}</td>` +
              row +
              '</tr>'
          } else {
            row = ''
          }
          strategyHtml += row
        })

        Object.keys(keyMap2).forEach((key) => {
          strategyHtml += `<tr class="bg1"><td class="mylabel">${keyMap2[key].label}</td>`
          for (let i = 0; i < dateRow2.length; i++) {
            strategyHtml += '<td class="myTd noBoxShadow"></td>'
          }
          const tempKeyMap = keyMap2[key]
          tempKeyMap.keyMap.forEach((keyMap) => {
            let row = ''
            let exist = false
            item.trend.forEach((trendData) => {
              if (Object.hasOwnProperty.call(trendData[key], keyMap.key)) {
                exist = true
              }
              row += `<td class="myTd ${
                item.marketing_noticed * 1 ? '' : 'noAds'
              }"><span onclick="adsJump('${item.marketing_noticed}', '${
                trendData[key][keyMap.key]
              }','${key}','${item.platform_shop_code}','${keyMap.value}','${
                trendData.date
              }')" class="${
                trendData[key][keyMap.key] * 1 > 0 ? 'numHighlight' : ''
              }">${
                item.marketing_noticed * 1
                  ? numFormat(trendData[key][keyMap.key])
                  : $t('$shop_compareShop_57')
              }</span></td>`
            })
            if (exist) {
              row =
                `<tr><td class="mylabel borderRight label2">${keyMap.label}</td>` +
                row +
                '</tr>'
            } else {
              row = ''
            }
            strategyHtml += row
          })
        })

        keyMap3.forEach((keyMap) => {
          let row = ''
          let exist = false
          item.trend.forEach((trendData) => {
            if (Object.hasOwnProperty.call(trendData, keyMap.key)) {
              exist = true
            }
            row += `<td class="myTd ${
              item.marketing_noticed * 1 ? '' : 'noAds'
            }"><span onclick="trackJump('${item.marketing_noticed}','${
              trendData[keyMap.key]
            }','${item.platform_shop_code}','${keyMap.value}','${
              trendData.date
            }')" class="${
              trendData[keyMap.key] * 1 > 0 ? 'numHighlight' : ''
            }">${
              item.marketing_noticed * 1
                ? numFormat(trendData[keyMap.key])
                : $t('$shop_compareShop_57')
            }</span></td>`
          })
          if (exist) {
            row =
              `<tr><td class="mylabel borderRight">${keyMap.label}</td>` +
              row +
              '</tr>'
          } else {
            row = ''
          }
          strategyHtml += row
        })
      })
      strategyHtml =
        '<table style="table-layout: fixed">' +
        dateHtml +
        strategyHtml +
        '</table>'
      $j('#chartTable').html(strategyHtml)

      //   const xAxisModel = instance.getModel().getComponent('xAxis').axis

      const width =
        getMyChart()._dom.children[0].children[0].children[1].children[0].getBoundingClientRect()
          .width /
          props.data.dates.length -
        5
      $j('.myTd').width(width + 'px')

      if (Object.keys(dateRow).length >= 2) {
        const num = dateRow[Object.keys(dateRow).sort()[0]]
        for (let i = 0; i < $j('#chartTable').find('tr').length; i++) {
          if ($j('#chartTable').find('tr').eq(i).find('td').length > num + 1) {
            $j('#chartTable')
              .find('tr')
              .eq(i)
              .find('td')
              .eq(num)
              .addClass('borderRight')
          }
        }
      }

      $j('#chartTable tr .myTd').mouseover(function () {
        const num = $j(this).prevAll('td').length
        triggerTableHiglight(num)
        triggerTableRowHiglight($j(this))
        triggerHighlight(num - 1)
      })

      $j('#chartTable tr .myTd').mouseout(function () {
        const num = $j(this).prevAll('td').length
        triggerTableHideHighlight(num)
        triggerTableRowHideHighlight($j(this))
        triggerHideHighlight()
        // flag = true
      })

      $j('.shopName td').click(toggleShopInfo)
    }

    function triggerTableRowHiglight(dom) {
      dom.parent().addClass('clickRow2')
    }

    function triggerTableRowHideHighlight(dom) {
      dom.parent().removeClass('clickRow2')
    }

    function triggerTableHiglight(num) {
      for (let i = 0; i < $j('#chartTable').find('tr').length; i++) {
        $j('#chartTable')
          .find('tr')
          .eq(i)
          .find('td')
          .eq(num)
          .addClass('clickRow')
      }
    }

    function triggerTableHideHighlight(num) {
      for (let i = 0; i < $j('#chartTable').find('tr').length; i++) {
        $j('#chartTable')
          .find('tr')
          .eq(i)
          .find('td')
          .eq(num)
          .removeClass('clickRow')
      }
    }

    function toggleShopInfo() {
      const rowdiff = isSimple.value ? 1 : 0
      const nextAll = $j(this).parent().nextAll()
      for (let i = 0; i < 13 + rowdiff; i++) {
        nextAll.eq(i).toggle()
      }
      const html = '<div style="height:5px" mtype="expand"></div>'
      if (nextAll.eq(13 + rowdiff).attr('mtype') === 'expand') {
        nextAll.eq(13 + rowdiff).remove()
      } else {
        nextAll.eq(12 + rowdiff).after(html)
      }
    }

    onMounted(() => {
      if (!props.data) {
        state.showNoData = true
      } else {
        state.showNoData = false
        nextTick(() => {
          geneChart()
          initQuestionMark()
        })
      }
    })

    function emitDownload(type) {
      emit('download', type)
    }

    function mResize() {
      if (getMyChart()) {
        resize()
        setTimeout(() => {
          const width =
            getMyChart()._dom.children[0].children[0].children[1].children[0].getBoundingClientRect()
              .width /
              props.data.dates.length -
            5
          $j('.myTd').width(width + 'px')
        }, 100)
      }
    }

    function jumpAllShopItems(date) {
      const params = {
        Cpage: state.market,
        cid_path: props.searchedCid,
        date
      }

      const routeData = router.resolve({
        query: { ...params },
        name: 'shopItems'
      })
      window.open(routeData.href, '_blank')
    }
    window.jumpAllShopItems = jumpAllShopItems

    function jumpShopItems(shopId, date) {
      const params = {
        Cpage: state.market,
        cid_path: props.searchedCid,
        date,
        shops: JSON.stringify([shopId])
      }
      const routeData = router.resolve({
        query: { ...params },
        name: 'shopItems'
      })
      window.open(routeData.href, '_blank')
    }
    window.jumpShopItems = jumpShopItems

    function adsJump(noticed, data, type, shopId, adType, month) {
      if (!(noticed * 1)) {
        state.dialogShow = true
        return
      }
      if (data * 1 === 0) {
        return
      }
      month = month.slice(0, 4) + '-' + month.slice(5, 7)
      if (type === 'item_ad') {
        const params = {
          platform_shop_code: shopId,
          Cpage: state.market,
          date: month,
          cid_path: props.searchedCid,
          ad_type: adType
        }

        const routeData = router.resolve({
          query: { ...params },
          name: 'topItemList'
        })
        window.open(routeData.href, '_blank')
      }
      if (type === 'shop_ad') {
        const dateNow = new Date()
        let dateEnd = dayjs(
          new Date(month.slice(0, 4), month.slice(5, 7), 0)
        ).format('YYYY-MM-DD')
        if (dateNow.getMonth() * 1 + 1 === month.slice(5, 7) * 1) {
          dateEnd = dayjs(dateNow).format('YYYY-MM-DD')
        }
        const params = {
          platform_shop_code: shopId,
          Cpage: state.market,
          date: month + '-01',
          date_start: month + '-01',
          date_end: dateEnd,
          type: adType
        }

        const routeData = router.resolve({
          query: { ...params },
          name: 'analysisShopAd'
        })
        window.open(routeData.href, '_blank')
      }
    }
    window.adsJump = adsJump

    function trackJump(noticed, data, shopId, type, month) {
      if (!(noticed * 1)) {
        state.dialogShow = true
        return
      }
      if (data * 1 === 0) {
        return
      }

      const dateNow = new Date()
      let dateEnd = dayjs(
        new Date(month.slice(0, 4), month.slice(5, 7), 0)
      ).format('YYYY-MM-DD')
      console.log(dateNow.getFullYear())
      console.log(month.slice(0, 4))
      if (
        dateNow.getMonth() * 1 + 1 === month.slice(5, 7) * 1 &&
        dateNow.getFullYear() * 1 <= month.slice(0, 4) * 1
      ) {
        dateEnd = dayjs(dateNow).format('YYYY-MM-DD')
      }
      const params = {
        platform_shop_code: shopId,
        Cpage: state.market,
        cid_path: props.searchedCid,
        date_start: month + '-01',
        date_end: dateEnd,
        type
      }
      const routeData = router.resolve({
        query: { ...params },
        name: 'marketTrack'
      })
      window.open(routeData.href, '_blank')
    }
    window.trackJump = trackJump

    return {
      ...toRefs(state),
      mResize,
      emitDownload
    }
  }
}
</script>

<style>
.question-mark {
  background: url('../../../../assets/img/question-mark.png') no-repeat;
  cursor: pointer;
  display: inline-block;
  height: 22px;
  margin: 0 2px;
  vertical-align: bottom;
  width: 19px;
}

#strategyCompare {
  .tooltipTr {
    line-height: 14px;
  }

  .tooltipTr td {
    padding-left: 10px;
  }

  .bold {
    color: black;
    font-size: 12px;
    font-weight: 700;
  }

  .mbutton {
    background: white;
    border: 1px solid #7cb5ecba;
    color: #7cb5ecba;
    cursor: pointer;
    float: right;
  }

  .mlink {
    cursor: pointer;
    text-decoration: underline;
  }

  .color-red {
    color: #f47459;
  }

  .color-green {
    color: #5cb85c;
  }
}

#chartTable {
  background: #fafbfd;
  display: flex;
  flex-direction: row-reverse;
  border-radius: 0 0 8px 8px;
}

#chartTable table {
  border-collapse: collapse;
  border-spacing: 0;
}

#chartTable .shopName {
  background: #224996;
  color: #fff;
}

#chartTable .shopName td:first-child {
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
  line-height: 17px;
  padding-left: 8px;
}

#chartTable .myTd {
  box-shadow: 1px 0 #d7dbec;
  padding: 0;
  padding-right: 5px;
  text-align: right;
}

#chartTable .mylabel {
  color: #131523;
  font-size: 12px;
  font-weight: 900;
  line-height: 17px;

  /* padding-left: 5px; */
}

#chartTable .bg1 {
  background: #eff3fa;
}

#chartTable .bg2 {
  background: #e6e9f4;
}

#chartTable .label2 {
  padding-left: 15px;
}

#chartTable tr {
  height: 28px;
}

#chartTable td {
  vertical-align: middle;
}

#chartTable .borderRight {
  border-right: 1px solid #224996;
}

#chartTable .dateLabel {
  font-size: 16px;
  font-weight: 700;
  line-height: 23px;
}

#chartTable .clickRow {
  background: rgb(255 189 175 / 50%);
}

#chartTable .clickRow2 {
  background: #d5e8ff;
}

#chartTable .bg1 .noBoxShadow {
  box-shadow: none;
}

#chartTable .bg2 .noBoxShadow {
  box-shadow: none;
}

#chartTable .shopName .noBoxShadow {
  box-shadow: none;
}

#chartTable .bg1 .blue {
  color: #224996;
  font-size: 14px;
}

#chartTable tr .noAds {
  color: #d7dbec;
  cursor: pointer;
  font-size: 12px;
  text-align: left;
}

#chartTable .myTd .numHighlight {
  color: #224996;
  cursor: pointer;
  text-decoration: underline;
}
.colorRed {
  color: #f47459;
}
</style>
