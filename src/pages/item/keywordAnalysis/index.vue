<template>
  <div class="item">
    <ItemBreadcrumbOld
      :catalogTitle="catalogTitle"
      :catalogId="catalogId"
      :itemTitle="itemTitle"
      v-if="!form"
    />
    <Calculation
      :market="market"
      :syncLocal="true"
      @change="windowReload"
      classType="save-to-local-type"
    ></Calculation>
    <!-- タブ -->
    <div class="b-flex">
      <a
        class="stat-tab link"
        :href="form ? url2 : url1"
        @click.prevent="
          form ? linkTo('shopItemDetail', $event) : linkTo('itemRankTrend', $event)
        "
      >
        <span>
          <font-awesome-icon :icon="['fas', 'info-circle']" />
          {{ $t('$gotoItemDetail') }}
        </span>
      </a>
      <a
        class="stat-tab link"
        @click.prevent="
          form
            ? linkTo('shopItemDetailTrack', $event)
            : linkTo('itemTrackFromItemList', $event)
        "
        :href="form ? url4 : url3"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'eye']" />
          {{ $t('$trackItem') }}
        </span>
      </a>
      <a class="stat-tab stat-tab-active" :href="url5" @click.prevent>
        <span>
          <font-awesome-icon :icon="['fas', 'chart-line']" />
          キーワード追跡
          <span class="new-badge">New!</span>
        </span>
      </a>
    </div>

    <div class="main-box item">
      <!-- サブタブ（露出追跡 / レコメンド検索） -->
      <el-tabs
        v-model="activeTab"
        @update:modelValue="onTabChange"
        @tab-change="onTabChange"
        @tab-click="onTabClick"
      >
        <!-- 露出追跡タブ -->
        <el-tab-pane label="検索順位モニタリング" name="track">
          <el-row :gutter="20">
            <el-col :span="3" class="thumb-col">
              <div class="thumb-box">
                <img v-if="itemImage" :src="itemImage" class="thumb" alt="thumb" />
                <div v-else class="thumb thumb--placeholder"></div>
              </div>
            </el-col>
            <el-col :span="21">
              <ConditionFrame title="詳細表示条件" icon="fas fa-sliders-h">
                <div class="item-meta item-meta--inline q-mb-sm">
                  <div class="item-title" :title="itemTitle">{{ itemTitle }}</div>
                  <div class="item-shop" :title="shopTitle">{{ shopTitle }}</div>
                </div>
                <el-form label-width="120px" label-position="left" class="kw-form compact-form" @submit.prevent>
                  <el-row :gutter="10">
                    <el-col :span="24">
                      <el-form-item label="ジャンル">
                        <div class="table-category genre compact-genre">
                          <template v-if="genrePath.length > 0">
                            <span v-for="(part, idx) in genrePath" :key="idx">
                              <span v-if="idx > 0" class="red"> » </span>
                              <span class="genre-text">{{ part }}</span>
                            </span>
                          </template>
                        </div>
                      </el-form-item>
                    </el-col>
                    <el-col :span="24">
                      <el-form-item label="追跡キーワード">
                        <div class="track-input-row">
                          <el-input
                            v-model="trackKeyword"
                            placeholder="キーワードを入力"
                            class="kw-input"
                            clearable
                            @keyup.enter="onAddCombined"
                          />
                          <NButton colorType="green" @click="onAddCombined" class="track-add-btn">
                            追加
                          </NButton>
                          <NButton colorType="blue" @click="goToRecommendTab" class="track-recommend-btn">
                            ジャンル頻出ワードからキーワードを探す
                          </NButton>
                        </div>
                      </el-form-item>
                      <div class="keyword-desc q-mt-sm text-grey-8" style="font-size: 12px; line-height: 1.5; margin-left: 120px;">
                        <div>任意のキーワードにて、非ログイン状態でPCからモール内検索を行った際の、当該商品の表示順位が表現されます。</div>
                        <div>各モール1ページ目のみ対象となり、2ページ目以降に当該ページが存在していた場合は圏外となります。</div>
                        <div>登録後、翌日分から反映されます。</div>
                        <div>枠数に限りがあるため、不要なキーワードは削除頂くことをお勧めします。</div>
                      </div>
                    </el-col>
                  </el-row>
                </el-form>
              </ConditionFrame>
            </el-col>
          </el-row>

          <div class="result-header-custom">
            <q-icon name="fas fa-tachometer-alt"></q-icon>
            <span>{{ $t('$result') }}</span>
            <NButton 
              colorType="blue" 
              class="all-keywords-btn" 
              @click="openAllKeywordsList"
            >
              すべてのキーワード一覧
            </NButton>
          </div>
          <div class="result-main">
            <ChartFrame>
              <template #title>
                <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
                追跡キーワード一覧
                <div class="title-stats-inline">
                  <div>キーワード追跡枠数({{ keywordCount }}/{{ keywordLimit }})</div>
                </div>
              </template>
              <template #btns>
                <div class="q-mr-xs">
                  <NButton colorType="white" class="btn" @click="onDownloadTrack('xls')">
                    <q-icon class="fas fa-download q-mr-xs"></q-icon>
                    XLS DL
                  </NButton>
                </div>
                <div class="q-mr-md">
                  <NButton colorType="white" class="btn" @click="onDownloadTrack('csv')">
                    <q-icon class="fas fa-download q-mr-xs"></q-icon>
                    CSV DL
                  </NButton>
                </div>
              </template>
              <template #dl-info>
                <div class="title-header-actions">
                  <NButton colorType="red" @click="onDeleteSelected" class="delete-btn">
                    選択したキーワードを削除
                  </NButton>
                </div>
              </template>
              <template #content>
                <div class="table-content" v-loading2="trackLoading">
                  <NTable
                    ref="trackTableRef"
                    border
                    stripe
                    :tableData="trackTableDisplay"
                    :tableName="trackTableName"
                    :multipleSelect="true"
                  />
                </div>
              </template>
            </ChartFrame>
          </div>
        </el-tab-pane>

        <!-- レコメンド検索タブ -->
        <el-tab-pane label="ジャンル頻出ワード" name="recommend">
          <el-row :gutter="20">
            <el-col :span="3" class="thumb-col">
              <div class="thumb-box">
                <img v-if="itemImage" :src="itemImage" class="thumb" alt="thumb" />
                <div v-else class="thumb thumb--placeholder"></div>
              </div>
            </el-col>
            <el-col :span="21">
              <ConditionFrame title="検索" icon="fas fa-sliders-h">
                <div class="item-meta item-meta--inline q-mb-sm">
                  <div class="item-title" :title="itemTitle">{{ itemTitle }}</div>
                  <div class="item-shop" :title="shopTitle">{{ shopTitle }}</div>
                </div>
                <el-form label-width="120px" label-position="left" class="kw-form compact-form">
                  <el-row :gutter="10">
                    <el-col :span="24">
                      <el-form-item label="ジャンル">
                        <div class="table-category genre compact-genre">
                          <template v-if="genrePath.length > 0">
                            <span v-for="(part, idx) in genrePath" :key="idx">
                              <span v-if="idx > 0" class="red"> » </span>
                              <span class="genre-text">{{ part }}</span>
                            </span>
                          </template>
                        </div>
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <el-row :gutter="10">
                    <el-col :span="12">
                      <el-form-item label="キーワード検索" :label-width="120" class="inline-compact">
                        <el-input
                          v-model="recommendKeyword"
                          placeholder="キーワードを入力"
                          class="kw-input"
                          clearable
                        />
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item label="単語の数" :label-width="80" class="inline-compact">
                        <div class="recommend-inline-row">
                          <el-input
                            v-model.number="minWords"
                            type="number"
                            :min="1"
                            :max="10"
                            class="q-mr-sm num-input--compact"
                            placeholder="最小"
                          />
                          <span class="q-mx-sm">〜</span>
                          <el-input
                            v-model.number="maxWords"
                            type="number"
                            :min="1"
                            :max="20"
                            class="q-mr-sm num-input--compact"
                            placeholder="最大"
                          />
                          <NButton colorType="blue" @click="onSearchRecommend" class="recommend-search-btn">
                            {{ $t('$search') }}
                          </NButton>
                        </div>
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <div class="keyword-desc q-mt-sm text-grey-8" style="font-size: 12px; line-height: 1.5;">
                    <div>当該アイテムが所属するジャンルで前月売上Top300アイテムの”商品名”を分解し頻出のワードを表示しています。</div>
                    <div>キーワード検索欄に文字列を入力すると、当該の文字列を含むキーワードが表示されます。</div>
                  </div>
                </el-form>
              </ConditionFrame>
            </el-col>
          </el-row>

          <ResultFrame>
            <ChartFrame>
              <template #title>
                <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
                キーワード一覧
                <div class="title-stats-inline">
                  <div>キーワード追跡枠数({{ keywordCount }}/{{ keywordLimit }})</div>
                </div>
              </template>
              <template #btns>
                <div class="q-mr-xs">
                  <NButton colorType="white" class="btn" @click="onDownloadRecommend('xls')">
                    <q-icon class="fas fa-download q-mr-xs"></q-icon>
                    XLS DL
                  </NButton>
                </div>
                <div class="q-mr-md">
                  <NButton colorType="white" class="btn" @click="onDownloadRecommend('csv')">
                    <q-icon class="fas fa-download q-mr-xs"></q-icon>
                    CSV DL
                  </NButton>
                </div>
              </template>
              <template #dl-info>
                <div class="title-header-actions">
                  <NButton colorType="green" @click="onAddToFolder" class="add-keyword-btn">
                    チェックしたキーワードを商品に追加
                  </NButton>
                </div>
              </template>
              <template #content>
                <div class="table-content" v-loading2="recommendLoading">
                  <NTable
                    ref="recommendTableRef"
                    border
                    stripe
                    :tableData="recommendTableData"
                    :tableName="recommendTableName"
                    :multipleSelect="true"
                    :row-class-name="getRecommendRowClass"
                    :selectable="isRecommendRowSelectable"
                  />
                </div>
              </template>
            </ChartFrame>
          </ResultFrame>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- フォルダ作成モーダル -->
    <CreateFolderModal v-model="showCreateModal" @submit="handleCreateFolder" />
  </div>
