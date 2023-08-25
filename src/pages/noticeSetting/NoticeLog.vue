<template>
  <div class="title">
    <q-icon name="fas fa-sliders-h"></q-icon>
    <span class="noticeLogTitle">&nbsp;&nbsp;{{ $t('$logList') }}</span>
  </div>
  <div v-loading2="loading">
    <div class="b-flex header b-align-center">
      <div class="dateHeader bold">{{ $t('$logDate') }}</div>
      <div class="bold">{{ $t('$logTitle') }}</div>
    </div>
    <el-collapse v-model="activeNames">
      <el-collapse-item :name="index" v-for="(log, index) in logs" :key="index">
        <template v-slot:title v-if="log.summary === ''">
          <el-row class="collapseTitle noArrow">
            <div class="date">{{ log.date }}</div>
            <div class="marginLeft27">
              <div>{{ log.detail[0].text }}</div>
              <div>
                <a :href="log.detail[0].url">{{ log.detail[0].url }}</a>
              </div>
            </div>
          </el-row>
        </template>
        <template v-slot:title v-else>
          <el-row class="collapseTitle">
            <div class="date">{{ log.date }}</div>
            <div class="marginLeft27">{{ log.summary }}</div>
          </el-row>
        </template>

        <template v-if="log.summary !== ''">
          <el-row
            class="detail"
            v-for="(logDetail, index) in log.detail"
            :key="index"
          >
            <div class="date">{{ log.date }}</div>
            <div>
              <div>{{ logDetail.text }}</div>
              <div>
                <a :href="logDetail.url">{{ logDetail.url }}</a>
              </div>
            </div>
          </el-row>
        </template>
      </el-collapse-item>
    </el-collapse>

    <el-pagination
      background
      layout="prev, pager, next"
      :total="totalNum"
      v-model:current-page="curPage"
      :pageSize="pageSize"
      class="b-justify-end q-mt-md"
    />
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'
import { useRouter } from 'vue-router'

import { getLog } from 'src/api/noticeLog.js'
import { useMixPagination } from 'src/util/mixPagination.js'
export default {
  name: 'NoticeLog',
  components: {},
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      activeNames: undefined
    })

    const {
      loading,
      curPage,
      pageSize,
      result: logs,
      totalNum
    } = useMixPagination({
      step: 10,
      apiFunc: getLog,
      params: { market: state.market }
    })

    return {
      ...toRefs(state),
      loading,
      curPage,
      pageSize,
      logs,
      totalNum
    }
  }
}
</script>
<style lang="scss" scoped>
.detail {
  border-bottom: 1px solid #efebeb;
  display: flex;
  flex-wrap: nowrap;
  padding: 10px 0;
  padding-left: 86px;
}

:deep(.el-collapse-item__header) {
  border-bottom: 1px solid #efebeb;
  height: unset;
  line-height: unset;
  min-height: 48px;
}

:deep(.el-collapse-item__content) {
  padding-bottom: 0;
}

.date {
  align-items: center;
  display: flex;
  min-width: 184px;
}

.dateHeader {
  margin-left: 60px;
  width: 210px;
}

.header {
  background: #f8f8f8;
  height: 38px;
}

.collapseTitle {
  flex: 1 0 90%;
  flex-wrap: nowrap;
  margin-left: 30px;
  order: 1;
}

:deep(.el-collapse-item__arrow) {
  margin-left: 8px;
}

:deep(.noArrow + .el-collapse-item__arrow) {
  visibility: hidden;
}

.title {
  color: #777;
  font-size: 18px;
  margin-bottom: 20px;
}

:deep(.el-collapse-item__wrap) {
  border-bottom: none;
}

.marginLeft27 {
  margin-left: 27px;

  span {
    line-height: 28px;
  }
}

.noticeLogTitle {
  font-weight: 500;
}

.bold {
  font-weight: 900;
}
</style>
