<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0"> > </span>
      <span>{{ item }}</span>
    </template>
  </div>
  <div class="b-flex">
    <div :class="[tab === 'setting' ? 'active' : '', 'tab']" @click="switchTab('setting')">
      <i class="iconfont icon-email"></i>
      {{ $t('$noticeSetting') }}
    </div>
    <div
      :class="[tab === 'item' ? 'active' : '', 'tab' , 'noborder']"
      @click="switchTab('item')"
    >
    <i class="iconfont icon-shezhi"></i>
      {{ $t('$itemNoticeSetting') }}
    </div>
    <div
      :class="[tab === 'log' ? 'active' : '', 'tab']"
      @click="switchTab('log')"
    >
    <i class="iconfont icon-jurassic_log"></i>
      {{ $t('$noticeLog') }}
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
import { $t } from 'src/boot/i18n'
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
      state.breadCrumb.push(state.market.replace(state.market[0], state.market[0].toUpperCase()), $t('$noticeSetting'))
    } else if (route.currentRoute.value.fullPath.indexOf('item') > -1) {
      state.tab = 'item'
      state.breadCrumb.push(state.market.replace(state.market[0], state.market[0].toUpperCase()), $t('$itemNoticeSetting'))
    } else if (route.currentRoute.value.fullPath.indexOf('log') > -1) {
      state.tab = 'log'
      state.breadCrumb.push(state.market.replace(state.market[0], state.market[0].toUpperCase()), $t('$noticeLog'))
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
.content {
  min-height: 500px;
  background: #ffffff;
  border:1px solid #cccccc;
  border-top: 0;
  padding:20px;
}
.tab {
<<<<<<< .mine
  padding: 10px;
  border: 1px solid #cccccc;


=======
  padding: 10px 15px;
  border: 1px solid transparent;
  box-shadow:0 -1px 1px rgb(0 0 0 / 8%);
  height:38px;
>>>>>>> .theirs
  font-weight: 700;
  color: #777777;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  position: relative;
  bottom: -1px;
<<<<<<< .mine
  i{
    font-size: 14px;
    color: #777;
    margin-right: 2px;
  }
=======
  margin-right:1px;




>>>>>>> .theirs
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
<<<<<<< .mine







=======
.content {
  min-height: 500px;
  background: #ffffff;
  box-shadow: -1px -1px 1px rgb(0 0 0 / 8%);
  border-top: 0;
  padding:20px;
}
>>>>>>> .theirs

</style>