</template>

<script>
import { defineComponent, toRefs, reactive, onMounted, computed, ref, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'
import { getItemInfo, getCatalogs, getItemList, getItemTrendDetail, getKeywordRecommend, setKeywordTrack, getItemKeywordTrackList, delKeywordTrack, addCatalog, RESPONSE_CODE_SUCCESS, noticeItems } from '@/api/item'
import { getAllParentTitle } from '@/api/genre'
import { ConditionFrame, NButton, ChartFrame, ResultFrame, NTable } from '@/components/'

import CreateFolderModal from '@/components/form/CreateFolderModal.vue'
import { ItemBreadcrumbOld } from '@/components/pages/item/'
import Calculation from '@/components/Calculation'
import { initDate } from '@/pages/shop/commonJs/date.js'

import { $t } from '@/boot/i18n'
import { numFormat, downloadCsv, downloadExcel } from '@/util/'

export default defineComponent({
  name: 'itemKeywordAnalysis',
  components: {
    ItemBreadcrumbOld,
    Calculation,
    ConditionFrame,
    ChartFrame,
    ResultFrame,
    NButton,
    NTable,

    CreateFolderModal
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const state = reactive({
      catalogTitle: '',
      form: route.path.indexOf('/shop') > -1,
      market: route.query?.Cpage || 'rakuten',
      platform_shop_code: '',
      catalogId: '',
      url1: '',
      url2: '',
      url3: '',
      url4: '',
      url5: ''
    })

    state.catalogTitle = route.query?.catalogTitle || history.state?.catalogTitle
    const currentCode = route.query.unique_item_code || route.query.unique_item_codes || ''
    state.url1 = `${process.env.BASEURL}/v/item/detail?Cpage=${
      state.market
    }&catalogId=${
      route.query?.catalogId || ''
    }&unique_item_code=${encodeURIComponent(currentCode)}`
    state.url2 = `${process.env.BASEURL}/v/shop/shopItemDetail?Cpage=${
      state.market
    }&platform_shop_code=${encodeURIComponent(
      route.query.platform_shop_code || ''
    )}&unique_item_code=${encodeURIComponent(
      currentCode
    )}&item_code=${route.query.item_code || ''}&from=shop&type_local=${
      route.query?.type_local || ''
    }`
    state.url3 = `${process.env.BASEURL}/v/item/trackFromDetail?Cpage=${
      state.market
    }&catalogId=${
      route.query?.catalogId || ''
    }&unique_item_codes=${encodeURIComponent(currentCode)}`
    state.url4 = `${process.env.BASEURL}/v/shop/shopItemDetailTrack?Cpage=${
      state.market
    }&unique_item_codes=${encodeURIComponent(
      route.query.unique_item_code
    )}&from=true&platform_shop_code=${encodeURIComponent(
      route.query.platform_shop_code || ''
    )}&item_code=${route.query.item_code || ''}&type_local=${
      route.query?.type_local || ''
    }`
    state.url5 = `${process.env.BASEURL}/v/item/keywordAnalysis?Cpage=${
      state.market
    }&catalogId=${route.query?.catalogId || ''}&unique_item_code=${encodeURIComponent(
      currentCode
    )}`

    const linkTo = (name, $event) => {
      if ($event.ctrlKey || $event.metaKey) {
        const map = {
          shopItemDetail: state.url2,
          itemRankTrend: state.url1,
          shopItemDetailTrack: state.url4,
          itemTrackFromItemList: state.url3
        }
        window.open(map[name] || state.url5)
      } else {
        const base = {
          Cpage: state.market,
          catalogId: route.query.catalogId,
          platform_shop_code: route.query?.platform_shop_code,
          item_code: route.query?.item_code,
          type_local: route.query?.type_local
        }
        if (name === 'itemTrackFromItemList' || name === 'shopItemDetailTrack') {
          base.unique_item_codes = currentCode
        } else {
          base.unique_item_code = currentCode
        }
        router.push({ name, state: {}, query: base })
      }
    }

    // UI state
    const ui = reactive({
      itemImage: '',
      itemTitle: '',
      shopTitle: '',
      genreText: '',
      cidPath: '',
      activeTab: route.query?.tab || 'track',
      // Recommend tab
      recommendKeyword: '',
      minWords: 1,
      maxWords: null,
      recommendLoading: false,
      recommendTableName: [],
      recommendTableData: [],
      // Track tab
      trackKeyword: '',
      itemInput: '',
      trackLoading: false,
      trackTableName: [],
      trackTableData: [],
      trackSampleRow: {
        __sample: true,
        keyword: 'サンプルキーワード',
        words_count: 1,
        last_spider_time: '2024-01-01 00:00:00',
        rank_ads: '-',
        rank_normal: '-'
      },
      // Common
      folderOptions: [],
      selectedFolder: '',
      itemTrackedInFolder: false,
      itemTrackedInAnyFolder: false,
      trackSelectedFolder: '',
      showCreateModal: false,
      // Dynamic counts for display
      keywordCount: 0,
      keywordLimit: 25,
      itemCount: 0,
      itemLimit: 500
    })
    const recommendTableRef = ref(null)
    const trackTableRef = ref(null)

    const splitGenre = (text) => {
      if (!text || typeof text !== 'string') return []
      const parts = text
        .split(/\s*[»›＞>/→]\s*/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
      return parts
    }
    const genrePath = computed(() => splitGenre(ui.genreText))
    const trackTableDisplay = computed(() =>
      ui.trackTableData.length > 0 ? ui.trackTableData : [ui.trackSampleRow]
    )

    const normalizeTabName = (tab) => {
      if (typeof tab === 'string' || typeof tab === 'number') return String(tab)
      return tab?.props?.name || tab?.paneName?.value || tab?.paneName || tab?.name || ''
    }

    const onTabChange = (tab) => {
      const tabName = normalizeTabName(tab)
      if (!tabName) return

      if (ui.activeTab !== tabName) {
        ui.activeTab = tabName
      }

      // Update URL query parameter
      if (route.query?.tab !== tabName) {
        const query = { ...route.query, tab: tabName }
        router.replace({ query })
      }
      
      // Fetch track keywords when switching to track tab
      if (tabName === 'track') {
        fetchTrackKeywords()
      } else if (tabName === 'recommend') {
        onSearchRecommend()
      }
    }

    const onTabClick = (pane) => {
      const tabName = normalizeTabName(pane)
      if (tabName) onTabChange(tabName)
    }

    // Watch for tab changes from URL
    watch(() => route.query?.tab, (newTab) => {
      if (!newTab) return
      if (newTab !== ui.activeTab) {
        ui.activeTab = newTab
      }
      if (newTab === 'track') {
        fetchTrackKeywords()
      } else if (newTab === 'recommend') {
        onSearchRecommend()
      }
    })

    // Watch for folder changes in track tab
    watch(() => ui.trackSelectedFolder, () => {
      if (ui.activeTab === 'track') {
        fetchTrackKeywords()
      }
    })



    // Function to check if row is selectable
    const isRecommendRowSelectable = (row) => {
      // Return true (selectable) if NOT traced
      return !row.is_traced
    }

    const buildRecommendTable = () => {
      ui.recommendTableName = [
        { type: 'selection', width: 60, fixed: 'left', selectable: isRecommendRowSelectable },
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
              <NButton
                colorType="white"
                size="small"
                onClick={() => window.open(url, '_blank')}
                title="Google Trends で見る"
              >
                Google Trends
              </NButton>
            )
          }
        },
        { label: '商品数', prop: 'item_count', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(scope.item_count) },
        {
          label: $t('$lastSaleAll2'),
          minWidth: 480,
          children: [
            {
              label: '直近7日',
              minWidth: 160,
              children: [
                { label: '売上', prop: 'last7_sales', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(Math.round(scope.last7_sales / 1000)) },
                { label: '販売量', prop: 'last7_num', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(scope.last7_num) }
              ]
            },
            {
              label: '直近14日',
              minWidth: 160,
              children: [
                { label: '売上', prop: 'last14_sales', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(Math.round(scope.last14_sales / 1000)) },
                { label: '販売量', prop: 'last14_num', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(scope.last14_num) }
              ]
            },
            {
              label: '直近30日',
              minWidth: 160,
              children: [
                { label: '売上', prop: 'last30_sales', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(Math.round(scope.last30_sales / 1000)) },
                { label: '販売量', prop: 'last30_num', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(scope.last30_num) }
              ]
            }
          ]
        }
      ]
    }

    const buildTrackTable = () => {
      ui.trackTableName = [
        { type: 'selection', width: 60, fixed: 'left' },
        { label: 'キーワード', prop: 'keyword', minWidth: 140, align: 'left', fixed: 'left' },
        {
          label: '単語の数',
          prop: 'words_count',
          minWidth: 100,
          align: 'right'
        },
        {
          label: '最新取得日時',
          prop: 'last_spider_time',
          minWidth: 150,
          align: 'left',
          render: (h, scope) => {
            return scope.last_spider_time || '取得中'
          }
        },
        {
          label: '<PR>サーチ広告表示順位(PC)',
          prop: 'rank_ads',
          minWidth: 170,
          align: 'right',
          render: (h, scope) => {
            const val = scope.rank_ads
            if (val === null || val === undefined || val === '' || val === '0' || val === 0 || val === '-') {
              return '圏外(2ページ目以降)'
            }
            return val
          }
        },
        {
          label: '<organic>直近表示順位',
          prop: 'rank_normal',
          minWidth: 150,
          align: 'right',
          render: (h, scope) => {
            const val = scope.rank_normal
            if (val === null || val === undefined || val === '' || val === '0' || val === 0 || val === '-') {
              return '圏外(2ページ目以降)'
            }
            return val
          }
        },
        {
          label: '操作',
          width: 80,
          render(h, scope) {
            return h(() => [
              h(
                'a',
                {
                  class: 'shop-operate',
                  href: `${process.env.BASEURL}/v/item/keywordApearDetail?Cpage=${state.market}`,
                  onClick: (e) => handleDetail(scope.keyword, e)
                },
                '詳細'
              )
            ])
          }
        }
      ]
    }

    const fetchParentGenres = async (cidPath) => {
      if (!cidPath) return
      try {
        const { data: res } = await getAllParentTitle({
          market: state.market,
          cid_path: cidPath
        })
        const titles = res?.data?.list
          ?.map((item) => item?.title || item?.cid_path_title)
          ?.filter(Boolean)
        if (titles && titles.length > 0) {
          ui.genreText = titles.join(' » ')
        }
      } catch (e) {
        console.error('[ERROR] Failed to fetch parent genres:', e)
      }
    }

    const fetchItem = async () => {
      try {
        const { data: res } = await getItemInfo({
          market: state.market,
          unique_item_codes: [decodeURIComponent(currentCode)]
        }, { mock: true })
        const info = res?.data?.list?.[0] || {}
        ui.cidPath = info.cid_path || info.info?.cid_path || ui.cidPath
        ui.itemImage = info.item_image || info.info?.item_image || ''
        ui.genreText = info.cid_path_title || info.info?.cid_path_title || ''
        ui.itemTitle = info.item_title || info.info?.item_title || ''
        ui.shopTitle = info.shop_title || info.info?.shop_title || ''
        if (!ui.genreText) {
          const d = initDate(state.market)
          const { data } = await getItemTrendDetail({
            market: state.market,
            unique_item_code: decodeURIComponent(currentCode),
            date_start: d.dateStart,
            date_end: d.dateEnd
          }, { mock: true })
          const cr = data?.data?.category_rank || []
          if (cr.length > 0) {
            ui.genreText = cr[cr.length - 1]?.cid_path_title || cr[0]?.cid_path_title || ''
            ui.cidPath = cr[cr.length - 1]?.cid_path || cr[0]?.cid_path || ui.cidPath
          }
        }
        await fetchParentGenres(ui.cidPath)
      } catch (e) {
        // ignore
      }
    }

    const fetchFolders = async () => {
      try {
        const { data: res } = await getCatalogs({ market: state.market, need_count: 0 }, { mock: true })
        const list = res?.data?.list || []
        ui.folderOptions = list.map((x) => ({ label: x.catalog_title, value: x.catalog_id }))
        const catalogIdFromRoute = route.query?.catalogId
        const matchedFolder = ui.folderOptions.find((f) => String(f.value) === String(catalogIdFromRoute))
        if (matchedFolder) {
          ui.selectedFolder = matchedFolder.value
          ui.trackSelectedFolder = matchedFolder.value
        } else if (ui.folderOptions.length) {
          ui.selectedFolder = ui.folderOptions[0].value
          ui.trackSelectedFolder = ui.folderOptions[0].value
        }
        if (!matchedFolder && String(catalogIdFromRoute || '0') === '0') {
          await checkItemInAnyFolder()
        }
      } catch (e) {
        // ignore
      }
    }

    const fetchItemsInFolder = async () => {
      console.info('[DEBUG] fetchItemsInFolder called, selectedFolder:', ui.selectedFolder)
      if (!ui.selectedFolder) {
        ui.itemTrackedInFolder = false
        return
      }
      
      try {
        const params = {
          market: state.market,
          catalog_id: ui.selectedFolder,
          page: 1,
          page_size: 1000
        }
        console.info('[DEBUG] getItemList params:', params)
        const { data: res } = await getItemList(params)
        console.info('[DEBUG] getItemList response:', res)
        
        const list = res?.data?.list || []
        const currentItem = decodeURIComponent(currentCode || '')
        console.info('[DEBUG] Looking for currentItem:', currentItem, 'in list of', list.length, 'items')
        ui.itemTrackedInFolder = Array.isArray(list)
          ? list.some((item) => item.unique_item_code === currentItem)
          : false
        if (ui.itemTrackedInFolder) {
          ui.itemTrackedInAnyFolder = true
        }
        console.info('[DEBUG] itemTrackedInFolder:', ui.itemTrackedInFolder)
      } catch (e) {
        console.error('[ERROR] Failed to fetch items:', e)
        ui.itemTrackedInFolder = false
      }
    }

    const checkItemInAnyFolder = async () => {
      try {
        if (!ui.folderOptions.length) return
        const currentItem = decodeURIComponent(currentCode || '')
        if (!currentItem) return

        ui.itemTrackedInAnyFolder = false
        for (const folder of ui.folderOptions) {
          const params = {
            market: state.market,
            catalog_id: folder.value,
            page: 1,
            page_size: 1000
          }
          const { data: res } = await getItemList(params)
          const list = res?.data?.list || []
          if (Array.isArray(list) && list.some((item) => item.unique_item_code === currentItem)) {
            ui.itemTrackedInAnyFolder = true
            if (!route.query?.catalogId || String(route.query?.catalogId) === '0') {
              ui.selectedFolder = folder.value
              ui.trackSelectedFolder = folder.value
            }
            return
          }
        }
      } catch (e) {
        console.error('[ERROR] Failed to check item in any folder:', e)
      }
    }

    // Watch for folder changes
    watch(() => ui.selectedFolder, () => {
      fetchItemsInFolder()
    })

    const fetchTrackKeywords = async () => {
      if (!ui.trackSelectedFolder) return
      
      ui.trackLoading = true
      try {
        const params = {
          market: state.market,
          unique_item_code: decodeURIComponent(currentCode || ''),
          catalog_id: ui.trackSelectedFolder
        }
        console.info('[DEBUG] POST /api/item/get-item-keyword-track-list payload:', params)
        const { data: res } = await getItemKeywordTrackList(params)
        console.info('[DEBUG] RESP /api/item/get-item-keyword-track-list:', res)
        const list = res?.data?.list || []
        ui.trackTableData = Array.isArray(list)
          ? list.map((it) => ({
              keyword: it.keyword || '',
              words_count: it.words_count ?? '',
              last_spider_time: it.last_spider_time || '',
              rank_ads: it.rank_ads ?? '',
              rank_normal: it.rank_normal ?? ''
            }))
          : []
        // Update counts from response
        if (res?.data?.notice_keyword_limit !== undefined) ui.keywordLimit = res.data.notice_keyword_limit
        if (res?.data?.notice_keyword_count !== undefined) ui.keywordCount = res.data.notice_keyword_count
      } catch (e) {
        console.error('[ERROR] Failed to fetch track keywords:', e)
        ui.trackTableData = []
      } finally {
        ui.trackLoading = false
      }
    }


    const onSearchRecommend = async () => {
      ui.recommendLoading = true
      try {
        // Ensure track keywords are loaded for checking is_traced
        if (ui.trackTableData.length === 0) {
            await fetchTrackKeywords()
        }

        const params = {
          unique_item_code: decodeURIComponent(currentCode || ''),
          market: state.market,
          keyword: ui.recommendKeyword || '',
          num_min: ui.minWords || 1,
          num_max: ui.maxWords || 5
        }
        console.info('[DEBUG] POST /api/item/get-keyword-recommend payload:', params)
        const { data: res } = await getKeywordRecommend(params)
        console.info('[DEBUG] RESP /api/item/get-keyword-recommend:', res)
        const list = res?.data?.list || []

        // Update counts from response
        if (res?.data?.notice_keyword_limit !== undefined) ui.keywordLimit = res.data.notice_keyword_limit
        if (res?.data?.notice_keyword_count !== undefined) ui.keywordCount = res.data.notice_keyword_count
        
        // Create a Set of tracked keywords for efficient lookup
        const trackedKeywords = new Set(ui.trackTableData.map(t => t.keyword))

        ui.recommendTableData = Array.isArray(list)
          ? list.map((it) => {
              const pick = (...keys) => {
                for (const k of keys) {
                  const v = it?.[k]
                  if (v !== undefined && v !== null) return v
                }
                return 0
              }
              const keyword = Array.isArray(it.words) ? it.words.join(' ') : it.keyword || ''
              // Check API's is_traced OR client-side tracked keywords match
              const isTraced = (it.is_traced ?? false) || trackedKeywords.has(keyword)

              return {
                keyword: keyword,
                trend: '',
                last30_sales: pick('last_30_days_sales', 'last30_days_sales', 'last_30_sales'),
                last30_num: pick('last_30_days_num', 'last30_days_num', 'last_30_num'),
                last14_sales: pick('last_14_days_sales', 'last14_days_sales', 'last_14_sales'),
                last14_num: pick('last_14_days_num', 'last14_days_num', 'last_14_num'),
                last7_sales: pick('last_7_days_sales', 'last7_days_sales', 'last_7_sales'),
                last7_num: pick('last_7_days_num', 'last7_days_num', 'last_7_num'),
                item_count: pick('item_count', 'item_cnt'),
                is_traced: isTraced,
                words_count: pick('words_count', 'wordsLength'),
                words_hash_id: it.words_hash_id,
                raw_words: it.words
              }
            })
          : []
          
        // Auto-check traced rows for visual clarity
        nextTick(() => {
          const table = recommendTableRef.value?.TableRef
          if (!table) return
          table.clearSelection?.()
          ui.recommendTableData.forEach((row) => {
            if (row.is_traced) {
              table.toggleRowSelection(row, true)
            }
          })
        })
      } catch (e) {
        ui.recommendTableData = []
      } finally {
        ui.recommendLoading = false
      }
    }

    const onDownloadRecommend = (type) => {
      const header = [
        'キーワード',
        'item_code',
        '商品数',
        '最近7日売上指数（千円）',
        '最近7日販売数量（個数）',
        '最近14日売上指数（千円）',
        '最近14日販売数量（個数）',
        '最近30日売上指数（千円）',
        '最近30日販売数量（個数）'
      ]
      const rows = ui.recommendTableData.map((r) => [
        r.keyword,
        (decodeURIComponent(currentCode || '')).split('@').pop(),
        r.item_count,
        Math.round(r.last7_sales / 1000),
        r.last7_num,
        Math.round(r.last14_sales / 1000),
        r.last14_num,
        Math.round(r.last30_sales / 1000),
        r.last30_num
      ])
      if (type === 'xls') downloadExcel([header, ...rows])
      else downloadCsv([header, ...rows])
    }

    const onDownloadTrack = (type) => {
      const header = [
        'キーワード',
        'item_code',
        '単語の数',
        '最新取得日時',
        '<PR>サーチ広告表示順位(PC)',
        '<organic>直近表示順位'
      ]
      
      const formatRank = (val) => {
        if (val === null || val === undefined || val === '' || val === '0' || val === 0 || val === '-') {
          return '圏外(2ページ目以降)'
        }
        return val
      }

      const rows = ui.trackTableData.map((r) => [
        r.keyword,
        (decodeURIComponent(currentCode || '')).split('@').pop(),
        r.words_count,
        r.last_spider_time || '取得中',
        formatRank(r.rank_ads),
        formatRank(r.rank_normal)
      ])

      if (type === 'xls') downloadExcel([header, ...rows])
      else downloadCsv([header, ...rows])
    }

    const onAddToFolder = async () => {
      try {
        console.info('[DEBUG] onAddToFolder called')
        console.info('[DEBUG] recommendTableRef:', recommendTableRef?.value)
        const rows = recommendTableRef?.value?.getSelectionRows?.() || []
        console.info('[DEBUG] Selected rows:', rows)
        const keywords = Array.from(
          new Set(
            rows
              .filter((r) => !r.is_traced)
              .map((r) => r.keyword)
              .filter(Boolean)
          )
        )
        console.info('[DEBUG] Keywords to add:', keywords)
        
        if (!ui.selectedFolder) {
          ElMessage.warning('フォルダを選択してください')
          return
        }
        if (!ui.itemTrackedInFolder && !ui.itemTrackedInAnyFolder) {
          ElMessage.warning('先に商品をフォルダに追加してください')
          return
        }
        if (keywords.length === 0) {
          ElMessage.warning('追加するキーワードを選択してください')
          return
        }
        
        const payload = {
          market: state.market,
          unique_item_code: decodeURIComponent(currentCode || ''),
          keywords
        }
        
        console.info('[DEBUG] POST /item/set-keyword-track payload:', payload)
        const { data: res } = await setKeywordTrack(payload)
        console.info('[DEBUG] RESP /item/set-keyword-track:', res)
        
        if (res?.code === RESPONSE_CODE_SUCCESS) {
          const registered = res?.data?.registered
          const skipped = res?.data?.skipped
          const addedCount = Array.isArray(registered) ? registered.length : keywords.length
          const skippedCount = Array.isArray(skipped) ? skipped.length : 0
          const message = skippedCount > 0
            ? `${addedCount}件のキーワードを追加しました（既に登録済み: ${skippedCount}件）`
            : `${addedCount}件のキーワードを追加しました`
          ElMessage.success(message)
          // Clear selection
          recommendTableRef?.value?.clearSelection?.()
          // Switch to track tab to show the updated list
          if (ui.activeTab === 'recommend') {
            onTabChange('track')
          }
        } else {
          ElMessage.error(res?.message || '追加に失敗しました')
        }
      } catch (e) {
        console.error('[ERROR] Failed to add keywords:', e)
        ElMessage.error('追加に失敗しました')
      }
    }
    const onAddItemToFolder = async () => {
      try {
        console.info('[DEBUG] onAddItemToFolder called')
        console.info('[DEBUG] selectedFolder:', ui.selectedFolder)
        if (!ui.selectedFolder) {
          ElMessage.warning('フォルダを選択してください')
          return
        }
        const uniqueItemCode = decodeURIComponent(currentCode || '')
        console.info('[DEBUG] uniqueItemCode:', uniqueItemCode)
        const payload = {
          market: state.market,
          unique_item_codes: [uniqueItemCode],
          catalog_id: String(ui.selectedFolder)
        }
        console.info('[DEBUG] POST /api/item/notice-items payload:', payload)
        const { data: res } = await noticeItems(payload)
        console.info('[DEBUG] RESP /api/item/notice-items:', res)
        if (res?.data?.success > 0) {
          ElMessage.success('商品をフォルダに追加しました')
          ui.itemTrackedInFolder = true
          // Re-check folder contents to keep state in sync
          fetchItemsInFolder()
        } else if (res?.code === RESPONSE_CODE_SUCCESS && res?.data?.success === 0) {
          ElMessage.warning('この商品は既にフォルダに追加されています')
          ui.itemTrackedInFolder = true
          fetchItemsInFolder()
        } else {
          ElMessage.error(res?.message || '商品の追加に失敗しました')
        }
      } catch (e) {
        console.error('[ERROR] Failed to add item to folder:', e)
        ElMessage.error('商品の追加に失敗しました')
      }
    }

    const onAddCombined = async () => {
      try {
        let rows = []
        // Get selection based on active tab
        if (ui.activeTab === 'recommend') {
            // NTable exposes getSelectionRows directly
            rows = recommendTableRef.value?.getSelectionRows?.() || []
        } else {
            rows = trackTableRef?.value?.getSelectionRows?.() || []
            // Filter sample data if checking track table
            rows = rows.filter((r) => !r.__sample)
        }

        let keywords = rows.map((r) => r.keyword).filter(Boolean)
        const extra = (ui.trackKeyword || '').trim()
        if (extra) keywords = Array.from(new Set([extra, ...keywords]))
        
        if (!ui.trackSelectedFolder) {
          ElMessage.warning('フォルダを選択してください')
          return
        }
        if (keywords.length === 0) {
          ElMessage.warning('追跡キーワードを入力するか、一覧から選択してください')
          return
        }
        // resolve unique item code
        let uniqueCode = decodeURIComponent(currentCode || '')
        const raw = (ui.itemInput || '').trim()
        const asinPattern = /^[A-Za-z0-9]{10}$/
        if (raw && state.market === 'amazon' && asinPattern.test(raw)) {
          uniqueCode = '3#:@#:@' + raw.toUpperCase()
        }
        const payload = {
          market: state.market,
          catalog_id: ui.trackSelectedFolder,
          unique_item_code: uniqueCode,
          keywords
        }
        console.info('[DEBUG] POST /api/item/set-keyword-track payload:', payload)
        const { data: res } = await setKeywordTrack(payload)
        console.info('[DEBUG] RESP /api/item/set-keyword-track:', res)
        if (res?.code === RESPONSE_CODE_SUCCESS) {
          // Refresh the track keywords list
          await fetchTrackKeywords()
          ElMessage.success('キーワードを追加しました')
           ui.trackKeyword = ''

          // If on recommend tab, switch to track tab
          if (ui.activeTab === 'recommend') {
             ui.activeTab = 'track'
             router.replace({ query: { ...route.query, tab: 'track' } })
             // Also clear selection on recommend table to avoid confusion when returning?
             // Actually fetchTrackKeywords + onSearchRecommend (when returning) will re-sync selection
             // But immediate switch implies we want to see the new keywords providing they are now tracked.
          }
        } else {
          ElMessage.error(res?.message || '追加に失敗しました')
        }
      } catch (e) {
        ElMessage.error('追加に失敗しました')
      }
    }

    const onDeleteSelected = async () => {
      try {
        const rows = (trackTableRef?.value?.getSelectionRows?.() || []).filter(
          (r) => !r.__sample
        )
        const keywords = rows.map((r) => r.keyword).filter(Boolean)
        
        if (keywords.length === 0) {
          ElMessage.warning('削除するキーワードを選択してください')
          return
        }
        
        const payload = {
          market: state.market,
          unique_item_code: decodeURIComponent(currentCode || ''),
          keywords
        }
        
        console.info('[DEBUG] POST /api/item/del-keyword-track payload:', payload)
        const { data: res } = await delKeywordTrack(payload)
        console.info('[DEBUG] RESP /api/item/del-keyword-track:', res)
        
        if (res?.code === RESPONSE_CODE_SUCCESS) {
          // Refresh the track keywords list
          await fetchTrackKeywords()
          ElMessage.success(`${keywords.length}件のキーワードを削除しました`)
        } else {
          ElMessage.error(res?.message || '削除に失敗しました')
        }
      } catch (e) {
        console.error('[ERROR] Failed to delete keywords:', e)
        ElMessage.error('削除に失敗しました')
      }
    }

    const handleDetail = (kw, evt) => {
      const base = {
        Cpage: state.market,
        catalogId: route.query.catalogId,
        platform_shop_code: route.query?.platform_shop_code,
        item_code: route.query?.item_code,
        type_local: route.query?.type_local,
        unique_item_code: decodeURIComponent(currentCode || ''),
        kw
      }
      if (evt && (evt.ctrlKey || evt.metaKey)) {
        const q = new URLSearchParams(base).toString()
        window.open(`${process.env.BASEURL}/v/item/keywordApearDetail?${q}`)
      } else {
        router.push({ name: 'itemKeywordApearDetail', state: {}, query: base })
      }
      if (evt) evt.preventDefault()
    }

    const openCreate = () => {
      ui.showCreateModal = true
    }

    const handleCreateFolder = async (folderName) => {
      try {
        const payload = {
          market: state.market,
          catalog_title: folderName
        }
        console.info('[DEBUG] POST /api/item/add-catalog payload:', payload)
        const { data: res } = await addCatalog(payload)
        console.info('[DEBUG] RESP /api/item/add-catalog:', res)
        if (res?.code === RESPONSE_CODE_SUCCESS) {
          ElMessage.success(`フォルダ「${folderName}」を作成しました`)
          // Refresh folder list
          await fetchFolders()
          // Select the newly created folder
          const newFolder = ui.folderOptions.find(f => f.label === folderName)
          if (newFolder) {
            ui.selectedFolder = newFolder.value
            ui.trackSelectedFolder = newFolder.value
          }
        } else {
          ElMessage.error(res?.message || 'フォルダの作成に失敗しました')
        }
      } catch (e) {
        console.error('[ERROR] Failed to create folder:', e)
        ElMessage.error('フォルダの作成に失敗しました')
      }
    }



    onMounted(() => {
      buildRecommendTable()
      buildTrackTable()
      fetchItem()
      fetchFolders().then(async () => {
        // Run initial recommend search with empty keyword only if tab is recommend
        if (ui.activeTab === 'recommend') {
          onSearchRecommend()
        }
      })
    })

    const windowReload = () => {
      if (ui.activeTab === 'recommend') {
        onSearchRecommend()
      } else if (ui.activeTab === 'track') {
        fetchTrackKeywords()
      }
    }

    // Function to navigate to recommend tab
    const goToRecommendTab = () => {
      onTabChange('recommend')
      onSearchRecommend()
    }

    // Function to open all keywords list in new tab
    const openAllKeywordsList = () => {
      const url = `${process.env.BASEURL}/v/item/itemListTrack?Cpage=${state.market}&catalogId=0&type=keyword`
      window.open(url, '_blank')
    }

    // Function to get row class for recommend table
    const getRecommendRowClass = ({ row }) => {
      if (row.is_traced) {
        return 'traced-row'
      }
      return ''
    }



    return {
      ...toRefs(state),
      linkTo,
      ...toRefs(ui),
      genrePath,
      onTabChange,
      onSearchRecommend,
      onAddToFolder,
      onAddItemToFolder,
      onAddCombined,
      onDeleteSelected,
      handleDetail,
      openCreate,
      handleCreateFolder,
      recommendTableRef,
      trackTableRef,
      onDownloadTrack,
      onDownloadRecommend,
      trackTableDisplay,
      goToRecommendTab,
      onTabClick,
      openAllKeywordsList,
      getRecommendRowClass,
      isRecommendRowSelectable,
      windowReload
    }
  }
})
</script>

