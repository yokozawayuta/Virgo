<template>
  <div class="item">
    <ItemBreadcrumbOld :filterKeyword="filterKeyword" />
    <Calculation
      :market="market"
      :syncLocal="true"
      @change="windowReload"
      classType="save-to-local-type"
    ></Calculation>
    <!-- 商品分析のタブ -->
    <div class="b-flex">
      <a
        class="stat-tab stat-tab-active"
        @click.prevent="linkTo('catalogList', $event)"
        :href="url1"
      >
        <span>
          <q-icon name="fas fa-folder-open"></q-icon>
          {{ $t('$allFolders') }}
        </span>
      </a>
      <a
        class="stat-tab link"
        @click.prevent="linkTo('searchItem', $event)"
        :href="url2"
      >
        <span>
          <q-icon name="fas fa-search"></q-icon>
          {{ $t('$searchItem') }}
        </span>
      </a>
      <a
        class="stat-tab link"
        @click.prevent="linkTo('searchKeyword', $event)"
        :href="url3"
      >
        <span>
          <q-icon name="fas fa-search"></q-icon>
          {{ $t('$searchKeyword') }}
          <span class="new-badge">New!</span>
        </span>
      </a>
    </div>

    <div class="main-box item" :key="pageKey">
      <el-row :gutter="20">
        <el-col :span="16">
          <Condition
            icon="fas fa-folder"
            :market="market"
            @closeRename="closeRename"
          />
        </el-col>
        <el-col :span="8">
          <AddItemPanel icon="fas fa-thumbtack" :market="market" />
        </el-col>
      </el-row>

      <ResultTable />
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, provide, reactive, onMounted, toRefs } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { $t } from '@/boot/i18n'
import Calculation from '@/components/Calculation'
import { ItemBreadcrumbOld } from '@/components/pages/item/'
import AddItemPanel from '@/components/pages/item/catalogList/AddItemPanel.vue'
import Condition from '@/components/pages/item/catalogList/Condition.vue'
import ResultTable from '@/components/pages/item/catalogList/Table.vue'
import { filterParams } from '@/util'

export default defineComponent({
  name: 'ItemCatalogListIndex',
  components: {
    ItemBreadcrumbOld,
    Condition,
    AddItemPanel,
    ResultTable,
    Calculation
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
    const ngListRef = ref([])
    provide('ngList', ngListRef)

    const filterKeyword = ref(history.state?.catalogName)
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      catalogId: null,
      url1: '',
      url2: '',
      url3: '',
      catalogTitle: history.state.catalogTitle
        ? history.state.catalogTitle
        : 'ALL'
    })
    state.url1 = `${process.env.BASEURL}/v/item/catalogList?Cpage=${
      state.market
    }&catalogName=${state.catalogTitle === 'ALL' ? '' : state.catalogTitle}`
    state.url2 = `${process.env.BASEURL}/v/item/search?Cpage=${state.market}&catalogId=0`
    state.url3 = `${process.env.BASEURL}/v/item/searchKeyword?Cpage=${state.market}&catalogId=0`
    const linkTo = (name, $event) => {
      if ($event.ctrlKey || $event.metaKey) {
        window.open(name === 'searchItem' ? state.url2 : state.url1)
      } else {
        router.push({
          name,
          state: {
            catalogTitle: state.catalogTitle,
            catalogId: state.catalogId
          },
          query: filterParams({
            Cpage: state.market,
            catalogId: state.catalogId
          })
        })
      }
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

    const pageKey = ref(1)
    function windowReload() {
      pageKey.value++
    }
    return {
      ...toRefs(state),
      filterKeyword,
      linkTo,
      closeRename,
      windowReload,
      pageKey
    }
  }
})
</script>

<style lang="scss" scoped>
.new-badge {
  display: inline-block;
  background-color: #f56c6c;
  color: #fff;
  font-size: 10px;
  font-weight: bold;
  padding: 2px 6px;
  border-radius: 3px;
  margin-left: 6px;
  vertical-align: middle;
  line-height: 1.2;
}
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
