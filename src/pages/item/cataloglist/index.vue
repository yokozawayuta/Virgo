<template>
  <div class="item">
    <ItemBreadcrumbOld :filterKeyword="filterKeyword" />
    <div class="b-flex">
      <div class="stat-tab stat-tab-active">
        <span>
          <q-icon name="fas fa-folder-open"></q-icon>
          {{ $t('$allFolders') }}
        </span>
      </div>
      <div class="stat-tab link" @click="linkTo('searchItem')">
        <span>
          <q-icon name="fas fa-search"></q-icon>
          {{ $t('$searchItem') }}
        </span>
      </div>
    </div>
    <div class="main-box item">
      <Condition icon="fas fa-sliders-h" @closeRename="closeRename" />
      <ResultTable />
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, provide, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'

import { ItemBreadcrumbOld } from 'src/components/pages/item/'
import Condition from 'src/components/pages/item/catalogList/Condition.vue'
import ResultTable from 'src/components/pages/item/catalogList/Table.vue'

export default defineComponent({
  name: 'ItemCatalogListIndex',
  components: {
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
    const catalogTitlesRef = ref(false)
    provide('catalogTitles', catalogTitlesRef)
    const canDeleteItemCountRef = ref([])
    provide('can_delete_item_count', canDeleteItemCountRef)
    const canNotDeleteItemCountRef = ref([])
    provide('cannot_delete_item_count', canNotDeleteItemCountRef)
    const isAllDeleteRef = ref([])
    provide('isAllDelete', isAllDeleteRef)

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

    const closeRenameRef = ref(0)
    provide('closeRename', closeRenameRef)
    const closeRename = () => {
      closeRenameRef.value++
    }
    onMounted(() => {
      if (route.query.Cpage === 'amazon') {
        document.title = $t('$asinAnalysis') + '- Nint'
      }
    })
    return {
      filterKeyword,
      linkTo,
      closeRename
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
