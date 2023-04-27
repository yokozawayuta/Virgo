<template>
  <div class="stat-breadCrumb ">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0"> > </span>
      <span :class="index > 1 && index < breadCrumb.length - 1 ? 'blue' : ''" @click="index > 1 && index < breadCrumb.length - 1 ? changeFolder() : ''">{{ item }}</span>
    </template>
  </div>
  <div class="content">
    <ResultFrame >
      asdf
      <NTable show-summary border :tableName="tableName" :tableData="tableData" :summary-method="getSummaries"></NTable>
    </ResultFrame>
  </div>
</template>

<script>
import ResultFrame from 'src/components/ResultFrame'
import NTable from 'src/components/NTable'
import { reactive, toRefs } from 'vue'
import { useRouter } from 'vue-router'
import { $t } from 'src/boot/i18n'

export default ({
  components: { ResultFrame, NTable },
  setup() {
    const route = useRouter()
    const state = reactive({
      breadCrumb: [],
      market: route.currentRoute.value.query?.Cpage || 'rakuten'
    })

    state.breadCrumb.push(state.market.replace(state.market[0], state.market[0].toUpperCase()), $t('$itemAnalysis'), $t('$allFolders'), $t('$itemListTrackPrice'))

    function changeFolder() {
      route.push({ name: 'catalogList', query: { Cpage: state.market } })
    }

    return {
      ...toRefs(state),
      changeFolder
    }
  }
})
</script>

<style scoped lang="scss">
.content {
  min-height: 500px;
  background: #ffffff;
  border: 1px solid #cccccc;
  padding:20px;
}
.blue{
  color: #337ab7;
  text-decoration: none;
}
.blue:hover{
  text-decoration: underline;
}
</style>