<style scoped lang="scss">
.main-box {
  background: #fff;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  padding: 20px;
}
.top-row {
  margin-bottom: 16px;
}
.thumb-col .thumb-box {
  width: 100%;
}
.thumb-col {
  padding-top: 48px;
}
.thumb {
  width: 100%;
  max-width: 140px;
  height: auto;
  border: 1px solid #eee;
}
.thumb--placeholder {
  width: 140px;
  height: 140px;
  background: #f4f4f4;
  border: 1px dashed #ddd;
}
.item-meta {
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.4;
  color: #333;
}
.item-title {
  font-weight: 600;
  word-break: break-all;
}
.item-shop {
  color: #666;
  word-break: break-all;
}
.genre-text {
  line-height: 32px;
}
.genre-sep {
  color: #d00;
}
.kw-form .kw-inputs {
  display: flex;
  align-items: center;
}
.folder-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  > * {
    flex-shrink: 0;
  }
}
.folder-select {
  flex: 1;
  min-width: 0;
  flex-shrink: 1;
  width: 100%;
}
.folder-inline-btn {
  flex-shrink: 0;
}
.full-width-btn { width: 100%; }
.folder-status {
  font-size: 12px;
  line-height: 1.4;
  color: #555;
}
.keyword-note {
  color: #000;
  font-size: 12px;
  margin-bottom: 12px;
  line-height: 1.4;
}
.num-input--compact {
  width: 70px;
}
.recommend-inline-row {
  display: inline-flex;
  align-items: center;
  gap: 0;
  flex-wrap: nowrap;
}
.inline-compact :deep(.el-form-item__content) {
  padding-left: 0 !important;
}
.inline-compact :deep(.el-form-item__label) {
  padding-right: 6px;
}
.recommend-search-btn {
  flex-shrink: 0;
}
.title-header-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  width: 100%;
}
.title-stats-block {
  color: #fff;
  font-size: 12px;
  line-height: 1.2;
  text-align: right;
}
.title-stats-inline {
  display: inline-flex;
  gap: 12px;
  margin-left: 20px;
  color: #fff;
  font-size: 11px;
  line-height: 1.2;
  font-weight: normal;
  vertical-align: middle;
}
.title-row-inline {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-wrap: nowrap;
}
.all-keywords-btn {
  flex-shrink: 0;
  white-space: nowrap;
  margin-left: 8px;
}
.result-header-custom {
  display: flex;
  align-items: center;
  color: #777;
  font-size: 18px;
  margin: 10px 0 10px 1px;
  gap: 8px;
}
.result-main {
  // Wrapper for main content
}
.delete-btn {
  flex-shrink: 0;
  :deep(button) {
    background-color: #f56c6c !important;
    color: #fff !important;
    border-color: #f56c6c !important;
    &:hover {
      background-color: #f78989 !important;
      border-color: #f78989 !important;
    }
  }
}
.compact-form {
  .el-form-item {
    margin-bottom: 12px;
  }
}
:deep(.kw-form .el-form-item__label) {
  white-space: nowrap;
}
.compact-genre {
  .genre-text {
    line-height: 24px;
    font-size: 13px;
  }
}
.flex-row {
  display: flex;
  align-items: center;
}
.mx-2 {
  margin: 0 8px;
}
.full-width-btn {
  width: 100%;
}
.track-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.track-add-btn {
  flex-shrink: 0;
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

// Traced row style for recommend table
:deep(.el-table .traced-row) {
  color: #999;
}
</style>
