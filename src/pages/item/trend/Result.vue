<template>
  <ResultFrame>
    <ChartFrame>
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        棒グラフ
      </template>
      <template #content>
        <div v-loading="isLoading">
          <div class="chart-title">売上指数（千円）</div>
          <div class="chart-title">ランク入り商品数</div>
        </div>
      </template>
    </ChartFrame>
    <ItemList
      :resultState=resultState
      :isLoading=isLoading />
  </ResultFrame>
</template>

<script>
import { computed, defineComponent } from 'vue'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame.vue'
import ItemList from './ItemList.vue'

export default defineComponent({
  components: {
    ResultFrame,
    ChartFrame,
    ItemList
  },
  props: {
    isLoading: {
      type: Boolean
    },
    resultState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const isShowData = true
    const resultData = computed(() => props.resultState)
    console.log(resultData)
    console.log(props.resultState)
    return {
      isShowData
    }
  }
})
</script>

<style>
</style>
