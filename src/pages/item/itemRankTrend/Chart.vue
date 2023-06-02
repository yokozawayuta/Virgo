<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="mResize" @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-line"></q-icon>
          {{ $t('$splineChart') }}
        </div>
      </template>
      <template #content>
        <template v-if="!showNoData">HERE</template>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
// refer to shop > shopCompare > shopTrend > Chart.vue
import { defineComponent, reactive, toRefs, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useChart } from 'src/util/chart.js'
import ChartFrame from 'src/components/ChartFrame'

export default defineComponent({
  name: '',
  components: {
    ChartFrame
  },
  props: {
    data: {},
    type: {} // month day
  },
  emits: ['download'],
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query.Cpage || 'rakuten',
      showNoData: false,
      chartId: props.type === 'month' ? 'month' : 'day'
    })

    // Read chart.js
    const { resize, getMyChart } = useChart({
      type: 'line',
      id: state.chartId + 'line',
      unitType: 'sales'
    })

    onMounted(() => {
      if (!props.data) {
        state.showNoData = true
      } else {
        state.showNoData = false
        nextTick(() => {})
      }
    })

    const mResize = () => {
      if (getMyChart()) {
        resize()
      }
    }
    const emitDownload = (type) => {
      emit('download', type)
    }

    return {
      mResize,
      emitDownload,
      ...toRefs(state)
    }
  }
})
</script>
