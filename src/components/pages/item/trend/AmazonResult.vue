<template>
  <ResultFrame>
    <div class="b-flex stat-tab-content">
      <span
        :class="isGroup ? 'stat-tab stat-tab-active' : 'stat-tab'"
        @click="changeTab(true)"
      >
        グループASIN比較
      </span>
      <a
        :class="!isGroup ? 'stat-tab stat-tab-active' : 'stat-tab'"
        @click="changeTab(false)"
      >
        子ASIN比較
      </a>
    </div>
    <ChartFrame chartId="mainTrendChartId" @resize="chartResize">
      <template #title>
        <div v-if="showType == 1">
          <font-awesome-icon :icon="['fas', 'chart-bar']" class="b-mr-10" />
          {{ $t('$scale_bar4') }}
        </div>
        <div v-else>
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ $t('$trend_table6') }}
        </div>
      </template>
      <template #btns>
        <div class="q-mr-xs" v-if="!getAllAuthPro('CsvDownloadForbidden')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-md" v-if="!getAllAuthPro('CsvDownloadForbidden')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('csv')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            CSV DL
          </NButton>
        </div>
      </template>
      <template #content>
        <div v-loading2="isLoading">
          <SalesChart
            v-if="showType == 1"
            :chartId="mainChartId"
            :resultState="resultState"
            ref="salesChart"
          />

          <ItemList
            v-else
            :resultState="resultStateRev"
            :isLoading="isLoading"
          />
        </div>
      </template>
    </ChartFrame>
  </ResultFrame>
</template>

<script>
import { computed, defineComponent, ref } from 'vue'
import { useRoute } from 'vue-router'

import store from 'src/store/index.js'

import ChartFrame from 'src/components/ChartFrame.vue'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'
import ItemList from 'src/components/pages/item/trend/partials/ItemList.vue'
import SalesChart from 'src/components/pages/item/trend/partials/SalesChart.vue'

export default defineComponent({
  components: {
    ResultFrame,
    ChartFrame,
    SalesChart,
    ItemList,
    NButton
  },
  props: {
    isLoading: {
      type: Boolean
    },
    reportType: {
      type: Number
    },
    resultState: {
      require: true
    }
  },
  computed: {
    resultStateRev() {
      return this.resultState.slice().reverse() // Create a shallow copy and reverse it
    }
  },
  emits: ['download'],
  setup(props, { emit }) {
    const route = useRoute()
    const resize = () => {
      //
    }
    const initialMarket = route.query?.Cpage || 'rakuten'
    const isGroup = ref(route.query?.is_group || false)
    const salesChart = ref(null)
    const rankingChart = ref(null)

    const chartResize = () => {
      salesChart.value?.resize()
      rankingChart.value?.resize()
    }

    const mainChartId = computed(() => `trend-result-${props.reportType}`)
    const showType = computed(() => props.reportType)

    const emitDownload = (type) => {
      emit('download', type)
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }
    function changeTab(flag) {
      isGroup.value = flag
      emit('getResult', flag)
    }

    return {
      resize,
      mainChartId,
      showType,
      getAllAuthPro,
      emitDownload,
      chartResize,
      initialMarket,
      salesChart,
      rankingChart,
      isGroup,
      changeTab
    }
  }
})
</script>
