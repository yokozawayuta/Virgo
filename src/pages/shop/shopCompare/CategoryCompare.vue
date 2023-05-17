<template>
  <div>
    <ResultFrame>
      <ChartFrame>
        <template #title>
          <div class="title">
            <q-icon name="fas fa-chart-line"></q-icon>
             競合ジャンル   売上指数(千円)
          </div>
        </template>
        <template #content>
          <template v-if="!showNoData">
            <div class="chart-title">
              {{categoryTitle}}売上指数（{{result.total}}千円）
            </div>
            <div
              :id="chartId + 'bar'"
              :style="{ height: height + 'px', minHeight: '400px' }"
            ></div>
          </template>
          <div v-else class="showNoData">{{ $t('$noData') }}</div>
        </template>
      </ChartFrame>
    </ResultFrame>
  </div>
</template>

<script>
import { reactive, toRefs } from 'vue'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
export default {
  name: 'CategoryCompare',
  components: { ResultFrame, ChartFrame },
  setup() {
    const state = reactive({
      categoryTitle: 'all',
      result: {
        total: 100
      }
    })
    return {
      ...toRefs(state)
    }
  }
}
</script>
