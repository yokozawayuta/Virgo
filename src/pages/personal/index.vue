<template>
  <div class="shop-breadCrumb">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <span
        :class="item.path ? 'shop-hover-underline' : ''"
        @click="item.path ? goToPath(item.path) : ''"
      >
        {{ item.title }}
      </span>
    </template>
  </div>
  <div class="b-flex stat-tab-content">
    <a
      v-for="item in tabList"
      :key="item.type"
      @click.prevent="switchTab(item, $event)"
      :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']"
      :href="item.href"
    >
      <font-awesome-icon :icon="item.icon" class="b-mr-5" />
      <a>{{ item.name }}</a>

      <Tooltip v-if="item.tooltip" :msg="item.msg"></Tooltip>
    </a>
  </div>
  <div class="tab-contents">
    <PersonalInformation v-if="tab === 'information'"></PersonalInformation>
    <ResetPassword v-else-if="tab === 'password'"></ResetPassword>
  </div>
</template>
<script>
import { computed, defineComponent, reactive, toRefs, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'

import PersonalInformation from './PersonalInformation.vue'
import ResetPassword from './ResetPassword.vue'

import { $t } from '@/boot/i18n'
import router from '@/router/index.js'

export default defineComponent({
  components: { PersonalInformation, ResetPassword },
  setup() {
    const route = useRoute()
    const langStore = useStore()
    const state = reactive({
      breadCrumb: [],
      market: route.query?.Cpage || 'rakuten',
      tab: ''
    })

    function switchTab(item, $event) {
      if ($event.ctrlKey || $event.metaKey) {
        window.open(item.href)
      } else {
        router.push({
          name: item.path,
          query: {
            Cpage: state.market
          }
        })
      }
    }

    const tabList = computed(() => [
      {
        type: 'information',
        name: $t('$personalInformation'),
        icon: ['fas', 'fa-cubes'],
        path: 'personalInformation',
        href: `${process.env.BASEURL}/v/personal/information?Cpage=${state.market}`
      },
      {
        type: 'password',
        name: $t('$personalPassword'),
        icon: ['fas', 'fa-cubes'],
        path: 'personalPassword',
        href: `${process.env.BASEURL}/v/personal/password?Cpage=${state.market}`
      }
    ])

    watch(
      [() => route.path, () => langStore.state.lang.language],
      (newVal, oldval) => {
        state.breadCrumb = []
        state.breadCrumb.push(
          {
            title: state.market.replace(
              state.market[0],
              state.market[0].toUpperCase()
            )
          },
          { title: $t('$personal') }
        )
        if (route.path.indexOf('/personal/information') > -1) {
          state.tab = 'information'
          state.breadCrumb.push({ title: $t('$personalInformation') })
        } else if (route.path.indexOf('/personal/password') > -1) {
          state.tab = 'password'
          state.breadCrumb.push({ title: $t('$personalPassword') })
        }
      },
      {
        deep: true,
        immediate: true
      }
    )

    return {
      ...toRefs(state),
      switchTab,
      tabList
    }
  }
})
</script>
