<template>
  <div class="main-container" v-loading2="reportsLoading">
    <el-row class="b-align-center b-justify-end q-mt-md q-mb-md">
      <template v-if="!noReports">
        <span class="bold-font">{{ $t('$dashboard_index_1') }}</span>
        <Tooltip :msg="$t('$dashboard_index_2')"></Tooltip>

        <div class="switch-btn" @click="switchBtn">
          <div class="switch-btn-row" :style="{ marginLeft: marketLeftPX }">
            <div>ON</div>
            <div>xx</div>
            <div>OFF</div>
          </div>
        </div>
      </template>
      <NButton
        colorType="orange"
        @click="() => linkTo('addchart')"
        class="q-ml-md"
      >
        {{ $t('$dashboard_add_report') }}
      </NButton>
    </el-row>

    <div v-if="!noReports">
      <grid-layout
        :layout="layoutData"
        :col-num="layoutConfig.collomn"
        :maxRows="layoutConfig.maxRows"
        :row-height="layoutConfig.rowHeight"
        :is-draggable="layoutConfig.isDragable"
        :is-resizable="layoutConfig.isResizeable"
        :is-mirrored="layoutConfig.isMirrored"
        :verticalCompact="layoutConfig.vertical"
        :margin="layoutConfig.margin"
        :use-css-transforms="layoutConfig.useCss"
      >
        <grid-item
          v-for="item in reports"
          :x="layoutDataMap.get(item.reportId).x"
          :y="layoutDataMap.get(item.reportId).y"
          :w="layoutDataMap.get(item.reportId).w"
          :h="layoutDataMap.get(item.reportId).h"
          :i="layoutDataMap.get(item.reportId).i"
          :key="layoutDataMap.get(item.reportId).i"
          :minW="6"
          :minH="4"
          @resized="resizedEvent"
          drag-allow-from=".report-frame"
        >
          <div style="height: 100%">
            <Report
              :key="item.reportId"
              :reportId="item.reportId"
              :reportType="item.reportType"
              :reportTitle="item.reportTitle"
              :isMain="true"
              @refresh="(info) => handleRefresh(info)"
              :ref="
                (el) => {
                  reportDom.set(item.reportId, el)
                }
              "
              style="height: 100%; width: 100%"
            />
          </div>
        </grid-item>
      </grid-layout>
    </div>

    <div v-if="noReports" class="b-flex b-justify-center">
      <div class="no-report-info">
        <strong>{{ $t('$dashboard_index_3') }}</strong>
        <br />
        <strong>
          {{ $t('$dashboard_index_4') }}
        </strong>
        <br />
        <br />
        <strong>
          {{ $t('$dashboard_index_5') }}
        </strong>
        <br />
        <br />
        <strong>{{ $t('$dashboard_index_6') }}</strong>
        <br />
        <strong>
          <a
            href="https://www.nint.jp/cs-support/ja/knowledge/dashboard"
            target="_blank"
          >
            https://www.nint.jp/cs-support/ja/knowledge/dashboard
          </a>
        </strong>
      </div>
    </div>
  </div>
