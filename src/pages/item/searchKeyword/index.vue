<template>
  <ItemBreadcrumbOld :catalogId="catalogId" :catalogTitle="catalogTitle" />
  <Calculation
    :market="market"
    :syncLocal="true"
    @change="noop"
    classType="save-to-local-type"
  ></Calculation>

  <div class="b-flex">
    <a
      class="stat-tab link"
      @click.prevent="linkTo('catalogList', $event)"
      :href="url1"
    >
      <span>
        <q-icon name="fas fa-folder"></q-icon>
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
      class="stat-tab stat-tab-active"
      @click.prevent
      :href="url3"
    >
      <span>
        <q-icon name="fas fa-search"></q-icon>
        {{ $t('$searchKeyword') }}
        <span class="new-badge">New!</span>
      </span>
    </a>
  </div>

  <div class="main-box item">
    <el-row :gutter="20">
      <el-col :span="16">
        <ConditionFrame title="検索" icon="fas fa-sliders-h">
          <el-form label-width="150px" label-position="left" class="kw-form">
            <el-form-item :label="$t('$category')">
              <CategoryCascade
                :cidPath="cidPath"
                type="all"
                @callback="getCategory"
              />
            </el-form-item>
            <el-form-item label="キーワード検索">
              <div class="kw-inputs">
                <el-input v-model="keyword" placeholder="キーワードを入力" class="q-mr-sm kw-input" clearable />
              </div>
            </el-form-item>
            <el-form-item label="単語の数">
              <el-input
                  v-model.number="minWords"
                  type="number"
                  :min="1"
                  :max="10"
                  class="q-mr-sm num-input--compact"
                  placeholder="最小"
                />
                〜
                <el-input
                  v-model.number="maxWords"
                  type="number"
                  :min="1"
                  :max="20"
                  class="q-mr-sm num-input--compact"
                  placeholder="最大"
                />
                <NButton colorType="blue" @click="onSearch">
                  {{ $t('$search') }}
                </NButton>
            </el-form-item>
          </el-form>
        </ConditionFrame>
      </el-col>
      <el-col :span="8">
        <ConditionFrame title="商品への追跡キーワード追加" icon="fas fa-folder">
          <div class="keyword-note">※検索してチェックをつけたキーワードを商品に追加します。</div>
          <div class="folder-row q-mb-sm">
            <NSelectAddNewFolder v-model="selectedFolder" :dataList="folderOptions" class="folder-select" @openModal="openCreate" />
          </div>
          <div class="folder-row q-mb-sm">
            <el-select
              v-model="selectedItem"
              placeholder="商品を選択"
              class="item-select"
              filterable
              :disabled="!selectedFolder || itemsInFolder.length === 0"
            >
              <el-option
                v-for="item in itemsInFolder"
                :key="item.unique_item_code"
                :label="item.item_title"
                :value="item.unique_item_code"
              />
            </el-select>
          </div>
          <div class="folder-row">
            <NButton colorType="green" @click="onAddCombined" class="full-width-btn">追加</NButton>
          </div>
        </ConditionFrame>
      </el-col>
    </el-row>

    <ResultFrame>
      <ChartFrame>
        <template #title>
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" /> キーワード一覧
        </template>
        <template #content>
          <div class="table-content" v-loading2="loading">
            <NTable ref="tableRef" border stripe :tableData="tableData" :tableName="tableName" :multipleSelect="true" />
          </div>
        </template>
      </ChartFrame>
    </ResultFrame>
  </div>
</template>

