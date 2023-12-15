<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <span>{{ item }}</span>
    </template>
  </div>
  <el-container ref="totalBox">
    <el-aside class="planBox">
      <planBox />
    </el-aside>
    <detailBox />
  </el-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
// import { useRouter } from 'vue-router'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'

import detailBox from './detailBox.vue'
import planBox from './planBox.vue'

// const route = useRouter()
const breadCrumb = ref([])
const totalBox = ref()

onMounted(() => {
  // set breadCrumb
  // const market = route.currentRoute.value.query?.Cpage || 'rakuten'
  // breadCrumb.value.push(
  //   market.replace(market[0], market[0].toUpperCase()),
  //   $t('$plan')
  // )
  breadCrumb.value.push('All', $t('$plan'))
})

// fetch and parser plan list
const pageInit = async () => {
  await store.dispatch('plan/fetchDataPlanning')
  store.dispatch('plan/initContentBox')
  await store.dispatch('plan/fetchDataDone')
  const contentSize = totalBox.value.$el.clientHeight - 250
  // set min-size as 400 and max size as 900
  if (contentSize > 900) {
    store.dispatch('plan/changeContentSize', 900)
  } else if (contentSize > 400) {
    store.dispatch('plan/changeContentSize', contentSize)
  }
}
pageInit()
</script>

<style lang="scss" scoped>
.planBox {
  width: 50%;
}
</style>
