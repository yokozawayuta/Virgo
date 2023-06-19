<template>
  <div class="item">
    <ItemBreadcrumbOld :filterKeyword="filterKeyword" v-if="isOld" />
    <Suspense v-else>
      <ItemBreadCrumb :current-bread-crumb="currentBreadCrumb" />
      <template #fallback>
        <p style="padding: 0 26px">Loading...</p>
      </template>
    </Suspense>
    <div class="b-flex">
      <div class="tab2 active2">
        <span>
          <q-icon name="fas fa-cubes"></q-icon>
          {{ $t('$allFolders') }}
        </span>
      </div>
      <div class="tab2 link" @click="linkTo('searchItem')">
        <span>
          <q-icon name="fas fa-chart-line"></q-icon>
          {{ $t('$searchItem') }}
        </span>
      </div>
    </div>
    <div class="main-box item">
      <Condition icon="fas fa-sliders-h" />
      <ResultTable ref="listRef" />
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, provide, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { ItemBreadCrumb, ItemBreadcrumbOld } from 'src/components/pages/item/'

import Condition from './Condition'
import ResultTable from './Table'

export default defineComponent({
  name: 'ItemCatalogListIndex',
  components: {
    ItemBreadCrumb,
    ItemBreadcrumbOld,
    Condition,
    ResultTable
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const showDialogRef = ref(false)
    provide('showDialog', showDialogRef)
    const refreshRef = ref(false)
    provide('refresh', refreshRef)
    const filterKeyword = ref(history.state?.catalogName)
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      catalogId: null,
      catalogTitle: history.state.catalogTitle
        ? history.state.catalogTitle
        : 'ALL'
    })
    const linkTo = (name) => {
      router.push({
        name,
        state: { catalogTitle: state.catalogTitle, catalogId: state.catalogId },
        query: { Cpage: state.market, catalogId: state.catalogId }
      })
    }
    // FIXME:
    // 古いパンくずリストを使うかどうか
    const isOld = true
    const currentBreadCrumb = ref([])
    return {
      filterKeyword,
      linkTo,
      isOld,
      currentBreadCrumb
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
  padding: 0 20px 20px;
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
