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
import { onMounted } from 'vue'

import {
  planListPlanning,
  planListDone,
  paginationStatusPlanning as pagiStatusPlanning,
  paginationStatusDone as pagiStatusDone
} from '../../store/plan/index'
import detailBox from './detailBox.vue'
import planBox from './planBox.vue'

// todo: modify when api is decided
onMounted(() => {
  planListPlanning.value.parserData(data)
  planListDone.value.parserData(data)
  pagiStatusPlanning.value.totalSize = planListPlanning.value.list.length
  pagiStatusDone.value.totalSize = planListDone.value.list.length
})

const data = []
for (let i = 0; i <= 100; i++) {
  data.push({ id: i, text: i })
}
</script>

<style lang="scss" scoped>
.mainBox {
  background-color: white;
  padding: 20px;
}

.planBox {
  width: 50%;
}
</style>
