<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0"> > </span>
      <span>{{ item }}</span>
    </template>
  </div>
  <div class="b-flex">
    <div :class="[tab === 'setting' ? 'active' : '', 'tab']" @click="switchTab('setting')">
      {{ '連絡先の設定' }}
    </div>
    <div
      :class="[tab === 'item' ? 'active' : '', 'tab']"
      @click="switchTab('item')"
    >
      {{ '商品通知设定' }}
    </div>
    <div
      :class="[tab === 'log' ? 'active' : '', 'tab']"
      @click="switchTab('log')"
    >
      {{ '通知ログ' }}
    </div>
  </div>
  <div class="content">
    <NoticeSetting v-if="tab==='setting'"></NoticeSetting>
    <notice-item v-if="tab==='item'"></notice-item>
    <notice-log v-if="tab==='log'"></notice-log>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs } from 'vue'
import { useRouter } from 'vue-router'
import router from 'src/router/index.js'
import NoticeSetting from './NoticeSetting.vue'
import NoticeItem from './NoticeItem.vue'
import NoticeLog from './NoticeLog.vue'
export default defineComponent({
  components: { NoticeSetting, NoticeItem, NoticeLog },
  setup() {
    const route = useRouter()
    const state = reactive({
      breadCrumb: [],
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tab: ''
    })
    if (route.currentRoute.value.fullPath.indexOf('setting') > -1) {
      state.tab = 'setting'
      state.breadCrumb.push(state.market, '通知設定')
    } else if (route.currentRoute.value.fullPath.indexOf('item') > -1) {
      state.tab = 'item'
      state.breadCrumb.push(state.market, '商品通知設定')
    } else if (route.currentRoute.value.fullPath.indexOf('log') > -1) {
      state.tab = 'log'
      state.breadCrumb.push(state.market, '通知日志')
    }
    function switchTab(newTab) {
      if (newTab === 'setting') {
        router.push({ name: 'setting', query: { Cpage: state.market } })
      }
      if (newTab === 'item') {
        router.push({ name: 'item', query: { Cpage: state.market } })
      }
      if (newTab === 'log') {
        router.push({ name: 'log', query: { Cpage: state.market } })
      }
    }
    return {
      ...toRefs(state),
      switchTab
    }
  }
})
</script>
<style scoped lang="scss">
.tab {
  padding: 5px 10px;
  border: 1px solid #cccccc;
  font-weight: 700;
  color: #777777;
  cursor: pointer;
  display: flex;
  align-items: center;
  position: relative;
  bottom: -1px;
}

.active {
  border-top: 2px solid #0f55ad;
  color: #0f55ad;
  background: #ffffff;
  border-bottom: 0;
}
.content {
  min-height: 500px;
  background: #ffffff;
  border:1px solid #cccccc;
  border-top: 0;
  padding:20px;
}

</style>
