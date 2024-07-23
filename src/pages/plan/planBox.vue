<template>
  <el-container id="planningBox">
    <el-main>
      <el-card class="cardBody" shadow="hover">
        <template #header>
          <q-icon name="fa fa-list"></q-icon>
          <span class="boxTitleText">{{ $t('$planPlanning') }}</span>
        </template>
        <el-table
          class="tableBody"
          ref="planListTablePlaning"
          highlight-current-row
          empty-text="計画中のタスクはありません。"
          :data="currentPlanListPlaning"
          @row-click="fetchPlanDetailPlanning"
        >
          <!-- el-table-column width can only be set here-->
          <el-table-column prop="title" label="タイトル">
            <template #default="scope">
              <span v-if="!scope.row.isRead">
                <b>{{ scope.row.title }}</b>
              </span>
              <span v-else>{{ scope.row.title }}</span>
            </template>
          </el-table-column>

          <el-table-column
            prop="date"
            label="公開日"
            width="92px"
            fixed="right"
            align="center"
          />
          <el-table-column
            prop="label"
            label="種類"
            width="100px"
            fixed="right"
            align="center"
          >
            <template #default="scope">
              <el-tag :type="getTagType(scope.row.label)">
                {{ scope.row.label }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          class="paginationBody"
          background
          layout="total, prev, pager, next"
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
          <q-icon name="fa fa-list"></q-icon>
          <span class="boxTitleText">{{ $t('$planDone') }}</span>
        </template>
        <el-table
          class="tableBody"
          ref="planListTableDone"
          highlight-current-row
          empty-text="完了したタスクはありません。"
          :data="currentPlanListDone"
          @row-click="fetchPlanDetailDone"
        >
          <!-- el-table-column properties width can only be set here-->
          <el-table-column prop="title" label="タイトル">
            <template #default="scope">
              <span v-if="!scope.row.isRead">
                <b>{{ scope.row.title }}</b>
              </span>
              <span v-else>{{ scope.row.title }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="date"
            label="公開日"
            width="92px"
            fixed="right"
            align="center"
          />
          <el-table-column
            prop="label"
            label="種類"
            width="100px"
            fixed="right"
            align="center"
          >
            <template #default="scope">
              <el-tag :type="getTagType(scope.row.label)">
                {{ scope.row.label }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          class="paginationBody"
          background
          layout="total, prev, pager, next"
          :total="store.getters['plan/getLengthDone']"
          :page-size="store.getters['plan/getPageSizeDone']"
          @current-change="changePageFinish"
        ></el-pagination>
      </el-card>
    </el-main>
  </el-container>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

import store from 'src/store/index.js'
import { getTagType } from 'src/util/plan.js'

const planListTablePlaning = ref()
const planListTableDone = ref()
const firstTimeAccess = ref(false)
const isCompletedRef = ref(true)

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

const fetchPlanDetail = async (plan) => {
  store.dispatch('plan/changePageRead', plan)
  store.dispatch('plan/changeHeader', plan)
  await store.dispatch('plan/getData', plan.id)
}

const fetchPlanDetailPlanning = async (row, _, event) => {
  if (!isCompletedRef.value) {
    event.stopPropagation()
    return
  }
  isCompletedRef.value = false
  // unselect planListTableDone
  planListTableDone.value.setCurrentRow()
  await fetchPlanDetail(row)
}

const fetchPlanDetailDone = async (row, _, event) => {
  if (!isCompletedRef.value) {
    event.stopPropagation()
    return
  }
  isCompletedRef.value = false
  // unselect planListTablePlaning
  planListTablePlaning.value.setCurrentRow()
  await fetchPlanDetail(row)
}

watch(
  () => currentPlanListPlaning.value,
  () => {
    if (!firstTimeAccess.value) {
      firstTimeAccess.value = true
      planListTablePlaning.value.setCurrentRow(currentPlanListPlaning.value[0])
    }
  }
)

watch(
  () => store.getters['plan/getContentBlocks'],
  (newValue) => {
    if(newValue[0].length > 0) {
      isCompletedRef.value = true
    }
  }
)
</script>

<style lang="scss" scoped>
.tableBody {
  min-height: 250px;
}

.paginationBody {
  margin-top: 8px;
  padding-right: 0;
}

:deep(.el-pagination) {
  justify-content: flex-end;
}

:deep(.el-table) {
  border-radius: 0;

  .cell {
    color: #303133 !important;
    font-size: 14px;
  }
}

:deep(.el-tag) {
  border-radius: 10px;
  height: 20px;
  position: relative;
  text-align: center;
  top: -1px;
  width: 85px;
}

:deep(.el-table__header th:first-child) {
  padding-left: 0;
}

:deep(.el-table__row td:first-child) {
  padding-left: 0;
}
</style>
