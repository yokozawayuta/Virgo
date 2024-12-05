<template>
  <div class="item">
    <Breadcrumb
      :breadcrumb="breadcrumb"
    />
    <Calculation
      :market="market"
      :syncLocal="true"
      @change="windowReload"
      classType="save-to-local-type"
    />

    <div class="b-flex">
      <a
        class="stat-tab"
        :class="{
          link: currentTab !== 'tracked-items',
          'stat-tab-active': currentTab === 'tracked-items'
        }"
        @click.prevent="linkTo('tracked-items', $event)"
        :href="url1"
      >
        <span>
          <q-icon name="fas fa-folder" />
          {{ $t('$trackingList') }}
        </span>
      </a>
      <a
        class="stat-tab"
        :class="{
          link: currentTab !== 'search',
          'stat-tab-active': currentTab === 'search'
        }"
        @click.prevent="linkTo('search', $event)"
        :href="url2"
      >
        <span>
          <q-icon name="fas fa-search" />
          {{ $t('$keywordSearch') }}
        </span>
      </a>
    </div>

    <div class="main-box item">
      <Condition
        icon="fas fa-sliders-h"
        :currentTab="currentTab"
        :params="params"
        @resetDefaultSort = "resetDefaultSort"
        @updateState = "updateState"
        @search = "search"
        @postSeoItems="postSeoItems"
        ref="conditionRef"
      />
      <RecommendKeywords
        :recommendKeywords="recommendKeywords"
      />
      <KeywordSeoTable
        v-if="market === 'rakuten'"
        :params="params"
        @setRecommendKeywords="setRecommendKeywords"
        @updateState="updateState"
        ref="childKeywordSeoTable"
      />
    </div>
  </div>
</template>

<script>
import { defineComponent, reactive, toRefs, ref, onMounted , provide} from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'
import { breadcrumbUtils } from 'src/util'

import { Breadcrumb } from 'src/components/'
import Calculation from 'src/components/Calculation'
import Condition from 'src/components/pages/seo/Condition.vue'
import KeywordSeoTable from 'src/components/pages/seo/KeywordSeoTable.vue'
import RecommendKeywords from 'src/components/pages/seo/RecommendKeywords.vue'


export default defineComponent({
  name: 'Search',
  components: {
    Breadcrumb,
    Condition,
    KeywordSeoTable,
    Calculation,
    RecommendKeywords
  },

  setup() {
    const route = useRoute()
    const router = useRouter()

    const market = route.query?.Cpage || 'rakuten'
    const path = route.path.split('/').filter(segment => segment)
    const kit = breadcrumbUtils()

    const state = reactive({
      market,
      params: {
        showCategory: false,
        cidPath: '',
        itemName: '',
        isOpen: ['1'],
        minKeyNum: 0,
        maxKeyNum: 0,
        sortType : 'last_30_sales',
        sortOder : 'desc',
        page: 1,
        pageSize: 20
      },
      currentTab: route.name || 'search',
      url1: `${process.env.BASEURL}/v/seo/tracked-items`,
      url2: `${process.env.BASEURL}/v/seo/search`,
      recommendKeywords: [],
      keywordItemInfo: [],
      myCurPage: 1,
      myTotalNum: 1,
      breadcrumb: [
        ...kit.getBreadcrumb(market, path, route.query),
      ]
    })

    const linkTo = (name, $event) => {
      if ($event.ctrlKey || $event.metaKey) {
        window.open(name === 'tracked-items' ? state.url1 : state.url2)
      } else {
        router.push({
          name, query: { Cpage: state.market }
        })
        state.currentTab = name
      }
    }

    const conditionRef = ref(null)
    const windowReload = () => {
      if (state.market === 'rakuten' || state.market === 'yahoo') {
        if (conditionRef.value) {
          conditionRef.value.search()
        }
      }
    }
    // reset default sort params
    const resetDefaultSort = ()=>{
      childKeywordSeoTable.value.defaultSort.prop='last_30_sales'
      childKeywordSeoTable.value.defaultSort.order='descending'
    }
    // update state params
    const updateState = (data) => {
      if(data){
        state.params = {
          ...state.params,
          ...data
        }
      }
    }
    const setRecommendKeywords =(recommendKeywords)=>{
      state.recommendKeywords = recommendKeywords
    }
    // build request requestParams
    const getRequestParams = ()=>{
      const requestParams= {
        market : state.market ,
        cid_path : state.params.cidPath ,
        item_keyword : state.params.itemName ,
        key_num_min : state.params.minKeyNum ,
        key_num_max : state.params.maxKeyNum ,
        sort_type : state.params.sortType,
        order_type : state.params.sortOder,
        page_size : state.params.pageSize
      }

      // Remove invalid parameters
      if(isNaN(parseFloat(requestParams.key_num_min,10))){
        delete requestParams.key_num_min
      }
      if(isNaN(parseFloat(requestParams.key_num_max,10))){
        delete requestParams.key_num_max
      }

      return requestParams
    }

    provide('requestParams',getRequestParams)
    onMounted(() => {
      const params=getRequestParams();
      if (!params.cid_path && !params.item_keyword) {
        return
      }
      search()
    })

    const childKeywordSeoTable = ref(null)
    const search = async (data) => {
      updateState(data)
      const params=getRequestParams();

      // ジャンルと商品名をチェック
      if (!params.cid_path && !params.item_keyword) {
        ElMessage.error($t('$genreOrNameMsg'))
        return
      }
      // キーワードをチェック
      if(params.key_num_max<1){
        ElMessage.error($t('$keywordNumMsg'))
        return
      }
      if(params.key_num_min && params.key_num_max){
        if(params.key_num_min > params.key_num_max){
          ElMessage.error($t('$keywordNumMsg'))
          return
        }
      }
      // pagination query
      childKeywordSeoTable.value.fetchItemData()
    }

    return {
      ...toRefs(state),
      linkTo,
      search,
      windowReload,
      updateState,
      resetDefaultSort,
      setRecommendKeywords,
      conditionRef,
      childKeywordSeoTable,
    }
  }
})
</script>

<style lang="scss" scoped>
:deep(.el-collapse-item__wrap) {
  background-color: #FAFAFA;
}

.main-box {
  background: #fff;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  margin-bottom: 40px;
  padding: 20px;
}

.stat-tab {
  // FIXME: unknown color
  // background: #E6E9F4;
}

.stat-tab-active {
  background: #fff;
}
</style>
