<template>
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
      :href="trackedItemsUrl"
    >
      <span>
        <q-icon name="fas fa-folder"></q-icon>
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
      :href="searchUrl"
    >
      <span>
        <q-icon name="fas fa-search"></q-icon>
        {{ $t('$keywordSearch') }}
      </span>
    </a>
  </div>
  <div class="main-box item">
    <Condition
      v-if="market === 'rakuten'"
      currentTab = "tracked-items"
      :trackedItems = "trackedItems"
      @resetDefaultSort = "resetDefaultSort"
      @updateState = "updateState"
      @search = "search"
      @postSeoItems = "postSeoItems"
      ref = "conditionRef"
    />
    <SeoTable
      v-if="market === 'rakuten'"
      :params = "params"
      @search = "search"
      @updateState = "updateState"
      ref = "childSeoTable"
    />
  </div>
</template>

<script>

import { defineComponent, reactive, toRefs, ref, onMounted , provide} from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { setSeoItemByUrl } from 'src/api/seo'
import { breadcrumbUtils } from 'src/util'

import { Breadcrumb } from 'src/components/'
import Calculation from 'src/components/Calculation'
import Condition from 'src/components/pages/seo/Condition.vue'
import SeoTable from 'src/components/pages/seo/SeoTable.vue'

import { $t } from '@/boot/i18n'
export default defineComponent({
  name: 'SearchItem',
  components: {
    Breadcrumb,
    SeoTable,
    Condition,
    Calculation,
  },
  setup(_, { emit }) {
    const router = useRouter()
    const route = useRoute()

    const market = route.query?.Cpage || 'rakuten'
    const path = route.path.split('/').filter(segment => segment)
    const kit = breadcrumbUtils()

    const state = reactive({
      market:route.query?.Cpage || 'rakuten',
      params: {
        showCategory: false,
        cidPath: '',
        itemName: '',
        group: '',
        rpp: 2,
        isOpen: ['1'],
        sortType : 'last_30_sales',
        sortOder : 'desc',
        page: 1,
        pageSize: 20
      },
      currentTab: route.name || 'search',
      trackedItems : [],
      trackedItemsUrl: `${process.env.BASEURL}/v/seo/tracked-items`,
      searchUrl: `${process.env.BASEURL}/v/seo/search`,
      breadcrumb: [
        ...kit.getBreadcrumb(market, path, route.query)
      ]
    })

    const linkTo = (name, $event) => {
      if ($event.ctrlKey || $event.metaKey) {
        window.open(
          name === 'tracked-items'
            ? state.trackedItemsUrl
            : state.searchUrl
        )
      } else {
        router.push({
          name, query: { Cpage: state.market }
        })
        state.currentTab = name
      }
    }
    // reset default sort params
    const resetDefaultSort = ()=>{
      childSeoTable.value.defaultSort.prop='last_30_sales'
      childSeoTable.value.defaultSort.order='descending'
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

    // return request parames
    const getRequestParams = ()=>{
      return {
        market : state.market ,
        cid_path : state.params.cidPath ,
        item_keyword : state.params.itemName ,
        group : state.params.group ,
        is_rpp : state.params.rpp ,
        sort_type : state.params.sortType,
        order_type : state.params.sortOder,
        page_size : state.params.pageSize
      }
    }
    const setTrackedItems = (trackedItems)=>{
      state.trackedItems=trackedItems
    }

    provide('requestParams',getRequestParams)
    provide('setTrackedItems',setTrackedItems)
    const childSeoTable = ref(null)
    const search = async (data) => {
      updateState(data)
      childSeoTable.value.fetchItemData()
    }

    // request api ,to add item by shop url
    const postSeoItems = async (itemUrl) => {
      try {
        await setSeoItemByUrl({
          market:state.market,
          item_url: itemUrl
        })
        ElMessage.success($t('$traceItemSuccess'))
        await search()
      } catch(e) {
        ElMessage.warning($t('$traceItemFail'))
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

    onMounted(() => {
      search()
    })

    return {
      ...toRefs(state),
      linkTo,
      search,
      postSeoItems,
      windowReload,
      resetDefaultSort,
      updateState,
      conditionRef,
      childSeoTable
    }
  },
})
</script>

<style scoped lang="scss">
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
