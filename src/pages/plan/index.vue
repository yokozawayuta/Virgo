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

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'

import detailBox from './detailBox.vue'
import planBox from './planBox.vue'

const breadCrumb = ref([])
const totalBox = ref()

onMounted(() => {
  // set breadCrumb
  breadCrumb.value.push('All', $t('$plan'))
})

// fetch and parser plan list
const pageInit = async () => {
  await store.dispatch('plan/fetchDataPlanning')
  store.dispatch('plan/initContentBox')
  await store.dispatch('plan/fetchDataDone')
  // get planBox size and set detailBox size
  const contentSize = totalBox.value.$el.clientHeight - 250
  store.dispatch('plan/changeContentSize', contentSize)
}
pageInit()
</script>

<style lang="scss" scoped>
.planBox {
  width: 50%;
}
</style>
