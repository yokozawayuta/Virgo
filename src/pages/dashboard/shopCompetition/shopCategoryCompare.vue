<template>
  <BannerLayout>
    <div class="shop-breadCrumb1">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0">></span>
        <span>
          {{ item.title }}
        </span>
      </template>
      <div style="margin-left: 5px; margin-top: 5px">
        {{ $t('$selectAlgorithm') }}:
        {{ getCalculationName(market, getDashboardDefaultValue(market)) }}
      </div>
    </div>
  </BannerLayout>

  <div class="main-box">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form label-width="120px" label-position="left" class="shop-form">
        <el-form-item :label="$t('$shop_compareShop_13')">
          <DateRange
            class="dashboard-category"
            v-model:startMonth="dateStart"
            v-model:endMonth="dateEnd"
            :monthArr="monthOption"
          />
        </el-form-item>
        <el-form-item :label="$t('$shop_detail_47')">
          <NRadio v-model="cidLevel" :dataList="levelList"></NRadio>
        </el-form-item>
        <div class="b-flex">
          <NButton colorType="blue" @click="getData">
            {{ $t('$shop_compareShop_15') }}
          </NButton>
        </div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <div v-loading2="loading">
        <Chart
          :dateStart="dateStart"
          :dateEnd="dateEnd"
          :data="result"
          :searchCategory="searchCategory"
          @next="searchNext"
          :key="chartKey"
          @download="handleDownload"
          @goToItem="goToItem"
        ></Chart>
      </div>
    </ResultFrame>
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import Chart from './Chart.vue'

import { getCompetitionMonthData, getReportConfig } from '@/api/dashboard'
import { $t } from '@/boot/i18n'
import ConditionFrame from '@/components/ConditionFrame'
import DateRange from '@/components/DateRange'
import NButton from '@/components/NButton'
import ResultFrame from '@/components/ResultFrame'
import NRadio from '@/components/form/NRadio.vue'
import BannerLayout from '@/layouts/BannerLayout.vue'
import router from '@/router/index.js'
import { getDateArray } from '@/util'
import {
  getCalculationName,
  getDashboardDefaultValue
} from '@/util/calculation.js'
import { NDownLoad } from '@/util/download'

export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    NButton,
    DateRange,
    NRadio,
    Chart,
    BannerLayout
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      breadCrumb: [
        { title: $t('$Dashboard') },
        { title: $t('$dashboard_report_3') },
        { title: $t('$dashboard_grow_title8') },
        { title: '' }
      ],
      dateStart: '',
      chartKey: 0,
      dateEnd: '',
      result: null,
      cid_level: 0,
      cidLevel: '',
      levelList: [],
      loading: false,
      monthOption: [],
      searchCategory: '',
      date_range: '',
      categoryNameList: [
        $t('$shop_detail_48'),
        $t('$shop_detail_49'),
        $t('$shop_detail_50'),
        $t('$shop_detail_51'),
        $t('$shop_detail_52')
      ],
      market: route.query.reportmarket
    })
    function getData() {
      state.loading = true
      const params = {
        report_id: route.query?.report_id || 'rakuten',
        date_start: state.dateStart,
        date_end: state.dateEnd,
        cid_level: state.cidLevel
      }
      getCompetitionMonthData(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.chartKey++
            state.result = res.data.data
          } else {
            state.result = []
          }
        })
        .catch(() => {})
        .finally(() => {
          state.loading = false
        })
    }

    function handleDownload(type) {
      const params = {
        report_id: route.query?.report_id || 'rakuten',
        date_start: state.dateStart,
        date_end: state.dateEnd,
        cid_level: state.cidLevel,
        dl_type: type
      }
      NDownLoad(params, '/dashboard/get-competition-month-data', type)
    }
    async function init() {
      const param = {
        report_id: route.query.report_id,
        report_type: 3
      }
      const res = await getReportConfig(param)
      state.date_range = res.data.data.date_range
      state.cid_level = res.data.data.cid_level
      state.cidLevel = state.cid_level * 1
      state.levelList = []
      for (let i = 0; i < state.cid_level; i++) {
        state.levelList.push({ value: i + 1, label: state.categoryNameList[i] })
      }
      if (state.date_range === 'last3m') {
        state.monthOption = getDateArray(3, 'month', 32).reverse()
      } else if (state.date_range === 'last6m') {
        state.monthOption = getDateArray(6, 'month', 32).reverse()
      } else if (state.date_range === 'last13m') {
        state.monthOption = getDateArray(13, 'month', 32).reverse()
      }
      if (
        new Date(route.query?.date).getTime() >
          new Date(state.monthOption[state.monthOption.length - 1]).getTime() ||
        new Date(route.query?.date).getTime() <
          new Date(state.monthOption[0]).getTime()
      ) {
        state.dateStart = state.dateEnd = state.monthOption[0]
      } else {
        state.dateStart = state.dateEnd = route.query?.date
      }
      state.searchCategory = res.data.data.category_title
      state.breadCrumb[3].title = res.data.data.category_title
      getData()
    }
    init()
    function goToItem(cidPath, shopCode) {
      router.push({
        name: 'shopCompetitionItem',
        query: {
          Cpage: route.query.Cpage || 'rakuten',
          cid_path: encodeURIComponent(cidPath),
          shops: encodeURIComponent(JSON.stringify([shopCode])),
          date: state.dateEnd,
          report_id: route.query.report_id,
          calculation: getDashboardDefaultValue(route.query.reportmarket)
        }
      })
    }
    return {
      ...toRefs(state),
      getData,
      handleDownload,
      goToItem,
      getDashboardDefaultValue,
      getCalculationName
    }
  }
}
</script>
<style lang="scss" scoped>
.dashboard-category {
  :deep(.el-select) {
    width: 100px;
  }
}

.main-box {
  background: #fff;
  border: 1px solid transparent;
  margin-bottom: 40px;
  padding: 0 20px 20px;
}
</style>
