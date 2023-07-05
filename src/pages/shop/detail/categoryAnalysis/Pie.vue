<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-pie"></q-icon>
          {{ $t('$shop_detail_43') }}
        </div>
      </template>
      <template #content>
        <template v-if="Object.keys(data).length > 0">
          <PieChart
            :data="data"
            showType="sales"
            ref="salesRef"
            @search="emitSearch"
            :key="chartKey"
          ></PieChart>
          <PieChart
            :data="data"
            showType="hot_item_num"
            ref="hotItemNumRef"
            @search="emitSearch"
            v-if="market !== 'amazon'"
            :key="chartKey"
          ></PieChart>
        </template>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, watch } from 'vue'
import { useRoute } from 'vue-router'

import ChartFrame from 'src/components/ChartFrame'

import PieChart from './PieChart'

export default {
  name: 'Pie',
  components: {
    ChartFrame,
    PieChart
  },
  props: {
    data: {}
  },
  emits: ['download', 'search'],
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      chartId: 'pie',
      salesRef: null,
      hotItemNumRef: null,
      market: route.query?.Cpage || 'rakuten',
      chartKey: 0
    })

    function emitDownload(type) {
      emit('download', type)
    }

    function resize() {
      state.salesRef?.resize()
      state.hotItemNumRef?.resize()
    }

    function emitSearch(params) {
      emit('search', params)
    }

    watch(
      () => props.data,
      () => {
        state.chartKey++
      },
      { deep: true }
    )
    return {
      ...toRefs(state),
      resize,
      emitDownload,
      emitSearch
    }
  }
}
</script>
<style scoped lang="scss"></style>