</template>
<script>
import { reactive, toRefs, computed, ref, nextTick, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import {
  setDashboardLayout,
  listReport as listReportApi
} from 'src/api/dashboard.js'
import store from 'src/store/index.js'

import { Tooltip, NButton } from 'src/components/index.js'

import Report from './Report'
export default {
  name: 'Index',
  components: {
    Report,
    Tooltip,
    NButton
  },
  setup() {
    const router = useRouter()
    const route = useRoute()
    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    if (getAllAuthPro('TopInvisible') || route.query.Cpage === 'amazon') {
      router.push({ name: '404' })
    }
    const reports = ref([])
    const editable = ref(false)
    const noReports = ref(false)
    const reportsLoading = ref(true)
    // switchBtn
    const marketLeftPX = ref('-84px')
    function switchBtn() {
      if (editable.value) {
        marketLeftPX.value = '-84px'
        editable.value = false
        layoutState.layoutConfig.isResizeable = false
        layoutState.layoutConfig.isDragable = false
        recordLayout()
      } else {
        marketLeftPX.value = '0'
        editable.value = true
        layoutState.layoutConfig.isResizeable = true
        layoutState.layoutConfig.isDragable = true
      }
    }
    // switchBtn

    async function listReport() {
      reports.value = []
      try {
        const res = await listReportApi()
        const { code, data = {} } = res.data || {}
        if (code === 20000 && data?.reports?.length > 0) {
          data.reports.forEach((item) => {
            const obj = {
              reportType: item.report_type * 1,
              reportId: item.report_id,
              reportTitle: item.report_title
            }
            reports.value.push(obj)
          })
          // TODO: 消すこと必須 mockように入れているだけ
          const mockObj = {
            reportType: 9,
            reportId: 3242,
            reportTitle: 'ショップ分析'
          }
          reports.value.push(mockObj)
          const mockShopObj = {
            reportType: 10,
            reportId: 32434,
            reportTitle: 'AIショップレポート'
          }
          reports.value.push(mockShopObj)
          const mockOtemObj = {
            reportType: 11,
            reportId: 324222,
            reportTitle: 'AI商品レポート'
          }
          reports.value.push(mockOtemObj)
          // ここまでを削除必須
        } else if (data?.reports?.length === 0) {
          noReports.value = true
        }
        layoutState.layoutData = JSON.parse(data.layout) || []
        const reportsId = reports.value.map((item) => item.reportId)
        layoutState.layoutData = layoutState.layoutData.filter((item) => {
          return reportsId.includes(item.i)
        })
      } catch (error) {
        reportsLoading.value = false
        layoutState.layoutData = []
      }

      geneLayoutData()

      reportsLoading.value = false
    }

    function deleteReport(reportId) {
      layoutState.layoutDataLoaded = false

      deleteGridItem(reportId)

      const index = reports.value.map((item) => item.reportId).indexOf(reportId)
      reports.value.splice(index, 1)
      nextTick(() => {
        layoutState.layoutDataLoaded = true
        if (reports.value.length === 0) {
          noReports.value = true
        }

        recordLayout()
      })
    }

    function copyReport(reportId, reportType, reportTitle) {
      const obj = {
        reportType,
        reportId,
        reportTitle
      }
      reports.value.push(obj)
      geneLayoutData()
    }

    function handleRefresh(info) {
      if (info.type === 'delete') {
        deleteReport(info.reportId)
      } else {
        copyReport(info.reportId, info.reportType, info.reportTitle)
      }

      setTimeout(() => {
        document.getElementsByClassName('vue-grid-layout')[0].style.height =
          '10px'
      }, 300)
    }

    function linkTo(routeName) {
      router.push({ name: routeName, Cpage: route.query?.Cpage || 'rakuten' })
    }

    // 缩放效果 start
    const layoutState = reactive({
      layoutData: [],
      layoutConfig: {
        collomn: 12, // 网格的列数，默认为12
        rowsHeight: 30, // 每行的高度，默认150
        maxRows: 300, // 网格最大行数
        isDragable: false, // 是否可拖拽
        isResizeable: false, // 是否可改变大小
        isMirrored: false, // RTL/LTR 的转换 Boolean      非必填 默认为false
        vertical: true, // 垂直方向上 是否应该紧凑布局 Boolean 非必填 默认为true
        margin: [10, 10], // 网格之间的边距
        useCss: true // 是否使用css的transforms来排版 非必填 为false时 使用后采用定位方式来布局 默认为true
      },
      layoutDataLoaded: false,
      reportDom: new Map()
    })

    const layoutDataMap = computed(() => {
      const result = new Map()
      layoutState.layoutData.forEach((item) => {
        result.set(item.i, item)
      })
      return result
    })

    function geneLayoutData() {
      layoutState.layoutDataLoaded = false
      const exlayoutDataReportArray = layoutState.layoutData.map(
        (item) => item.i
      )
      const nolayoutItem = []
      let max = 0
      layoutState.layoutData.forEach((item) => {
        if (item.y + item.h > max) {
          max = item.y + item.h
        }
      })

      reports.value.forEach((item) => {
        // insertDefaultGridItem(rowIndex, item.id)
        // rowIndex = rowIndex + 4
        if (exlayoutDataReportArray.indexOf(item.reportId) === -1) {
          nolayoutItem.push(item.reportId)
        }
      })

      nolayoutItem.forEach((item) => {
        insertDefaultGridItem(max, item)
        max = max + 4
      })

      nextTick(() => {
        layoutState.layoutDataLoaded = true

        if (nolayoutItem.length > 0) {
          recordLayout()
        }
      })
    }

    function insertDefaultGridItem(rowIndex, reportId) {
      const gridItemConfig = {
        x: 0,
        y: rowIndex,
        w: 24,
        h: 4,
        i: reportId
      }
      layoutState.layoutData.push(gridItemConfig)
    }

    function deleteGridItem(reportId) {
      const index = layoutState.layoutData
        .map((item) => item.i)
        .indexOf(reportId)
      layoutState.layoutData.splice(index, 1)
      layoutState.reportDom.delete(reportId)
    }

    // 该元素放大缩小结束的事件
    function resizedEvent(index, newH, newW, newHPx, newWPx) {
      const item = layoutState.reportDom.get(index)
      if (item?.resize) {
        item.resize()
      }
    }

    function recordLayout() {
      setDashboardLayout({
        layout: JSON.stringify(layoutState.layoutData)
      })
    }

    // 缩放效果end

    onMounted(() => {
      listReport()
    })
    return {
      reports,
      editable,
      marketLeftPX,
      noReports,
      reportsLoading,
      ...toRefs(layoutState),
      layoutDataMap,
      resizedEvent,
      recordLayout,
      handleRefresh,
      linkTo,
      switchBtn
    }
  }
}
</script>
<style lang="scss" scoped>
.switch-btn {
  border: 1px solid #ccc;
  border-radius: 4px;
  overflow: hidden;
  width: 170px;

  &:hover {
    cursor: pointer;
  }

  .switch-btn-row {
    height: 100%;
    transition: margin-left 0.5s;
    width: 252px;

    div {
      color: #fff;
      display: inline-block;
      height: 100%;
      line-height: 33px;
      text-align: center;
      width: 84px;
    }

    div:first-child {
      background: #5cb85c;
    }

    div:nth-child(2) {
      background: #fff;
    }

    div:nth-child(3) {
      background: #5bc0de;
    }
  }
}

.bold-font {
  font-weight: bold;
}

.no-report-info {
  background: #ddd;
  border-radius: 4px;
  box-shadow: 0 4px 8px rgb(0 0 0 / 20%);
  padding: 80px 0;
  text-align: center;
  width: 70%;

  strong {
    font-size: 20px;

    a:hover {
      text-decoration: underline;
    }
  }
}
</style>