<script>
import { defineComponent, reactive, toRefs, onMounted, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { downloadCsv, downloadExcel } from '@/util/'
import { getCatalogs, searchKeyword, setKeywordTrack, getItemList, RESPONSE_CODE_SUCCESS } from '@/api/item'
import { ElMessage } from 'element-plus'
import { ConditionFrame, NButton, ChartFrame, ResultFrame, NTable } from '@/components/'
import NSelectAddNewFolder from '@/components/form/NSelectAddNewFolder.vue'
import CategoryCascade from '@/components/CategoryCascade.vue'
import { ItemBreadcrumbOld } from '@/components/pages/item/'
import Calculation from '@/components/Calculation'

export default defineComponent({
  name: 'SearchKeyword',
  components: {
    ItemBreadcrumbOld,
    Calculation,
    ConditionFrame,
    ChartFrame,
    ResultFrame,
    NButton,
    NTable,
    NSelectAddNewFolder,
    CategoryCascade
  },
  setup() {
    const router = useRouter()
    const route = useRoute()

    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      catalogId: route.query?.catalogId ? route.query.catalogId : 0,
      catalogTitle: history.state?.catalogName ? history.state.catalogName : 'ALL',
      url1: '',
      url2: '',
      url3: ''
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
          query: { Cpage: state.market, catalogId: state.catalogId }
        })
      }
    }

    const noop = () => {}
    const ui = reactive({
      keyword: '',
      minWords: 1,
      maxWords: null,
      cidPath: '',
      lastValidCidPath: '',
      folderOptions: [],
      selectedFolder: '',
      selectedItem: '',
      itemsInFolder: [],
      loading: false,
      tableName: [],
      tableData: []
    })
    const tableRef = ref(null)

    const buildTable = () => {
      ui.tableName = [
        { type: 'selection', width: 40, fixed: 'left' },
        { label: 'キーワード', prop: 'keyword', minWidth: 140, align: 'left', fixed: 'left' },
        {
          label: '検索トレンド',
          prop: 'trend',
          minWidth: 160,
          align: 'left',
          render: (_h, scope) => {
            const kw = scope?.keyword || ''
            if (!kw) return ''
            const q = encodeURIComponent(kw)
            const url = `https://trends.google.com/trends/explore?hl=ja&geo=JP&q=${q}`
            return (
              <a href={url} target="_blank" rel="noopener" title="Google Trends で見る">
                Google Trends
              </a>
            )
          }
        },
        { label: '商品数', prop: 'item_count', minWidth: 80, align: 'right' },
        { label: '直近30日', minWidth: 160, children: [
          { label: '売上', prop: 'last30_sales', minWidth: 80, align: 'right' },
          { label: '販売量', prop: 'last30_num', minWidth: 80, align: 'right' }
        ]},
        { label: '直近14日', minWidth: 160, children: [
          { label: '売上', prop: 'last14_sales', minWidth: 80, align: 'right' },
          { label: '販売量', prop: 'last14_num', minWidth: 80, align: 'right' }
        ]},
        { label: '直近7日', minWidth: 160, children: [
          { label: '売上', prop: 'last7_sales', minWidth: 80, align: 'right' },
          { label: '販売量', prop: 'last7_num', minWidth: 80, align: 'right' }
        ]}
      ]
    }

    const onSearch = async () => {
      ui.loading = true
      try {
        // Send the selected cid_path as-is (each category already carries its cid_path)
        const cidPathToSend = ui.cidPath || ''

        const params = {
          cid_path: cidPathToSend || ui.lastValidCidPath || '',
          market: state.market,
          keyword: ui.keyword || '',
          num_min: ui.minWords || 1,
          num_max: ui.maxWords || 5
        }
        console.info('[DEBUG] POST /api/item/search-keyword payload:', params)
        const { data: res } = await searchKeyword(params)
        console.info('[DEBUG] RESP /api/item/search-keyword:', res)
        const list = res?.data?.list || []
        ui.tableData = Array.isArray(list)
          ? list.map((it) => ({
              keyword: Array.isArray(it.words) ? it.words.join(' ') : '',
              trend: '',
              item_count: it.item_count ?? 0,
              last30_sales: it.last_30_days_sales ?? 0,
              last30_num: it.last_30_days_num ?? 0,
              last14_sales: it.last_14_days_sales ?? 0,
              last14_num: it.last_14_days_num ?? 0,
              last7_sales: it.last_7_days_sales ?? 0,
              last7_num: it.last_7_days_num ?? 0,
              words_count: it.words_count,
              is_traced: it.is_traced,
              top_items: it.top_items || []
            }))
          : []
      } catch (e) {
        console.error('[ERROR] Failed to search keywords:', e)
        ui.tableData = []
      } finally {
        ui.loading = false
      }
    }
    const onAddCombined = async () => {
      try {
        const rows = tableRef?.value?.getSelectionRows?.() || []
        const keywords = rows.map((r) => r.keyword).filter(Boolean)
        
        if (!ui.selectedFolder) {
          ElMessage.warning('フォルダを選択してください')
          return
        }
        if (!ui.selectedItem) {
          ElMessage.warning('商品を選択してください')
          return
        }
        if (keywords.length === 0) {
          ElMessage.warning('追加するキーワードを選択してください')
          return
        }
        
        const payload = {
          market: state.market,
          unique_item_code: ui.selectedItem,
          keywords
        }
        
        console.info('[DEBUG] POST /item/set-keyword-track payload:', payload)
        const { data: res } = await setKeywordTrack(payload)
        console.info('[DEBUG] RESP /item/set-keyword-track:', res)
        
        if (res?.code === RESPONSE_CODE_SUCCESS) {
          ElMessage.success(`${keywords.length}件のキーワードを追加しました`)
          // Clear selection
          tableRef?.value?.clearSelection?.()
        } else {
          ElMessage.error(res?.message || '追加に失敗しました')
        }
      } catch (e) {
        console.error('[ERROR] Failed to add keywords:', e)
        ElMessage.error('追加に失敗しました')
      }
    }
    const getCategory = (category) => {
      ui.cidPath = category
      if (category) ui.lastValidCidPath = category
    }
    const onDownload = (type) => {
      const header = ['キーワード','検索トレンド','商品数','直近30日_売上','直近30日_販売量','直近14日_売上','直近14日_販売量','直近7日_売上','直近7日_販売量']
      const rows = ui.tableData.map(r => [r.keyword,r.trend,r.item_count,r.last30_sales,r.last30_num,r.last14_sales,r.last14_num,r.last7_sales,r.last7_num])
      if (type === 'xls') downloadExcel([header, ...rows]); else downloadCsv([header, ...rows])
    }
    const openCreate = () => {}

    const fetchFolders = async () => {
      try {
        const { data: res } = await getCatalogs({ market: state.market, need_count: 0 }, { mock: true })
        const list = res?.data?.list || []
        ui.folderOptions = list.map(x => ({ label: x.catalog_title, value: x.catalog_id }))
        if (ui.folderOptions.length) ui.selectedFolder = ui.folderOptions[0].value
      } catch (e) {}
    }

    const fetchItemsInFolder = async () => {
      if (!ui.selectedFolder) {
        ui.itemsInFolder = []
        ui.selectedItem = ''
        return
      }
      
      try {
        const { data: res } = await getItemList({
          market: state.market,
          catalog_id: ui.selectedFolder,
          page: 1,
          page_size: 1000
        })
        
        const list = res?.data?.list || []
        ui.itemsInFolder = list.map(item => ({
          unique_item_code: item.unique_item_code,
          item_title: item.item_title || item.info?.item_title || '商品名不明'
        }))
        
        // Reset selected item when folder changes
        ui.selectedItem = ''
      } catch (e) {
        console.error('[ERROR] Failed to fetch items:', e)
        ui.itemsInFolder = []
        ui.selectedItem = ''
      }
    }

    // Watch for folder changes
    watch(() => ui.selectedFolder, () => {
      fetchItemsInFolder()
    })

    onMounted(() => { buildTable(); fetchFolders(); })

    return {
      ...toRefs(state),
      linkTo,
      noop,
      ...toRefs(ui),
      onSearch,
      onAddCombined,
      onDownload,
      getCategory,
      openCreate,
      tableRef
    }
  }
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

.kw-form .kw-inputs { display: flex; align-items: center; }
.folder-row { display: flex; align-items: center; }
.folder-select { width: 100%; }
.item-select { width: 100%; }
.full-width-btn { width: 100%; }
.num-input--compact { width: 80px; }
.keyword-note {
  color: #000;
  font-size: 12px;
  margin-bottom: 12px;
  line-height: 1.4;
}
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
