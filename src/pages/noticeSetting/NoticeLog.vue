<template>
  <div class="title">
    <q-icon name="fas fa-sliders-h"></q-icon>
    <span class="noticeSettingTitle">&nbsp;&nbsp; {{$t('$logList')}}</span>
  </div>
  <div>
    <div class="b-flex header b-align-center">
      <div class="dateHeader">{{$t('$logDate')}}</div>
      <div>{{$t('$logTitle')}}</div>
    </div>
    <el-collapse v-model="activeNames">
      <el-collapse-item :name="index" v-for="(log, index) in logs" :key="index">
        <template v-slot:title v-if="log.summary === ''">
          <el-row class="collapseTitle">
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
          <el-row class="detail" v-for="(logDetail, index) in log.detail" :key="index">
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
      @current-change="getLogsData"
    />
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { getLog } from 'src/api/noticeSetting.js'
import { useRouter } from 'vue-router'
export default {
  name: 'NoticeLog',
  components: {},
  setup() {
    const route = useRouter()
    const state = reactive({
      logs: {},
      totalNum: 0,
      curPage: 1,
      pageSize: 20,
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      activeNames: undefined
    })

    const getLogsData = () => {
      getLog({
        page: state.curPage,
        pageSize: state.pageSize,
        market: state.market
      }).then((res) => {
        if (res.data.code === 20000) {
          const data = res.data.data
          state.logs = data.log
          state.curPage = data.cur_page
          state.totalNum = data.total_num
        }
      })
    }
    onMounted(() => {
      getLogsData()
    })

    return {
      ...toRefs(state),
      getLogsData
    }
  }
}
</script>
<style lang="scss" scoped>
.detail {
  padding: 10px 0px;
  padding-left: 86px;
  border-bottom: 1px solid #efebeb;
  display: flex;
  flex-wrap: nowrap;
}
:deep(.el-collapse-item__header) {
  border-bottom: 1px solid #efebeb;
  line-height: unset;
  min-height: 48px;
  height: unset;
}
:deep(.el-collapse-item__content) {
  padding-bottom: 0;
}
.date {
  min-width: 184px;
  display: flex;
  align-items: center;
}
.dateHeader {
  width: 210px;
  margin-left: 60px;
}
.header {
  height: 38px;
  background: #f8f8f8;
}
.collapseTitle {
  flex: 1 0 90%;
  order: 1;
  margin-left: 30px;
  flex-wrap: nowrap;
}
:deep(.el-collapse-item__arrow) {
  margin-left: 8px;
}
.title {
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
</style>
