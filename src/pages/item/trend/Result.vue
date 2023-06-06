<template>
  <ResultFrame>
    <ChartFrame>
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        棒グラフ
      </template>
      <template #content>
        <template v-if=isShowData>
          <div class="chart-title">売上指数（千円）</div>
          <div class="chart-title">売上指数（千円）</div>
        </template>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
      </template>
    </ChartFrame>
    <ItemList />
  </ResultFrame>
</template>

<script>
import { defineComponent } from 'vue'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame.vue'
import ItemList from './ItemList.vue'

export default defineComponent({
  components: {
    ResultFrame,
    ChartFrame,
    ItemList
  },
  setup(props, { emit }) {
    console.log('ds')
    const isShowData = true
    return {
      isShowData
    }
  }
})
</script>

<style>
</style>
