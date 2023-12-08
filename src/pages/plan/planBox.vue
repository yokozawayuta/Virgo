<template>
  <el-container id="planningBox">
    <el-header class="boxTitle">
      <q-icon name="fas fa-sliders-h"></q-icon>
      <span class="boxTitleText">{{ $t('$planPlanning') }}</span>
    </el-header>
    <el-main>
      <el-table :data="currentPlanListPlaning">
        <el-table-column prop="title" />
        <el-table-column align="right">
          <template #default="scope">
            <el-button @click="handleView(scope.$index, 'in')">View</el-button>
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
      <el-table :data="currentPlanListDone">
        <el-table-column prop="title" />
        <el-table-column align="right">
          <template #default="scope">
            <el-button @click="handleView(scope.$index, 'finish')">
              View
            </el-button>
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
import { computed } from 'vue'

import {
  planListPlanning,
  planListDone,
  paginationStatusPlanning as pagiStatusPlanning,
  paginationStatusDone as pagiStatusDone
} from '../../store/plan/index'

const currentPlanListPlaning = computed(() => {
  return planListPlanning.value.list.slice(
    (pagiStatusPlanning.value.currentPage - 1) *
      pagiStatusPlanning.value.pageSize,
    pagiStatusPlanning.value.currentPage * pagiStatusPlanning.value.pageSize
  )
})

const currentPlanListDone = computed(() => {
  return planListDone.value.list.slice(
    (pagiStatusDone.value.currentPage - 1) * pagiStatusDone.value.pageSize,
    pagiStatusDone.value.currentPage * pagiStatusDone.value.pageSize
  )
})

const changePageInProgress = (pageNum) => {
  pagiStatusPlanning.value.currentChange(pageNum)
}

const changePageFinish = (pageNum) => {
  pagiStatusDone.value.currentChange(pageNum)
}

const handleView = (index, viewType) => {
  console.log(index)
  console.log(viewType)
  if (viewType === 'in') {
    const realIndex =
      (pagiStatusPlanning.value.currentPage - 1) *
        pagiStatusPlanning.value.pageSize +
      index
    console.log(realIndex)
  } else if (viewType === 'finish') {
    const realIndex =
      (pagiStatusDone.value.currentPage - 1) * pagiStatusDone.value.pageSize +
      index
    console.log(realIndex)
  }
}
</script>

<style lang="scss" scoped>
.boxTitle {
  height: 20px;
}

.boxTitleText {
  margin-left: 10px;
}
</style>
