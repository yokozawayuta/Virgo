<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <span>{{ item }}</span>
    </template>
  </div>
  <el-container>
    <el-aside class="planBox">
      <planBox />
    </el-aside>
    <detailBox />
  </el-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'

import detailBox from './detailBox.vue'
import planBox from './planBox.vue'

// generate test data
// const data = []
// for (let i = 0; i < 100; i++) {
//   data.push({ id: i, text: i })
// }
// store.dispatch('plan/parserDataPlanning', data)
// const page = store.state.plan.planListPlanning[0]
// store.dispatch('plan/changeHeader', page)
// store.dispatch('plan/getData', page.id)
// store.dispatch('plan/parserDataDone', data)

const route = useRouter()
const breadCrumb = ref([])

onMounted(() => {
  // set breadCrumb
  const market = route.currentRoute.value.query?.Cpage || 'rakuten'
  breadCrumb.value.push(
    market.replace(market[0], market[0].toUpperCase()),
    $t('$plan')
  )
})

// fetch and parser plan list
store.dispatch('plan/fetchDataPlanning')
store.dispatch('plan/fetchDataDone')
</script>

<style lang="scss" scoped>
.planBox {
  width: 50%;
}
</style>
