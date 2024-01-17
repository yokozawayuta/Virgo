<template>
  <div class="main-content">
    <div class="left-content" style="margin-top: 20px">
      <Category
        ref="conditionRef"
        :market="market"
        type="rank"
        v-model="condition"
        @search="changeBreadcrumbAndSearch"
        @changeBreadcrumb="changeBreadcrumb"
        @loadFinish="loadFinish"
      ></Category>
    </div>

    <div class="right-content">
      <el-row>
        <div class="stat-breadCrumb">
          <template v-for="(item, index) in breadCrumb" :key="index">
            <span class="split" v-if="index !== 0">></span>
            <span
              :class="
                index < breadCrumb.length - 2 && index > 0 ? 'active' : ''
              "
              @click="
                index < breadCrumb.length - 2 && index > 0
                  ? changeCid(item)
                  : ''
              "
            >
              {{ item.title }}
            </span>
          </template>
        </div>
      </el-row>
      <div class="b-flex stat-tab-content">
        <div
          v-for="item in tabList"
          :key="item.type"
          :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']"
          @click="switchTab1(item.type, item.routerName, $event)"
        >
          <i :class="item.icon" class="b-mr-5"></i>
          {{ item.name }}
        </div>
      </div>
      <div class="tab-content" v-if="loadFinish">
        <router-view v-slot="{ Component }">
          <component
            ref="child"
            :is="Component"
            v-model="condition"
            @reset="reset"
          />
        </router-view>
      </div>
    </div>
  </div>
</template>
<script>
import { ref, reactive, toRefs, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import store from 'src/store/index.js'

import Category from './components/Category'
export default {
  name: 'Index',
  components: { Category },
  props: {},
  setup() {
    const tab = ref('')
    const child = ref(null)
    const route = useRoute()
    const router = useRouter()
    if (route.path.indexOf('/rank/index') > -1) {
      tab.value = 'index'
    } else {
      tab.value = 'search'
    }
    const tabList = [
      {
        type: 'index',
        routerName: 'rankIndex',
        name: 'ランキング',
        icon: 'fa fa-th-list'
      },
      {
        type: 'search',
        routerName: 'rankSearch',
        name: 'こだわり検索',
        icon: 'fas  fa-search'
      }
    ]

    function switchTab1(tab1, name) {
      tab.value = tab1
      router.push({ name, query: { Cpage: route.query?.Cpage || 'rakuten' } })
      breadCrumb.value.pop()
      breadCrumb.value.push({
        title: tab.value === 'index' ? 'ランキング' : 'こだわり検索'
      })
    }

    function jumpToSearch(keyword) {
      if (tab.value === 'search') {
        child.value.condition.key_word = keyword
        child.value.search()
      } else {
        router.push({
          name: 'rankSearch',
          query: { keyword, Cpage: route.query.Cpage || 'rakuten' }
        })
      }
    }
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      conditionRef: null,
      loadFinish: false
    })
    const condition = ref({
      cid_path: route.query?.cid_path || ''
    })
    const breadCrumb = ref([])
    function changeBreadcrumbAndSearch(value) {
      changeBreadcrumb(value)
      child.value.search()
    }
    function changeBreadcrumb(value) {
      breadCrumb.value = []
      breadCrumb.value = value

      breadCrumb.value.unshift({
        title: state.market.replace(
          state.market[0],
          state.market[0].toUpperCase()
        )
      })
      breadCrumb.value.push({
        title: tab.value === 'index' ? 'ランキング' : 'こだわり検索'
      })
    }

    function changeCid(param, flag = true) {
      if (!param.unique_key) {
        state.conditionRef.clickAll()
      } else {
        state.conditionRef.expandAndNodeClick(
          state.conditionRef.getCurrentNode(param.unique_key).data,
          state.conditionRef.getCurrentNode(param.unique_key)
        )
      }
    }

    function reset() {
      state.conditionRef.reset()
    }

    function loadFinish() {
      state.loadFinish = true
    }

    watch(
      () => route.query?.Cpage,
      (newVal, old) => {
        if (newVal !== old) {
          state.market = route.query?.Cpage || 'rakuten'
          condition.value.market = route.query?.Cpage || 'rakuten'
          tab.value = 'index'
        }

        if (
          newVal === 'amazon' &&
          (!getAllAuthPro('ServicePackSuperAdmin') ||
            !getAllAuthPro('ServicePackAdmin'))
        ) {
          window.location.href = `${process.env.BASEURL}/share?market=2`
        }
      },
      {
        immediate: true
      }
    )

    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }

    return {
      ...toRefs(state),
      condition,
      tabList,
      tab,
      switchTab1,

      jumpToSearch,
      child,
      changeBreadcrumbAndSearch,
      changeBreadcrumb,
      breadCrumb,
      changeCid,
      reset,
      loadFinish
    }
  }
}
</script>
<style lang="scss" scoped>
.tab-content {
  background: #fff;
  box-shadow: 0 2px 3px #00000026;
  min-height: 666px;
  padding: 20px;
}
</style>
