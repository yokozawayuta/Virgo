<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="mResize" @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-line"></q-icon>
          曲線グラフ
        </div>
      </template>
      <template #content>
        <template v-if="!showNoData">
          <div class="chart-title">売上指数（千円）</div>
          <div
            :id="chartId + 'line'"
            :style="{ height: height + 'px', minHeight: '400px' }"
          ></div>
          <div id="chartTable"></div>
        </template>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
      </template>
    </ChartFrame>

     <NDialog
      v-model="dialogShow"
      style="width: 360px"
      :show-close="false"
      top="30vh"
    >
      <template #header>
        <div class="dialog-title">アクセス権限がありません!</div>
      </template>
      <div class="dialog-text">
        <p>このショップに広告分析の権限がありません</p>
        <p>ショップ分析の<span class="colorRed">「広告・施策状況」</span>タブページにて<span class="colorRed">「アクセス権限」</span>をクリックし権限の開放をしてください。</p>
        <p>権限の開放が出来ない場合は担当営業にご連絡ください。</p>
        <div class="dialog-footer" style="margin-bottom: 1.75em">
          <NButton
            colorType="orange"
            style="width: 120px; color: black"
            @click="dialogShow=false"
            class="q-ml-md"
          >
            OK
          </NButton>
        </div>
      </div>
    </NDialog>
  </div>
