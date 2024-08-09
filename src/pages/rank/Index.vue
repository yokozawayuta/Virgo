<template>
  <div class="main-content">
    <div class="left-content">
      <Category
        ref="conditionRef"
        :market="market"
        type="rank"
        v-model="condition"
        @search="changeBreadcrumbAndSearch"
        @changeBreadcrumb="changeBreadcrumb"
      ></Category>
    </div>
    <div class="right-content">
      <el-row>
        <div class="stat-breadCrumb">
          <template v-if="breadCrumb.length === 0">
            Loading...
          </template>
          <template v-else>
            <span v-for="(item, index) in breadCrumb" :key="index">
              <span class="split" v-if="index !== 0">></span>
              <span
                :class="{ active: index < breadCrumb.length - 2 && index > 0 }"
                @click="() => { if(index < breadCrumb.length - 2 && index > 0) changeCid(item) }"
              >
                {{ item.title }}
              </span>
            </span>
          </template>
        </div>
      </el-row>
      <div class="b-flex stat-tab-content">
        <div
          v-for="item in TAB_LIST"
          :key="item.type"
          :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']"
          @click="switchTab(item.routerName, $event)"
        >
          <i :class="item.icon" class="b-mr-5"></i>
          {{ item.name }}
        </div>
      </div>
      <div class="tab-content">
        <router-view v-if="loadFinish" v-slot="{ Component }">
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
import { ref, reactive, toRefs, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import Category from './components/Category'

import store from '@/store/index.js'

export default {
  name: 'RankIndex',
  components: { Category },
  setup() {
    const router = useRouter()
    const route = useRoute()
    const cidPath = route.query?.cid_path || ''
    const market = route.query?.Cpage || 'rakuten'
    // ref
    const child = ref(null)
    const breadCrumb = ref([])
    const condition = ref({
      cid_path: cidPath
    })
    // reactive
    const state = reactive({
      market,
      conditionRef: null,
      loadFinish: false
    })
    const TAB_LIST = [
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
        icon: 'fas fa-search'
      }
    ]
    // computed
    const tab = computed(() => route.path.includes('search') ? 'search' : 'index')


    /**
     * 更新面包屑并执行搜索 / パンくずリストを更新し、検索実行
     * @param {Object} value Category.vue > state.parentArr
     */
    function changeBreadcrumbAndSearch(value) {
      changeBreadcrumb(value)
      if(child.value){
        child.value.search()
      }
    }


    /**
     * 更新面包屑导航 / パンくずリストを更新する
     */
    function updateBreadcrumb() {
      const title = tab.value === 'index' ? 'ランキング' : 'こだわり検索'
      breadCrumb.value.pop()
      breadCrumb.value.push({ title })
    }


    /**
     * 切换标签页 / タブを切り替える
     * @param {String} name 切换的标签页名称 / タブ名
     */
    function switchTab(name) {
      updateBreadcrumb()
      router.push({ name, query: { Cpage: route.query?.Cpage || 'rakuten' } })
    }


    /**
     * 跳转到搜索页面并更新搜索关键字 / 検索ページに遷移し、キーワードを更新
     * @param {String} keyword 搜索关键字 / 検索キーワード
     */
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


    /**
     * 创建面包屑内容 / パンくずリストの内容を作成する
     * @param {Object} value 更新用值 / 更新用の値
     */
    function changeBreadcrumb(value) {
      breadCrumb.value = [
        {
          title: state.market.replace(
            state.market[0],
            state.market[0].toUpperCase()
          )
        },
        ...value,
        {
          title: tab.value === 'index' ? 'ランキング' : 'こだわり検索'
        }
      ];
      state.loadFinish = true
    }

    /**
     * 更新category ID并执行相应操作 / カテゴリIDを更新し追加操作を実行
     * @param {Object} param category ID类别信息 / カテゴリID情報
     * @param {Boolean} flag 是否执行额外操作 / 追加操作を実行するかどうか
     */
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


    /**
     * 重置所有条件 / 条件リセット
     */
    function reset() {
      state.conditionRef.reset()
    }


    /**
     * 获取所有授权信息 / 認証情報を取得する
     * @param {String} auth
     * @returns {Object} 所有授权信息 / すべての認証情報
     */
    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }


    watch(
      () => route.query?.Cpage,
      (newVal, old) => {
        if (newVal !== old) {
          state.market = route.query?.Cpage || 'rakuten'
          condition.value.market = route.query?.Cpage || 'rakuten'
        }
        if (
          newVal === 'amazon' &&
          !getAllAuth('SuperAdmin') &&
          !getAllAuth('Admin')
        ) {
          window.location.href = `${process.env.BASEURL}/share?market=2`
        }
      },
      {
        immediate: true
      }
    )

    return {
      ...toRefs(state),
      condition,
      TAB_LIST,
      tab,
      switchTab,
      jumpToSearch,
      child,
      changeBreadcrumbAndSearch,
      changeBreadcrumb,
      breadCrumb,
      changeCid,
      reset,
    }
  }
}
</script>
<style lang="scss" scoped>
.left-content {
  margin-top: 20px
}

.tab-content {
  background: #fff;
  box-shadow: 0 2px 3px #00000026;
  min-height: 666px;
  padding: 20px;
}
</style>
