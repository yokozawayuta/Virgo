<template>
  <div class="main-box">
    <div class="shop-breadCrumb1">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0">></span>
        <span>
          {{ item.title }}
        </span>
      </template>
    </div>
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
      <div v-loading="loading">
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
import { computed, reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import { getCompetitionMonthData } from 'src/api/dashboard'
import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import { getDateArray } from 'src/util'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import DateRange from 'src/components/DateRange'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'
import NRadio from 'src/components/form/NRadio.vue'

import Chart from './Chart.vue'

export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    NButton,
    DateRange,
    NRadio,
    Chart
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      dateStart: '',
      breadCrumb: [
        { title: $t('$Dashboard') },
        { title: $t('$dashboard_report_3') },
        { title: $t('$dashboard_grow_title8') },
        { title: route.query.category_title }
      ],
      chartKey: 0,
      dateEnd: '',
      result: null,
      cidLevel: '',
      loading: false,
      monthOption: [],
      searchCategory: '',
      levelList: [],
      categoryNameList: [
        $t('$shop_detail_48'),
        $t('$shop_detail_49'),
        $t('$shop_detail_50'),
        $t('$shop_detail_51'),
        $t('$shop_detail_52')
      ]
    })
    state.monthOption = computed(() => {
      let arr = []
      if (route.query?.date_range === 'last3m') {
        arr = getDateArray(3, 'month', 32)
      } else if (route.query?.date_range === 'last6m') {
        arr = getDateArray(6, 'month', 32)
      } else if (route.query?.date_range === 'last12m') {
        arr = getDateArray(12, 'month', 32)
      } else {
        arr = getDateArray(14, 'month', 32)
      }
      return arr.reverse()
    })
    if (
      new Date(route.query?.date).getTime() >
        new Date(state.monthOption[state.monthOption.length - 1]).getTime() ||
      new Date(route.query?.date).getTime() <
        new Date(state.monthOption[0]).getTime()
    ) {
      state.dateStart = state.dateEnd =
        state.monthOption[state.monthOption.length - 1]
    } else {
      state.dateStart = state.dateEnd = route.query?.date
    }
    state.levelList = computed(() => {
      const arr = []
      if (route.query?.cid_level > 0) {
        for (let i = 0; i < route.query?.cid_level; i++) {
          arr.push({ value: i + 1, label: state.categoryNameList[i] })
        }
      }
      return arr
    })
    state.cidLevel = route.query?.cid_level * 1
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
            state.searchCategory = res.data.data.summary.category_title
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
    getData()
    function goToItem(cidPath, shopCode) {
      router.push({
        name: 'shopCompetitionItem',
        query: {
          Cpage: route.query.Cpage || 'rakuten',
          cid_path: encodeURIComponent(cidPath),
          shops: encodeURIComponent(JSON.stringify([shopCode])),
          shopList: encodeURIComponent(JSON.stringify(state.result.shops)),
          date: state.dateEnd,
          date_range: route.query?.date_range,
          report_id: route.query.report_id,
          category_title: route.query.category_title,
          cid_level: route.query.cid_level
        }
      })
    }
    return {
      ...toRefs(state),
      getData,
      handleDownload,
      goToItem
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
</style>