</template>
<script>
import ChartFrame from 'src/components/ChartFrame'
import { reactive, toRefs, onMounted, nextTick, computed } from 'vue'
import { numFormat, addPercent } from 'src/util/numFormat.js'
import { useChart } from 'src/util/chart.js'
import { useRoute } from 'vue-router'
import store from 'src/store/index.js'
import $j from 'jquery'
import { init as initQuestionMark } from './question-mark.js'
import dayjs from 'dayjs'
import router from 'src/router/index.js'
import NDialog from 'src/components/NDialog'
import NButton from 'src/components/NButton'
export default {
  name: 'ChartTable',
  components: {
    ChartFrame,
    NDialog,
    NButton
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
      store.getters['example/getAuth']('StatSimpleController')
    )

    const { mergeOption, init, resize, getOption, setOption, getMyChart } = useChart({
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
          triggerTableHiglight((params[0]?.dataIndex + 1 || -1))
          const date = params[0]?.axisValue
          let returnStr = '<div class="bold">'
          returnStr += `<small> ${
            date.slice(0, 4) + '/' + date.slice(5, 7)
          } </small>  <span class="mbutton" onClick="jumpAllShopItems('${
            date.slice(0, 4) + '-' + date.slice(5, 7)
          }')">商品一覧へ</span></br>`
          returnStr += '<small>' + 'ジャンル: ' + props.category + '</small>'
          returnStr += '<table>'
          returnStr += `<tr class="tooltipTr">
                                          <td></td>
                                          <td>売上指数</td>
                                          <td>前年成長率</td>
                                          <td>売上差分<span style="vertical-align:middle;" class="question-mark" data-pop="最大値に対する売上差分"></span></td>`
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
              numFormat(params[i].data.value / 1000) + ' 千円',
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
              `<td class=${params[i].data.sales_max_diff < 0 ? 'color-red' : ''}>`,
              numFormat(params[i].data.sales_max_diff / 1000) + ' 千円',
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
      list.forEach((item) => {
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
          itemColor: 'red'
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

      mergedOption.series[option.series.length - 1].itemStyle = {
        normal: { color: '#7cb5ec80' }
      }
      mergedOption.legend = {
        show: true,
        y: 'bottom'
      }
      mergedOption.grid.bottom = '50px'
      mergedOption.grid.right = 0
      mergedOption.grid.left = '20%'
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

      dateHtml += '<tr class="bg1"><td class="mylabel borderRight blue">月次</td>'
      dateRow2.forEach((month) => {
        dateHtml += `<td class="myTd dateLabel">${month}</td>`
      })

      if (Object.hasOwnProperty.call(props.data, 'rakuten_event_days')) {
        dateHtml +=
          '<tr><td class="mylabel borderRight">楽天イベント日数<span class="question-mark" data-pop="楽天市場で開催された<br/>イベント全体の総数（重複を省く）"></span></td>'
        props.data.rakuten_event_days.forEach((item) => {
          dateHtml += `<td class="myTd">${numFormat(item.count)}</td>`
        })
        dateHtml += '</tr>'
      }

      let strategyHtml = ''
      const keyMap1 = [
        { label: '売上指数（千円）', key: 'sales' },
        { label: '売上個数（個）', key: 'num' },
        { label: 'ランク入り商品数（個）', key: 'hot_item_num' }
      ]
      const keyMap2 = {
        item_ad: {
          label: '商品広告（選択ジャンル）',
          keyMap: [
            { label: 'web広告', key: 'web', value: '1-all' },
            { label: 'メルマガ広告', key: 'mail', value: '3-email_1' }, // value 是用于topItemList 的参数值
            { label: 'サーチ広告', key: 'search', value: '2-cpc' }
          ]
        },
        shop_ad: {
          label: 'ショップ広告（ショップ全体）',
          keyMap: [
            { label: 'web広告', key: 'web', value: '1-all' },
            { label: 'メルマガ広告', key: 'mail', value: '3-email_1' }
          ]
        }
      }

      if (!isSimple.value) {
        keyMap2.item_ad.keyMap.pop()
      }
      const keyMap3 = [
        { label: '価格変更数', key: 'price_change_count', value: 'price' },
        { label: '商品名変更数', key: 'title_change_count', value: 'title' },
        { label: 'ポイント変更数', key: 'point_change_count', value: 'point' },
        { label: '新ランク入り商品数', key: 'new_item_count', value: 'rank' }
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
              `<tr><td class="mylabel borderRight">${keyMap.label}</td>` + row + '</tr>'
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
              }"><span onclick="adsJump('${item.marketing_noticed}', '${trendData[key][keyMap.key]}','${key}','${
                item.platform_shop_code
              }','${keyMap.value}','${trendData.date}')" class="${
                trendData[key][keyMap.key] * 1 > 0 ? 'numHighlight' : ''
              }">${
                item.marketing_noticed * 1
                  ? numFormat(trendData[key][keyMap.key])
                  : 'アクセス権限なし'
              }</span></td>`
            })
            if (exist) {
              row =
                `<tr><td class="mylabel borderRight label2">${keyMap.label}</td>` + row + '</tr>'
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
            }"><span onclick="trackJump('${item.marketing_noticed}','${trendData[keyMap.key]}','${
              item.platform_shop_code
            }','${keyMap.value}','${trendData.date}')" class="${
              trendData[keyMap.key] * 1 > 0 ? 'numHighlight' : ''
            }">${
              item.marketing_noticed * 1
                ? numFormat(trendData[keyMap.key])
                : 'アクセス権限なし'
            }</span></td>`
          })
          if (exist) {
            row =
              `<tr><td class="mylabel borderRight">${keyMap.label}</td>` + row + '</tr>'
          } else {
            row = ''
          }
          strategyHtml += row
        })
      })
      strategyHtml =
        '<table style="table-layout: fixed">' + dateHtml + strategyHtml + '</table>'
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
            $j('#chartTable').find('tr').eq(i).find('td').eq(num).addClass('borderRight')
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
        $j('#chartTable').find('tr').eq(i).find('td').eq(num).addClass('clickRow')
      }
    }

    function triggerTableHideHighlight(num) {
      for (let i = 0; i < $j('#chartTable').find('tr').length; i++) {
        $j('#chartTable').find('tr').eq(i).find('td').eq(num).removeClass('clickRow')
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
          ad_type: adType
        }

        const routeData = router.resolve({
          query: { ...params },
          name: 'topItemList'
        })
        window.open(routeData.href, '_blank')
      }
      if (type === 'shop_ad') {
        const params = {
          platform_shop_code: shopId,
          Cpage: state.market,
          date: month + '-01',
          type: adType
        }

        const routeData = router.resolve({
          query: { ...params },
          name: 'AnalysisShopAd'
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

      const params = {
        platform_shop_code: shopId,
        Cpage: state.market,
        cid_path: props.searchedCid,
        date_start: month + '-01',
        date_end: dayjs(new Date(month.slice(0, 4), month.slice(5, 7), 0)).format('YYYY-MM-DD'),
        type
      }
      const routeData = router.resolve({
        query: { ...params },
        name: 'track'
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
  display: inline-block;
  width: 19px;
  height: 22px;
  margin: 0 2px;
  background: url('../../../../assets/img/question-mark.png') no-repeat;
  cursor: pointer;
  vertical-align: bottom;
}
#strategyCompare {
  .tooltipTr {
    line-height: 14px;
  }
  .tooltipTr td {
    padding-left: 10px;
  }
  .bold {
    font-weight: 700;
    color: black;
    font-size: 12px;
  }
  .mbutton {
    background: white;
    color: #7cb5ecba;
    border: 1px solid #7cb5ecba;
    float: right;
    cursor: pointer;
  }
  .mlink {
    text-decoration: underline;
    cursor: pointer;
  }
  .color-red {
    color: #f47459;
  }
  .color-green {
    color: #5cb85c;
  }
}

#chartTable {
  display: flex;
  flex-direction: row-reverse;
  background: #fafbfd;
}

#chartTable table {
  border-collapse: collapse;
  border-spacing: 0;
}
#chartTable .shopName {
  background: #224996;
  color: #ffffff;
}
#chartTable .shopName td:first-child {
  font-weight: 700;
  font-size: 12px;
  line-height: 17px;
  padding-left: 8px;
  cursor: pointer;
}
#chartTable .myTd {
  text-align: right;
  padding: 0;
  padding-right: 5px;
  box-shadow: 1px 0px #d7dbec;
}
#chartTable .mylabel {
  font-weight: 900;
  font-size: 12px;
  line-height: 17px;
  color: #131523;
  padding-left: 5px;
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
  font-weight: 700;
  font-size: 16px;
  line-height: 23px;
}
#chartTable .clickRow {
  background: rgba(255, 189, 175, 0.5);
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
  font-size: 12px;
  color: #d7dbec;
  text-align: left;
  cursor: pointer;
}
#chartTable .myTd .numHighlight {
  color: #224996;
  text-decoration: underline;
  cursor: pointer;
}
</style>
