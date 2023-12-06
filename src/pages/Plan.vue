<template>
  <div class="mainBox">
    <el-container>
      <el-aside width="50%" name="planBox">
        <el-container name="inProgressBox">
          <el-header style="height: 20px">
            <q-icon name="fas fa-sliders-h"></q-icon>
            <span class="inProcessPlan">
              &nbsp;&nbsp;{{ $t('$inProcessPlan') }}
            </span>
          </el-header>
          <el-main>
            <el-table
              :data="
                inPlanList.slice(
                  (currentPageIn - 1) * pageSizeIn,
                  currentPageIn * pageSizeIn
                )
              "
            >
              <el-table-column prop="title" />
              <el-table-column align="right">
                <template #default="scope">
                  <el-button @click="handleView(scope.$index, 'in')">
                    View
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <div style="text-align: center">
              <el-pagination
                layout="prev, pager, next, total"
                :total="totalIn"
                :page-size="pageSizeIn"
                @current-change="currentChangeIn"
              ></el-pagination>
            </div>
          </el-main>
        </el-container>

        <el-container width="50%" name="finishedBox">
          <el-header style="height: 20px">
            <q-icon name="fas fa-sliders-h"></q-icon>
            <span class="finishedPlan">
              &nbsp;&nbsp;{{ $t('$finishedPlan') }}
            </span>
          </el-header>
          <el-main>
            <el-table
              :data="
                finishPlanList.slice(
                  (currentPageFinish - 1) * pageSizeFinish,
                  currentPageFinish * pageSizeFinish
                )
              "
              style="width: 100%"
            >
              <el-table-column prop="title" />
              <el-table-column align="right">
                <template #default="scope">
                  <el-button @click="handleView(scope.$index, 'finish')">
                    View
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <div style="text-align: center">
              <el-pagination
                layout="prev, pager, next, total"
                :total="totalFinish"
                :page-size="pageSizeFinish"
                @current-change="currentChangeFinish"
              ></el-pagination>
            </div>
          </el-main>
        </el-container>
      </el-aside>

      <el-container name="detailBox">
        <el-header style="height: 20px">
          <q-icon name="fas fa-sliders-h"></q-icon>
          <span class="planDetail">&nbsp;&nbsp;{{ $t('$planDetail') }}</span>
        </el-header>
        <el-main>
          <el-card class="box-card">
            <template #header>
              <div class="card-header">plan detail</div>
            </template>
            <div class="card-content">plan content</div>
          </el-card>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const pageSizeIn = ref(5)
const pageSizeFinish = ref(5)
const totalIn = ref(0)
const totalFinish = ref(0)
const currentPageIn = ref(1)
const currentPageFinish = ref(1)

const inPlanList = ref([])
const finishPlanList = ref([])

class Page {
  constructor(id, title) {
    this.id = id
    this.title = title
  }
}

const currentChangeIn = (e) => {
  currentPageIn.value = e
}

const currentChangeFinish = (e) => {
  currentPageFinish.value = e
}

const parserData = (data) => {
  // const pageData = JSON.parse(data)
  const pageData = data
  const pageList = []

  // pageData.results.forEach((page) => {
  pageData.forEach((page) => {
    const id = page.id
    // const title = page.properties.title.title[0].plain_text
    const title = page.text
    const myPage = new Page(id, title)
    pageList.push(myPage)
  })
  return pageList
}

const handleView = (index, viewType) => {
  console.log(index)
  console.log(viewType)
  if (viewType === 'in') {
    const realIndex = (currentPageIn.value - 1) * pageSizeIn.value + index
    console.log(realIndex)
  } else if (viewType === 'finish') {
    const realIndex =
      (currentPageFinish.value - 1) * pageSizeFinish.value + index
    console.log(realIndex)
  }
}

onMounted(() => {
  inPlanList.value = parserData(data)
  finishPlanList.value = parserData(data)
  totalIn.value = inPlanList.value.length
  totalFinish.value = inPlanList.value.length
})

const data = []
for (let i = 0; i <= 100; i++) {
  data.push({ id: i, text: i })
}
</script>

<style lang="scss" scoped>
.mainBox {
  background: white;
  border: 1px solid transparent;
  padding: 20px 200px 20px 20px;
}

.box-card {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
}

.card-content {
  height: 400px;
}
</style>
