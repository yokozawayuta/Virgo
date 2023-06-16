<template>
  <div class="item">
    <ItemBreadcrumbOld
      :catalogTitle="catalogTitle"
      :filterKeyword="filterKeywordRef"
    />
    <div class="b-flex">
      <div class="tab2 active2">
        <span>
          <q-icon name="fas fa-cubes"></q-icon>
          {{ $t('$itemAll') }}
        </span>
      </div>
      <div v-if="market === 'amazon' && catalogId !== 0" class="tab2 link">
        <span @click="linkTo('itemTrend')">
          <q-icon name="fas fa-chart-line"></q-icon>
          {{ $t('$trendItem') }}
        </span>
      </div>
    </div>
    <div class="main-box">
      <Condition />
      <ResultTable
        v-if="market === 'rakuten' || market === 'yahoo'"
        :filterKeywordRef="filterKeywordRef"
      />
      <ResultTableAmazon v-else :filterKeywordRef="filterKeywordRef" />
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

import { ItemBreadcrumbOld } from 'src/components/pages/item/'

import Condition from 'src/pages/item/itemList/Condition'
import ResultTable from 'src/pages/item/itemList/Table'
import ResultTableAmazon from 'src/pages/item/itemList/TableAmazon'

export default defineComponent({
  components: {
    ItemBreadcrumbOld,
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
    // provides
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
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      catalogId: history.state.catalogId ? history.state.catalogId : 0,
      catalogTitle: history.state.catalogName
        ? history.state.catalogName
        : 'ALL',
      isTop: route.path.indexOf('itemList') > -1
    })
    const filterKeywordRef = ref(history.state?.catalogName)

    const linkTo = (name) => {
      router.push({
        name,
        query: { Cpage: state.market, catalogId: state.catalogId }
      })
    }

    watch(
      () => compareItemsRef.value.length,
      (newVal) => {
        localStorage.setItem(
          'item-compareItems',
          JSON.stringify(compareItemsRef.value)
        )
      }
    )

    onMounted(() => {
      const status = JSON.parse(
        localStorage.getItem('item-compareItems') || '[]'
      )
      if (status.length) {
        compareItemsRef.value = status
      }
    })

    return {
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
  padding: 0 20px 20px;
}

.tab2 {
  &.link {
    background: transparent;

    &:hover {
      background: #fff;
    }
  }
}
</style>
