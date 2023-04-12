<template>
    <div class="breadCrumb">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0"> > </span>
        <span>{{ item }}</span>
      </template>
    </div>
    <div class="b-flex">
      <div :class="[tab === 'information' ? 'active' : '', 'tab']" @click="switchTab('information')">
        <i class="fas fa-envelope"></i>
        {{ $t('$personalInformation') }}
      </div>
      <div
        :class="[tab === 'password' ? 'active' : '', 'tab' , 'noborder']"
        @click="switchTab('password')"
      >
      <i class="fas fa-table"></i>
        {{ $t('$personalPassword') }}
      </div>
    </div>
    <div class="content" v-if="statSimpleController">
      <PersonalInformation v-if="tab==='information'"></PersonalInformation>
      <PersonalPassword v-if="tab==='password'"></PersonalPassword>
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
export default defineComponent({
  components: { PersonalInformation, PersonalPassword },
  setup() {
    const route = useRouter()
    // const authNameMap = new Map([['rakuten', 'itemVisiable'], ['yahoo', 'yahooItemVisiable'], ['amazon', 'amazonItemVisiable']])
    // const itemAuth = computed(() => store.getters['example/getAuth'](authNameMap.get(state.market.toLowerCase())))
    const statSimpleController = computed(() => store.getters['example/getAuth']('StatSimpleController'))
    const state = reactive({
      breadCrumb: ['モール', '会員情報'],
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tab: route.currentRoute.value.name === 'personalInformation' ? 'information' : 'password'
    })

    if (!statSimpleController.value) {
      store.commit('example/setError', $t('$permissionDenied'))
    }

    function switchTab(newTab) {
      if (newTab === 'information') {
        router.push({ name: 'personalInformation', query: { Cpage: state.market } })
      }
      if (newTab === 'password') {
        router.push({ name: 'personalPassword', query: { Cpage: state.market } })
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
  padding:20px;
}
</style>
