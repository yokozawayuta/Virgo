<template>
  <el-container id="planningBox">
    <el-header class="boxTitle">
      <q-icon name="fas fa-sliders-h"></q-icon>
      <span class="boxTitleText">{{ $t('$planPlanning') }}</span>
    </el-header>
    <el-main>
      <el-table
        highlight-current-row
        :data="currentPlanListPlaning"
        @current-change="handleCurrentChange"
      >
        <!-- el-table-column width can only be set here-->
        <el-table-column prop="title" label="タイトル" width="400%" />
        <el-table-column prop="date" label="公開日" />
        <el-table-column prop="label" label="種類">
          <template #default="scope">
            <el-tag>
              {{ scope.row.label }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        layout="prev, pager, next, total"
        :total="pagiStatusPlanning.totalSize"
        :page-size="pagiStatusPlanning.pageSize"
        @current-change="changePageInProgress"
      ></el-pagination>
    </el-main>
  </el-container>

  <el-container id="doneBox">
    <el-header class="boxTitle">
      <q-icon name="fas fa-sliders-h"></q-icon>
      <span class="boxTitleText">{{ $t('$planDone') }}</span>
    </el-header>
    <el-main>
      <el-table
        highlight-current-row
        :data="currentPlanListDone"
        @current-change="handleCurrentChange"
      >
        <!-- el-table-column width can only be set here-->
        <el-table-column prop="title" label="タイトル" width="400%" />
        <el-table-column prop="date" label="公開日" />
        <el-table-column prop="label" label="種類">
          <template #default="scope">
            <el-tag>
              {{ scope.row.label }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        layout="prev, pager, next, total"
        :total="pagiStatusDone.totalSize"
        :page-size="pagiStatusDone.pageSize"
        @current-change="changePageFinish"
      ></el-pagination>
    </el-main>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue'

import store from 'src/store/index.js'

const pagiStatusPlanning = ref(store.state.plan.paginationStatusPlanning)
const pagiStatusDone = ref(store.state.plan.paginationStatusDone)

const currentPlanListPlaning = computed(() => {
  const slideInfo = store.getters['plan/getSliceInfoPlanning']
  return store.state.plan.planListPlanning.slice(slideInfo.begin, slideInfo.end)
})

const currentPlanListDone = computed(() => {
  const slideInfo = store.getters['plan/getSliceInfoDone']
  return store.state.plan.planListDone.slice(slideInfo.begin, slideInfo.end)
})

const changePageInProgress = (pageNum) => {
  store.commit('plan/setCurrentPagePlanning', pageNum)
}

const changePageFinish = (pageNum) => {
  store.commit('plan/setCurrentPageDone', pageNum)
}

// todo: modify in the next step
const handleCurrentChange = (page) => {
  console.log(page)
}
</script>

<style lang="scss" scoped>
.boxTitle {
  height: 16px;
}

.boxTitleText {
  margin-left: 8px;
}
</style>
