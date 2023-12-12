<template>
  <div class="mainBox">
    <el-container>
      <el-aside class="planBox">
        <planBox />
      </el-aside>
      <detailBox />
    </el-container>
  </div>
</template>

<script setup>
import store from 'src/store/index.js'

import detailBox from './detailBox.vue'
import planBox from './planBox.vue'

// generate test data
// const data = []
// for (let i = 0; i < 100; i++) {
//   data.push({ id: i, text: i })
// }
// store.commit('plan/parserDataPlanning', data)
// store.commit('plan/setSizePlanning', store.getters['plan/getLengthPlanning'])
// store.commit('plan/parserDataDone', data)
// store.commit('plan/setSizeDone', store.getters['plan/getLengthDone'])

const fetchDataPlanning = async () => {
  try {
    const res = await fetch(
      'https://asia-northeast1-nint-ec-basic.cloudfunctions.net/test-notion-for-nintec/planning-tasks',
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${process.env.NOTION_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    )
    const data = await res.json()
    store.commit('plan/parserDataPlanning', data)
    store.commit(
      'plan/setSizePlanning',
      store.getters['plan/getLengthPlanning']
    )
  } catch (e) {
    console.log(e, 'error')
  }
}

const fetchDataDone = async () => {
  try {
    const res = await fetch(
      'https://asia-northeast1-nint-ec-basic.cloudfunctions.net/test-notion-for-nintec/done-tasks',
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${process.env.NOTION_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    )
    const data = await res.json()
    store.commit('plan/parserDataDone', data)
    store.commit('plan/setSizeDone', store.getters['plan/getLengthDone'])
  } catch (e) {
    console.log(e, 'error')
  }
}

fetchDataPlanning()
fetchDataDone()
</script>

<style lang="scss" scoped>
.mainBox {
  background-color: white;
  padding: 16px;
}

.planBox {
  width: 50%;
}
</style>
