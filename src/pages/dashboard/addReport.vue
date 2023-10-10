<template>
  <el-row class="report-content">
    <el-col :span="4">
      <div class="report-check" style="position: sticky; top: 60px">
        <div
          v-for="(item, index) in reportTypeList"
          :label="item.type"
          :class="[activeId * 1 === item.type * 1 ? 'active' : '', 'tagItem']"
          :key="index"
          @click="scrollIntoView(item.type)"
        >
          {{ item.label }}
        </div>
      </div>
    </el-col>
    <el-col :span="20">
      <div class="stat-breadCrumb report-title">
        <template v-for="(item, index) in breadCrumb" :key="index">
          <span class="split" v-if="index !== 0">></span>
          <span
            :class="index === 0 ? 'shop-hover-underline' : ''"
            @click="index === 0 ? goTo('dashboard') : ''"
          >
            {{ item.title }}
          </span>
        </template>
      </div>
      <div>
        <Report
          :reportType="item.reportType"
          :fakeDateType="item.fakeDateType"
          v-for="item in reportList"
          :key="item.reportType"
          :isMain="false"
          class="q-mb-md"
          :id="item.id"
        ></Report>
      </div>
    </el-col>
  </el-row>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import store from 'src/store/index.js'

import { Report } from './dashboard.js'

// import titleTrackCondition from './titleTrack/titleTrackCondition.vue'
export default {
  components: { Report },
  setup() {
    const route = useRoute()
    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    if (getAllAuthPro('TopInvisible') || route.query.Cpage === 'amazon') {
      router.push({ name: '404' })
    }
    const state = reactive({
      reportArr: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      reportList: [],

      market: route.query.Cpage || 'rakuten',
      reportTypeList: [
        { label: $t('$dashboard_report_1'), type: 1 },
        { label: $t('$dashboard_report_2'), type: 2 },
        { label: $t('$dashboard_report_3'), type: 3 },
        { label: $t('$dashboard_report_4'), type: 4 },
        { label: $t('$dashboard_report_5'), type: 5 },
        { label: $t('$dashboard_report_6'), type: 6 },
        { label: $t('$dashboard_report_10'), type: 7 },
        { label: $t('$dashboard_report_9'), type: 8 },
        { label: $t('$dashboard_report_11'), type: 9 },
        { label: $t('$dashboard_report_12'), type: 10 },
        { label: $t('$dashboard_report_13'), type: 11 }
      ],
      breadCrumb: [
        { title: $t('$dashboard') },
        { title: $t('$dashboard_add_report') }
      ],
      activeId: '1'
    })

    function goTo(path) {
      router.push({ name: path, Cpage: state.market })
    }
    function getReport() {
      state.reportArr.sort(function (a, b) {
        return a - b
      })
      state.reportList = []
      state.reportArr.forEach((item) => {
        const obj = {
          reportType: item,
          fakeDateType: '',
          id: item
        }
        if (item === 3 || item === 1) {
          state.reportList.push({
            reportType: item,
            fakeDateType: 'month',
            id: item
          })

          state.reportList.push({
            reportType: item,
            fakeDateType: 'day'
          })
        } else {
          state.reportList.push(obj)
        }
      })
    }
    getReport()

    function scrollIntoView(id) {
      state.activeId = id
      document.getElementById(id).scrollIntoView()
    }
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0]
      if (entry.isIntersecting) {
        state.activeId = entry.target.id
      }
    })
    onMounted(() => {
      state.reportTypeList.forEach((item) => {
        observer.observe(document.getElementById(item.type))
      })
    })
    return {
      ...toRefs(state),
      goTo,
      getReport,
      scrollIntoView
    }
  }
}
</script>
<style scoped lang="scss">
.active {
  color: rgb(13, 84, 172);
  border-left: 5px solid rgb(13, 84, 172) !important;
}
.tagItem {
  padding: 0 15px;
  border-left: 5px solid rgba(13, 84, 172, 0);
}
</style>
