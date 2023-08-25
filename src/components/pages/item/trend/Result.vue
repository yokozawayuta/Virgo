<template>
  <ResultFrame>
    <ChartFrame
      chartId="mainTrendChartId"
      @resize="chartResize"
      :collapse="true"
    >
      <template #title>
        <font-awesome-icon :icon="['fas', 'chart-line']" class="b-mr-10" />
        {{ $t('$scale_bar4') }}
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
            :chartId="mainChartId"
            :resultState="resultState"
            ref="salesChart"
          />
          <RankingChart
            :chartId="mainChartId"
            :resultState="resultState"
            ref="rankingChart"
            v-if="initialMarket !== 'amazon'"
          />
        </div>
      </template>
    </ChartFrame>
    <div class="q-mt-md">
      <ChartFrame chartId="mainTrendChartId2" :resize="resize" :collapse="true">
        <template #title>
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ $t('$trend_table6') }}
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
            <ItemList :resultState="resultStateRev" :isLoading="isLoading" />
          </div>
        </template>
      </ChartFrame>
    </div>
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
import RankingChart from 'src/components/pages/item/trend/partials/RankingChart.vue'
import SalesChart from 'src/components/pages/item/trend/partials/SalesChart.vue'

export default defineComponent({
  components: {
    ResultFrame,
    ChartFrame,
    ItemList,
    SalesChart,
    RankingChart,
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

    const salesChart = ref(null)
    const rankingChart = ref(null)

    const chartResize = () => {
      salesChart.value?.resize()
      rankingChart.value?.resize()
    }

    const mainChartId = computed(() => `trend-result-${props.reportType}`)

    const emitDownload = (type) => {
      emit('download', type)
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    return {
      resize,
      mainChartId,
      getAllAuthPro,
      emitDownload,
      chartResize,
      initialMarket,
      salesChart,
      rankingChart
    }
  }
})
</script>
