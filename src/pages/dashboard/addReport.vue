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
      <BannerLayout>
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
      </BannerLayout>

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
import { reactive, toRefs, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'

import { Report } from './dashboard.js'

import { $t } from '@/boot/i18n'
import BannerLayout from '@/layouts/BannerLayout.vue'
import router from '@/router/index.js'
import store from '@/store/index.js'

// import titleTrackCondition from './titleTrack/titleTrackCondition.vue'

export default {
  components: { Report, BannerLayout },
  setup() {
    const route = useRoute()

    const getAllAuth = (auth) => {
      return store.getters['example/getAllAuth'](auth)
    }
    if (!getAllAuth('DashboardController') || route.query.Cpage === 'amazon') {
      router.push({ name: '404' })
    }
    const state = reactive({
      reportArr: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      reportList: [],

      market: route.query.Cpage || 'rakuten',
      reportTypeList: [],
      breadCrumb: [],
      activeId: '1'
    })

    const reportTypeList = computed(() => {
      return [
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
      ]
    })
    state.reportTypeList = reportTypeList

    const breadCrumb = computed(() => {
      return [
        { title: $t('$dashboard') },
        { title: $t('$dashboard_add_report') }
      ]
    })
    state.breadCrumb = breadCrumb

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
  border-left: 5px solid #0d54ac !important;
  color: #0d54ac;
}

.tagItem {
  border-left: 5px solid #0d54ac;
  padding: 0 15px;
}
</style>
