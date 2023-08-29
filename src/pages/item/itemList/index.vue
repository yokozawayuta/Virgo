<template>
  <div class="item">
    <!-- <Suspense>
      <ItemBreadCrumb :current-bread-crumb="currentBreadCrumb" />
      <template #fallback>
        <p style="margin: 0; padding: 26px 0">Loading...</p>
      </template>
    </Suspense> -->

    <div class="b-flex">
      <div class="stat-tab stat-tab-active">
        <span>
          <font-awesome-icon :icon="['fas', 'rectangle-list']" />
          {{ $t('$itemAll') }}
        </span>
      </div>
      <div
        v-if="catalogId * 1 > 0"
        class="stat-tab link"
        @click="linkTo('itemTrend')"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'chart-bar']" />
          {{ $t('$trendItem') }}
        </span>
      </div>
      <div
        v-if="catalogId > 0 && market !== 'amazon'"
        class="stat-tab link"
        @click="linkTo('itemTrack')"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'eye']" />
          {{ $t('$trackItem') }}
        </span>
      </div>
    </div>
    <div class="main-box">
      <Condition @search="search" @asin="asin" />
      <ResultTable
        v-if="market === 'rakuten' || market === 'yahoo'"
        ref="child"
      />
      <ResultTableAmazon v-else ref="child" />
    </div>
  </div>
</template>

<script>
import {
  defineComponent,
  reactive,
  toRefs,
  ref,
  provide,
  watch,
  onMounted
} from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'

// import ItemBreadCrumb from 'src/components/pages/item/breadCrumb/ItemBreadCrumb.vue'
import Condition from 'src/components/pages/item/itemList/Condition.vue'
import ResultTable from 'src/components/pages/item/itemList/Table.vue'
import ResultTableAmazon from 'src/components/pages/item/itemList/TableAmazon.vue'

export default defineComponent({
  components: {
    // ItemBreadCrumb,
    Condition,
    ResultTable,
    ResultTableAmazon
  },
  provides: [
    'showDialog',
    'showDialog2',
    'showDialog3',
    'compareItems',
    'refresh'
  ],
  setup() {
    const route = useRoute()
    const router = useRouter()
    const showDialogRef = ref(false)
    provide('showDialog', showDialogRef)
    const showDialog2Ref = ref(false)
    provide('showDialog2', showDialog2Ref)
    const showDialog3Ref = ref(false)
    provide('showDialog3', showDialog3Ref)
    const compareItemsRef = ref([])
    provide('compareItems', compareItemsRef)
    const refreshRef = ref(false)
    provide('refresh', refreshRef)
    const ngListRef = ref([])
    provide('ngList', ngListRef)
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      catalogId: null,
      catalogTitle: history.state.catalogTitle
        ? history.state.catalogTitle
        : 'ALL',
      isTop: route.path.indexOf('itemList') > -1
    })
    const filterKeywordRef = ref(history.state?.catalogName)

    if (history.state.catalogId) {
      state.catalogId = history.state.catalogId
    } else if (route.query?.catalogId) {
      state.catalogId = route.query.catalogId
    } else {
      state.catalogId = 0
    }

    const linkTo = (name) => {
      router.push({
        name,
        state: { catalogTitle: state.catalogTitle, catalogId: state.catalogId },
        query: { Cpage: state.market, catalogId: state.catalogId }
      })
    }

    watch(
      () => compareItemsRef.value.length,
      (newVal) => {
        localStorage.setItem(
          state.market + 'CompareItems',
          JSON.stringify(compareItemsRef.value)
        )
      }
    )

    onMounted(() => {
      const status = JSON.parse(
        localStorage.getItem(state.market + 'CompareItems') || '[]'
      )
      if (status.length) {
        compareItemsRef.value = status
      }
      if (route.query.Cpage === 'amazon') {
        document.title = $t('$asinAnalysis') + '- Nint'
      }
    })

    const child = ref(null)
    const search = (filterWord) => {
      child.value.fetchItemData('search', filterWord)
    }
    const asin = (filterWord) => {
      child.value.fetchItemData('asin', filterWord)
    }

    const currentBreadCrumb = ref([])
    if (state.market !== 'amazon') {
      currentBreadCrumb.value.push({ linkName: $t('$itemAll') })
    } else {
      currentBreadCrumb.value.push({ linkName: $t('$asinList') })
    }

    if (filterKeywordRef.value) {
      currentBreadCrumb.value.push({
        linkName: `「${filterKeywordRef.value}」で検索`
      })
    }

    return {
      child,
      search,
      asin,
      ngListRef,

      currentBreadCrumb,
      linkTo,
      filterKeywordRef,
      ...toRefs(state)
    }
  }
})
</script>

<style lang="scss" scoped>
.main-box {
  background: #fff;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  margin-bottom: 40px;
  padding: 20px;
}

.tab2 {
  &.active2 {
    background: #fff;
  }

  &.link {
    background: transparent;

    &:hover {
      background: #fff;
    }
  }
}
</style>
