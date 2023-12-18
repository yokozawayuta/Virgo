<template>
  <el-container id="planningBox">
    <el-main>
      <el-card class="cardBody" shadow="hover">
        <template #header>
          <q-icon name="fas fa-sliders-h"></q-icon>
          <span class="boxTitleText">{{ $t('$planPlanning') }}</span>
        </template>
        <el-table
          ref="planListTablePlaning"
          highlight-current-row
          empty-text="計画中のタスクはありません。"
          :data="currentPlanListPlaning"
          @row-click="fetchPlanDetailPlanning"
        >
          <!-- el-table-column width can only be set here-->
          <el-table-column prop="title" label="タイトル" width="400%" />
          <el-table-column prop="date" label="公開日" min-width="120%" />
          <el-table-column prop="label" label="種類">
            <template #default="scope">
              <el-tag :type="store.getters['plan/getTagType'][scope.row.label]">
                {{ scope.row.label }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          class="paginationBody"
          background
          layout="prev, pager, next, total"
          :total="store.getters['plan/getLengthPlanning']"
          :page-size="store.getters['plan/getPageSizePlanning']"
          @current-change="changePageInProgress"
        ></el-pagination>
      </el-card>
    </el-main>
  </el-container>

  <el-container id="doneBox">
    <el-main>
      <el-card class="cardBody" shadow="hover">
        <template #header>
          <q-icon name="fas fa-sliders-h"></q-icon>
          <span class="boxTitleText">{{ $t('$planDone') }}</span>
        </template>
        <el-table
          ref="planListTableDone"
          highlight-current-row
          empty-text="完了したタスクはありません。"
          :data="currentPlanListDone"
          @row-click="fetchPlanDetailDone"
        >
          <!-- el-table-column properties width can only be set here-->
          <el-table-column prop="title" label="タイトル" width="400%" />
          <el-table-column prop="date" label="公開日" min-width="120%" />
          <el-table-column prop="label" label="種類">
            <template #default="scope">
              <el-tag :type="store.getters['plan/getTagType'][scope.row.label]">
                {{ scope.row.label }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          class="paginationBody"
          background
          layout="prev, pager, next, total"
          :total="store.getters['plan/getLengthDone']"
          :page-size="store.getters['plan/getPageSizeDone']"
          @current-change="changePageFinish"
        ></el-pagination>
      </el-card>
    </el-main>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue'

import store from 'src/store/index.js'

const planListTablePlaning = ref()
const planListTableDone = ref()

const currentPlanListPlaning = computed(() => {
  const slideInfo = store.getters['plan/getSliceInfoPlanning']
  return store.state.plan.planListPlanning.slice(slideInfo.begin, slideInfo.end)
})

const currentPlanListDone = computed(() => {
  const slideInfo = store.getters['plan/getSliceInfoDone']
  return store.state.plan.planListDone.slice(slideInfo.begin, slideInfo.end)
})

const changePageInProgress = (pageNum) => {
  store.dispatch('plan/changeCurrentPagePlanning', pageNum)
}

const changePageFinish = (pageNum) => {
  store.dispatch('plan/changeCurrentPageDone', pageNum)
}

const fetchPlanDetail = (plan) => {
  store.dispatch('plan/changeHeader', plan)
  store.dispatch('plan/getData', plan.id)
}

const fetchPlanDetailPlanning = (plan) => {
  // unselect planListTableDone
  planListTableDone.value.setCurrentRow()
  fetchPlanDetail(plan)
}

const fetchPlanDetailDone = (plan) => {
  // unselect planListTablePlaning
  planListTablePlaning.value.setCurrentRow()
  fetchPlanDetail(plan)
}
</script>

<style lang="scss" scoped>
.cardBody {
  border-radius: 8px;
}

.paginationBody {
  margin-top: 16px;
}

.boxTitleText {
  color: #777;
  font-size: 15px;
  font-weight: bold;
  margin-left: 8px;
}
</style>
