<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <span>{{ item }}</span>
    </template>
  </div>
  <Calculation
    :market="market"
    :syncLocal="true"
    classType="save-to-local-type"
    @change="itemListSearch"
    v-if="tab === 'item'"
  ></Calculation>
  <div class="b-flex">
    <div
      :class="[tab === 'setting' ? 'stat-tab-active' : '', 'stat-tab']"
      @click="switchTab('setting')"
    >
      <font-awesome-icon :icon="['fas', 'envelope']" class="b-mr-5" />
      {{ $t('$noticeSetting') }}
    </div>
    <div
      :class="[tab === 'item' ? 'stat-tab-active' : '', 'stat-tab', '']"
      @click="switchTab('item')"
      v-if="itemAuth"
    >
      <font-awesome-icon :icon="['fas', 'table']" class="b-mr-5" />
      {{ $t('$itemNoticeSetting') }}
    </div>
    <div
      :class="[tab === 'log' ? 'stat-tab-active' : '', 'stat-tab']"
      @click="switchTab('log')"
    >
      <font-awesome-icon :icon="['fas', 'clipboard-list']" class="b-mr-5" />
      {{ $t('$noticeLog') }}
    </div>
  </div>
  <div class="tab-contents" v-if="statSimpleController">
    <NoticeSetting v-if="tab === 'setting'"></NoticeSetting>
    <notice-item v-if="tab === 'item' && itemAuth" ref="itemRef"></notice-item>
    <notice-log v-if="tab === 'log'"></notice-log>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import store from 'src/store/index.js'

import Calculation from 'src/components/Calculation'

import NoticeItem from './NoticeItem.vue'
import NoticeLog from './NoticeLog.vue'
import NoticeSetting from './NoticeSetting.vue'

export default defineComponent({
  components: { NoticeSetting, NoticeItem, NoticeLog, Calculation },
  setup() {
    const route = useRouter()
    const authNameMap = new Map([
      ['rakuten', 'ItemInvisible'],
      ['yahoo', 'YahooItemInvisible'],
      ['amazon', 'AmazonItemInvisible']
    ])
    const itemAuth = computed(
      () =>
        !store.getters['example/getAllAuthPro'](
          authNameMap.get(state.market.toLowerCase())
        )
    )
    const statSimpleController = computed(() =>
      store.getters['example/getAllAuthPro']('StatSimpleController')
    )
    const state = reactive({
      breadCrumb: [],
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tab: ''
    })

    if (!statSimpleController.value) {
      store.commit('example/setErrorNoAuth')
    }

    if (route.currentRoute.value.fullPath.indexOf('setting') > -1) {
      state.tab = 'setting'
      state.breadCrumb.push(
        state.market.replace(state.market[0], state.market[0].toUpperCase()),
        $t('$noticeSetting')
      )
    } else if (
      route.currentRoute.value.fullPath.indexOf('item') > -1 &&
      itemAuth.value
    ) {
      state.tab = 'item'
      state.breadCrumb.push(
        state.market.replace(state.market[0], state.market[0].toUpperCase()),
        $t('$itemNoticeSetting')
      )
    } else if (route.currentRoute.value.fullPath.indexOf('log') > -1) {
      state.tab = 'log'
      state.breadCrumb.push(
        state.market.replace(state.market[0], state.market[0].toUpperCase()),
        $t('$noticeLog')
      )
    } else {
      store.commit('example/setErrorNoAuth')
    }
    function switchTab(newTab) {
      if (newTab === 'setting') {
        router.push({ name: 'setting', query: { Cpage: state.market } })
      }
      if (newTab === 'item' && itemAuth.value) {
        router.push({
          name: 'notificationItem',
          query: { Cpage: state.market }
        })
      }
      if (newTab === 'log') {
        router.push({ name: 'log', query: { Cpage: state.market } })
      }
    }

    const itemRef = ref(null)
    function itemListSearch() {
      itemRef.value.getItemData()
    }
    return {
      ...toRefs(state),
      switchTab,
      itemAuth,
      statSimpleController,
      itemRef,
      itemListSearch
    }
  }
})
</script>
<style scoped lang="scss">
.content {
  background: #fff;
  border: 1px solid #ccc;
  min-height: 500px;
  padding: 20px;
}
</style>
