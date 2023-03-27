<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0"> > </span>
      <span>{{ item }}</span>
    </template>
  </div>
  <div class="b-flex">
    <div :class="[tab === 'setting' ? 'active' : '', 'tab']" @click="switchTab('setting')">
      <i class="fas fa-envelope"></i>
      {{ $t('$noticeSetting') }}
    </div>
    <div
      :class="[tab === 'item' ? 'active' : '', 'tab' , 'noborder']"
      @click="switchTab('item')"
      v-if="itemAuth"
    >
    <i class="fas fa-table"></i>
      {{ $t('$itemNoticeSetting') }}
    </div>
    <div
      :class="[tab === 'log' ? 'active' : '', 'tab']"
      @click="switchTab('log')"
    >
    <i class="fas fa-clipboard-list"></i>
      {{ $t('$noticeLog') }}
    </div>
  </div>
  <div class="content" v-if="statSimpleController">
    <NoticeSetting v-if="tab==='setting'"></NoticeSetting>
    <notice-item v-if="tab==='item' && itemAuth"></notice-item>
    <notice-log v-if="tab==='log'"></notice-log>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, computed } from 'vue'
import { useRouter } from 'vue-router'
import router from 'src/router/index.js'
import NoticeSetting from './NoticeSetting.vue'
import NoticeItem from './NoticeItem.vue'
import NoticeLog from './NoticeLog.vue'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
export default defineComponent({
  components: { NoticeSetting, NoticeItem, NoticeLog },
  setup() {
    const route = useRouter()
    const authNameMap = new Map([['rakuten', 'itemVisiable'], ['yahoo', 'yahooItemVisiable'], ['amazon', 'amazonItemVisiable']])
    const itemAuth = computed(() => store.getters['example/getAuth'](authNameMap.get(state.market.toLowerCase())))
    const statSimpleController = computed(() => store.getters['example/getAuth']('StatSimpleController'))
    const state = reactive({
      breadCrumb: [],
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tab: ''
    })

    if (!statSimpleController.value) {
      store.commit('example/setError', $t('$permissionDenied'))
    }

    if (route.currentRoute.value.fullPath.indexOf('setting') > -1) {
      state.tab = 'setting'
      state.breadCrumb.push(state.market.replace(state.market[0], state.market[0].toUpperCase()), $t('$noticeSetting'))
    } else if (route.currentRoute.value.fullPath.indexOf('item') > -1 && itemAuth.value) {
      state.tab = 'item'
      state.breadCrumb.push(state.market.replace(state.market[0], state.market[0].toUpperCase()), $t('$itemNoticeSetting'))
    } else if (route.currentRoute.value.fullPath.indexOf('log') > -1) {
      state.tab = 'log'
      state.breadCrumb.push(state.market.replace(state.market[0], state.market[0].toUpperCase()), $t('$noticeLog'))
    } else {
      store.commit('example/setError', $t('$permissionDenied'))
    }
    function switchTab(newTab) {
      if (newTab === 'setting') {
        router.push({ name: 'setting', query: { Cpage: state.market } })
      }
      if (newTab === 'item' && itemAuth.value) {
        router.push({ name: 'item', query: { Cpage: state.market } })
      }
      if (newTab === 'log') {
        router.push({ name: 'log', query: { Cpage: state.market } })
      }
    }

    return {
      ...toRefs(state),
      switchTab,
      itemAuth,
      statSimpleController
    }
  }
})
</script>
<style scoped lang="scss">

.tab {
  padding: 10px;
  border: 1px solid #cccccc;
  font-weight: 700;
  color: #777777;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  position: relative;
  bottom: -1px;
  i{
    font-size: 12px;
    color: #777;
    margin-right: 2px;
  }
}
.noborder{
  border-left: none;
  border-right: none;
}

.active {
  border-top: 2px solid #0f55ad;
  color: #0f55ad;
  border-bottom: 0;
  i{
    color:#0f55ad
  }
}
.tab:hover{
  border-top: 2px solid #0f55ad;
  color: #0f55ad;
  border-bottom: 0;
  i{
    color:#0f55ad
  }
  opacity:0.7
}
.content {
  min-height: 500px;
  background: #ffffff;
  border: 1px solid #cccccc;
  padding:20px;
}
</style>
