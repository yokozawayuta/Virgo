<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <span>{{ item }}</span>
    </template>
  </div>
  <div class="b-flex">
    <div
      class="tab"
      :class="[tab === 'information' ? 'active' : '']"
      @click="switchTab('information')"
    >
      <i class="fas fa-envelope"></i>
      {{ $t('$personalInformation') }}
    </div>
    <div
      class="tab noborderLeft"
      :class="[tab === 'password' ? 'active' : '']"
      @click="switchTab('password')"
    >
      <i class="fas fa-table"></i>
      {{ $t('$personalPassword') }}
    </div>
    <div
      class="tab noborderLeft"
      :class="[tab === 'order' ? 'active' : '']"
      @click="switchTab('order')"
    >
      <i class="fa fa-fw fa-eye"></i>
      {{ $t('$personalOrderList') }}
    </div>
    <div
      class="tab noborderLeft"
      :class="[tab === 'request' ? 'active' : '']"
      @click="switchTab('request')"
    >
      <i class="fa fa-fw fa-info-circle"></i>
      {{ $t('$personalRequestList') }}
    </div>
    <div
      class="tab noborderLeft"
      :class="[tab === 'letter' ? 'active' : '']"
      @click="switchTab('letter')"
    >
      <i class="fa fa-fw fa-sitemap"></i>
      {{ $t('$personalLetter') }}
    </div>
  </div>
  <div class="content" v-if="statSimpleController">
    <PersonalInformation v-if="tab === 'information'" />
    <PersonalPassword v-if="tab === 'password'" />
    <PersonalOrderlist v-if="tab === 'order'" />
    <PersonalRequestlist v-if="tab === 'request'" />
    <PersonalLetter v-if="tab === 'letter'" />
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, computed } from 'vue'
import { useRouter } from 'vue-router'
import router from 'src/router/index.js'
import PersonalInformation from './PersonalInformation.vue'
import PersonalPassword from './PersonalPassword.vue'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import PersonalOrderlist from './PersonalOrderlist.vue'
import PersonalRequestlist from './PersonalRequestlist.vue'
import PersonalLetter from './PersonalLetter.vue'
export default defineComponent({
  components: {
    PersonalInformation,
    PersonalPassword,
    PersonalOrderlist,
    PersonalRequestlist,
    PersonalLetter
  },
  setup() {
    const route = useRouter()
    // const authNameMap = new Map([['rakuten', 'itemVisiable'], ['yahoo', 'yahooItemVisiable'], ['amazon', 'amazonItemVisiable']])
    // const itemAuth = computed(() => store.getters['example/getAuth'](authNameMap.get(state.market.toLowerCase())))
    const statSimpleController = computed(() =>
      store.getters['example/getAuth']('StatSimpleController')
    )
    const state = reactive({
      breadCrumb: ['モール', '会員情報'],
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tab: 'information'
    })

    switch (route.currentRoute.value.name) {
      case 'personalInformation':
        state.tab = 'information'
        state.breadCrumb = ['モール', 'アカウント', '会員情報']
        break
      case 'personalPassword':
        state.tab = 'password'
        state.breadCrumb = ['モール', 'アカウント', 'パスワード']
        break
      case 'personalOrderlist':
        state.tab = 'order'
        state.breadCrumb = ['モール', 'アカウント', '見積書一覧']
        break
      case 'personalRequestlist':
        state.tab = 'request'
        state.breadCrumb = ['モール', 'アカウント', '請求書一覧']
        break
      case 'personalLetter':
        state.tab = 'letter'
        state.breadCrumb = ['モール', 'アカウント', '受信箱']
        break
    }

    if (!statSimpleController.value) {
      store.commit('example/setError', $t('$permissionDenied'))
    }

    function switchTab(newTab) {
      if (newTab === 'information') {
        router.push({
          name: 'personalInformation',
          query: { Cpage: state.market }
        })
      }
      if (newTab === 'password') {
        router.push({
          name: 'personalPassword',
          query: { Cpage: state.market }
        })
      }
      if (newTab === 'order') {
        router.push({
          name: 'personalOrderlist',
          query: { Cpage: state.market }
        })
      }
      if (newTab === 'request') {
        router.push({
          name: 'personalRequestlist',
          query: { Cpage: state.market }
        })
      }
      if (newTab === 'letter') {
        router.push({
          name: 'personalLetter',
          query: { Cpage: state.market }
        })
      }
    }

    return {
      ...toRefs(state),
      switchTab,
      statSimpleController
    }
  }
})
</script>
<style scoped lang="scss">
.content {
  min-height: 500px;
  background: #ffffff;
  border: 1px solid #cccccc;
  padding: 20px;
}
</style>
