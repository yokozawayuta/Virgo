<template>
    <div class="title">
      <q-icon name="fas fa-sliders-h"></q-icon>
      <span class="personalInformationTitle">&nbsp;&nbsp;{{ $t('$personalList') }}</span>
    </div>
    <div v-loading="loading">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Limit</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in itemsCopy" :key="item.name">
            <td>{{ item.name }}</td>
            <td>{{ item.limit }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="bold">会員情報101</div>
</template>
<script>
import { reactive, toRefs, ref } from 'vue'
import { getInformation } from 'src/api/personalInformation.js'
import { useRouter } from 'vue-router'
export default {
  name: 'NoticeLog',
  components: {},
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      activeNames: undefined
    })

    const itemsConst = []
    const itemsCopy = reactive(itemsConst)
    const loading = ref(true)

    getInformation().then((res) => {
      if (res.data.code === 20000) {
        itemsCopy.splice(0, itemsCopy.length, ...res.data.data.item)
      }
      loading.value = false
    })

    return {
      itemsCopy,
      ...toRefs(state)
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

:deep(.noArrow + .el-collapse-item__arrow) {
  visibility: hidden;
}
.title {
  margin-bottom: 20px;
  font-size: 18px;
  color:#777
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
.bold{
  font-weight:900
}

</style>
