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
          {{ $t('$keywordTracking') }}
          <span class="new-badge">New!</span>
        </span>
      </a>
    </div>

    <div class="main-box item">
      <!-- サブタブ（露出追跡 / レコメンド検索） -->
      <el-tabs
        v-model="activeTab"
      >
        <!-- 露出追跡タブ -->
        <el-tab-pane :label="$t('$gotoKeywordRecommend')" name="track">
          <el-row :gutter="20">
            <el-col :span="3" class="thumb-col">
              <div class="thumb-box">
                <img v-if="itemImage" :src="itemImage" class="thumb" alt="thumb" />
                <div v-else class="thumb thumb--placeholder"></div>
              </div>
            </el-col>
            <el-col :span="21">
              <ConditionFrame :title="$t('$keywordAnalysisDetailConditions')" icon="fas fa-sliders-h">
                <div class="item-meta item-meta--inline q-mb-sm">
                  <div class="item-title" :title="itemTitle">{{ itemTitle }}</div>
                  <div class="item-shop" :title="shopTitle">{{ shopTitle }}</div>
                </div>
                <el-form label-width="120px" label-position="left" class="kw-form compact-form" @submit.prevent>
                  <el-row :gutter="10">
                    <el-col :span="24">
                      <el-form-item :label="$t('$keywordAnalysisGenre')">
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
                      <el-form-item :label="$t('$keywordAnalysisTrackKeyword')">
                        <div class="track-input-row">
                          <el-input
                            v-model="trackKeyword"
                            :placeholder="$t('$keywordAnalysisInputKeyword')"
                            class="kw-input"
                            clearable
                            @keydown.enter.prevent
                          />
                          <NButton colorType="green" @click="onAddCombined" class="track-add-btn">
                            {{ $t('$add') }}
                          </NButton>
                          <NButton colorType="blue" @click="goToRecommendTab" class="track-recommend-btn">
                            {{ $t('$keywordAnalysisFindKeywordFromGenre') }}
                          </NButton>
                        </div>
                      </el-form-item>
                      <div class="keyword-desc q-mt-sm text-grey-8" style="font-size: 12px; line-height: 1.5; margin-left: 120px;">
                        <div>{{ $t('$keywordAnalysisTrackDesc1') }}</div>
                        <div>{{ $t('$keywordAnalysisTrackDesc3') }}</div>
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
              {{ $t('$keywordAnalysisAllKeywordList') }}
            </NButton>
          </div>
          <div class="result-main">
            <ChartFrame>
              <template #title>
                <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
                {{ $t('$keywordAnalysisTrackedKeywordList') }}
                <div class="title-stats-inline">
                  <div>{{ $t('$keywordAnalysisKeywordTrackSlot', { count: keywordCount, limit: keywordLimit }) }}</div>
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
                    {{ $t('$keywordAnalysisDeleteSelectedKeywords') }}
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
        <el-tab-pane :label="$t('$keywordAnalysisGenreFrequentWord')" name="recommend">
          <el-row :gutter="20">
            <el-col :span="3" class="thumb-col">
              <div class="thumb-box">
                <img v-if="itemImage" :src="itemImage" class="thumb" alt="thumb" />
                <div v-else class="thumb thumb--placeholder"></div>
              </div>
            </el-col>
            <el-col :span="21">
              <ConditionFrame :title="$t('$search')" icon="fas fa-sliders-h">
                <div class="item-meta item-meta--inline q-mb-sm">
                  <div class="item-title" :title="itemTitle">{{ itemTitle }}</div>
                  <div class="item-shop" :title="shopTitle">{{ shopTitle }}</div>
                </div>
                <el-form label-width="120px" label-position="left" class="kw-form compact-form">
                  <el-row :gutter="10">
                    <el-col :span="24">
                      <el-form-item :label="$t('$keywordAnalysisGenre')">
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
                      <el-form-item :label="$t('$keywordAnalysisKeywordSearch')" :label-width="120" class="inline-compact">
                        <el-input
                          v-model="recommendKeyword"
                          :placeholder="$t('$keywordAnalysisInputKeyword')"
                          class="kw-input"
                          clearable
                          @keydown.enter.prevent
                        />
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="$t('$keywordAnalysisWordCount')" :label-width="80" class="inline-compact">
                        <div class="recommend-inline-row">
                          <el-input
                            v-model.number="minWords"
                            type="number"
                            :min="1"
                            :max="10"
                            class="q-mr-sm num-input--compact"
                            :placeholder="$t('$keywordAnalysisMin')"
                          />
                          <span class="q-mx-sm">〜</span>
                          <el-input
                            v-model.number="maxWords"
                            type="number"
                            :min="1"
                            :max="20"
                            class="q-mr-sm num-input--compact"
                            :placeholder="$t('$keywordAnalysisMax')"
                          />
                          <NButton colorType="blue" @click="onSearchRecommend" class="recommend-search-btn">
                            {{ $t('$search') }}
                          </NButton>
                        </div>
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <div class="keyword-desc q-mt-sm text-grey-8" style="font-size: 12px; line-height: 1.5;">
                    <div>{{ $t('$keywordAnalysisRecommendDesc1') }}</div>
                    <div>{{ $t('$keywordAnalysisRecommendDesc2') }}</div>
                  </div>
                </el-form>
              </ConditionFrame>
            </el-col>
          </el-row>

          <ResultFrame>
            <ChartFrame>
              <template #title>
                <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
                {{ $t('$keywordAnalysisKeywordList') }}
                <div class="title-stats-inline">
                  <div>{{ $t('$keywordAnalysisKeywordTrackSlot', { count: keywordCount, limit: keywordLimit }) }}</div>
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
                    {{ $t('$keywordAnalysisAddCheckedKeywordToItem') }}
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

import { getAllParentTitle } from '@/api/genre'
import { getItemInfo, getCatalogs, getItemList, getItemTrendDetail, getKeywordRecommend, setKeywordTrack, getItemKeywordTrackList, delKeywordTrack, addCatalog, RESPONSE_CODE_SUCCESS, noticeItems } from '@/api/item'
import { $t } from '@/boot/i18n'
import { ConditionFrame, NButton, ChartFrame, ResultFrame, NTable } from '@/components/'
import Calculation from '@/components/Calculation'
import CreateFolderModal from '@/components/form/CreateFolderModal.vue'
import { ItemBreadcrumbOld } from '@/components/pages/item/'
import { initDate } from '@/pages/shop/commonJs/date.js'
import { numFormat, downloadCsv, downloadExcel } from '@/util/'
import {
  buildKeywordAnalysisQuery,
  buildKeywordAnalysisQueryWithTab,
  buildKeywordAnalysisUrl,
  resolveKeywordAnalysisQuery
} from '@/util/keywordAnalysisToken'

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
    const getResolvedQuery = () => resolveKeywordAnalysisQuery(route.query)
    const resolvedQuery = getResolvedQuery()
    const state = reactive({
      catalogTitle: '',
      form: route.path.indexOf('/shop') > -1,
      market: resolvedQuery.Cpage || route.query?.Cpage || 'rakuten',
      platform_shop_code: '',
      catalogId: resolvedQuery.catalogId || '',
      url1: '',
      url2: '',
      url3: '',
      url4: '',
      url5: ''
    })

    state.catalogTitle = resolvedQuery.catalogTitle || history.state?.catalogTitle
    const currentCode =
      resolvedQuery.unique_item_code ||
      resolvedQuery.unique_item_codes ||
      ''
    state.url1 = `${process.env.BASEURL}/v/item/detail?Cpage=${
      state.market
    }&catalogId=${
      state.catalogId || ''
    }&unique_item_code=${encodeURIComponent(currentCode)}`
    state.url2 = `${process.env.BASEURL}/v/shop/shopItemDetail?Cpage=${
      state.market
    }&platform_shop_code=${encodeURIComponent(
      resolvedQuery.platform_shop_code || ''
    )}&unique_item_code=${encodeURIComponent(
      currentCode
    )}&item_code=${resolvedQuery.item_code || ''}&from=shop&type_local=${
      resolvedQuery.type_local || ''
    }`
    state.url3 = `${process.env.BASEURL}/v/item/trackFromDetail?Cpage=${
      state.market
    }&catalogId=${
      state.catalogId || ''
    }&unique_item_codes=${encodeURIComponent(currentCode)}`
    state.url4 = `${process.env.BASEURL}/v/shop/shopItemDetailTrack?Cpage=${
      state.market
    }&unique_item_codes=${encodeURIComponent(
      currentCode
    )}&from=true&platform_shop_code=${encodeURIComponent(
      resolvedQuery.platform_shop_code || ''
    )}&item_code=${resolvedQuery.item_code || ''}&type_local=${
      resolvedQuery.type_local || ''
    }`
    state.url5 = buildKeywordAnalysisUrl(
      `${process.env.BASEURL}/v/item/keywordAnalysis`,
      {
        Cpage: state.market,
        catalogId: state.catalogId || '',
        unique_item_code: currentCode,
        platform_shop_code: resolvedQuery.platform_shop_code,
        item_code: resolvedQuery.item_code,
        type_local: resolvedQuery.type_local,
        catalogTitle: state.catalogTitle,
        tab: resolvedQuery.tab || 'track'
      }
    )

    const linkTo = (name, $event) => {
      const currentQuery = getResolvedQuery()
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
          catalogId: currentQuery.catalogId,
          platform_shop_code: currentQuery.platform_shop_code,
          item_code: currentQuery.item_code,
          type_local: currentQuery.type_local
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
      activeTab: resolvedQuery.tab || 'track',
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
        keyword: $t('$keywordAnalysisSampleKeyword'),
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
      keywordLimit: 0,
      itemCount: 0,
      itemLimit: 500
    })
    const TRACK_KEYWORD_MAX_LENGTH = 100
    const recommendTableRef = ref(null)
    const trackTableRef = ref(null)
    const accessValidated = ref(false)
    const accessDenied = ref(false)

    const hasKeywordTrackFailure = (failure) => {
      if (failure === null || failure === undefined) return false
      if (typeof failure === 'number') return failure !== 0
      if (typeof failure === 'string') {
        const trimmed = failure.trim()
        if (trimmed === '' || trimmed === '0') return false
        return true
      }
      if (Array.isArray(failure)) return failure.length > 0
      if (typeof failure === 'object') {
        return Object.keys(failure).length > 0
      }
      return Boolean(failure)
    }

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

    const setActiveTab = (tab) => {
      const tabName = normalizeTabName(tab)
      if (!tabName || ui.activeTab === tabName) return
      ui.activeTab = tabName
    }

    // Keep URL in sync and fetch tab data when activeTab changes
    watch(() => ui.activeTab, (tabName) => {
      if (!tabName) return
      if (getResolvedQuery().tab !== tabName) {
        router.replace({
          query: buildKeywordAnalysisQueryWithTab(route.query, tabName)
        })
      }
      if (!accessValidated.value || accessDenied.value) return
      if (tabName === 'track') {
        fetchTrackKeywords()
      } else if (tabName === 'recommend') {
        onSearchRecommend()
      }
    })

    // Sync tab from URL (back/forward)
    watch(() => getResolvedQuery().tab, (newTab) => {
      if (!newTab || newTab === ui.activeTab) return
      ui.activeTab = newTab
    })

    // Watch for folder changes in track tab
    watch(() => ui.trackSelectedFolder, () => {
      if (!accessValidated.value || accessDenied.value) return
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
        { label: $t('$keywordAnalysisKeyword'), prop: 'keyword', minWidth: 140, align: 'left', fixed: 'left' },
        {
          label: $t('$keywordAnalysisSearchTrend'),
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
                title={$t('$keywordAnalysisOpenGoogleTrends')}
              >
                Google Trends
              </NButton>
            )
          }
        },
        { label: $t('$amountItem'), prop: 'item_count', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(scope.item_count) },
        {
          label: $t('$lastSaleAll2'),
          minWidth: 480,
          children: [
            {
              label: $t('$keywordAnalysisRecent7Days'),
              minWidth: 160,
              children: [
                { label: $t('$sales'), prop: 'last7_sales', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(Math.round(scope.last7_sales / 1000)) },
                { label: $t('$quantity'), prop: 'last7_num', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(scope.last7_num) }
              ]
            },
            {
              label: $t('$keywordAnalysisRecent14Days'),
              minWidth: 160,
              children: [
                { label: $t('$sales'), prop: 'last14_sales', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(Math.round(scope.last14_sales / 1000)) },
                { label: $t('$quantity'), prop: 'last14_num', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(scope.last14_num) }
              ]
            },
            {
              label: $t('$keywordAnalysisRecent30Days'),
              minWidth: 160,
              children: [
                { label: $t('$sales'), prop: 'last30_sales', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(Math.round(scope.last30_sales / 1000)) },
                { label: $t('$quantity'), prop: 'last30_num', minWidth: 80, align: 'right', render: (_h, scope) => numFormat(scope.last30_num) }
              ]
            }
          ]
        }
      ]
    }

    const buildTrackTable = () => {
      ui.trackTableName = [
        { type: 'selection', width: 60, fixed: 'left' },
        { label: $t('$keywordAnalysisKeyword'), prop: 'keyword', minWidth: 140, align: 'left', fixed: 'left' },
        {
          label: $t('$keywordAnalysisWordCount'),
          prop: 'words_count',
          minWidth: 100,
          align: 'right'
        },
        {
          label: $t('$keywordAnalysisLatestAcquiredAt'),
          prop: 'last_spider_time',
          minWidth: 150,
          align: 'left',
          render: (h, scope) => {
            return scope.last_spider_time || $t('$keywordAnalysisAcquiring')
          }
        },
        {
          label: $t('$keywordAnalysisPrSearchRankPc'),
          prop: 'rank_ads',
          minWidth: 170,
          align: 'right',
          render: (h, scope) => {
            const val = scope.rank_ads
            if (val === null || val === undefined || val === '' || val === '0' || val === 0 || val === '-') {
              return $t('$keywordAnalysisOutOfRangeAfterPage2')
            }
            return val
          }
        },
        {
          label: $t('$keywordAnalysisOrganicRecentRank'),
          prop: 'rank_normal',
          minWidth: 150,
          align: 'right',
          render: (h, scope) => {
            const val = scope.rank_normal
            if (val === null || val === undefined || val === '' || val === '0' || val === 0 || val === '-') {
              return $t('$keywordAnalysisOutOfRangeAfterPage2')
            }
            return val
          }
        },
        {
          label: $t('$operate'),
          width: 80,
          render(h, scope) {
            return h(() => [
              h(
                'a',
                {
                  class: 'shop-operate',
                  href: buildKeywordApearDetailUrl(scope.keyword),
                  onClick: (e) => handleDetail(scope.keyword, e)
                },
                $t('$detail')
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
        const catalogIdFromRoute = getResolvedQuery().catalogId
        const matchedFolder = ui.folderOptions.find((f) => String(f.value) === String(catalogIdFromRoute))
        if (matchedFolder) {
          ui.selectedFolder = matchedFolder.value
          ui.trackSelectedFolder = matchedFolder.value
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
            const catalogIdFromQuery = getResolvedQuery().catalogId
            if (!catalogIdFromQuery || String(catalogIdFromQuery) === '0') {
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

    const buildRedirectQuery = () =>
      Object.fromEntries(
        Object.entries({
          Cpage: state.market,
          catalogId: getResolvedQuery().catalogId,
          unique_item_code: currentCode,
          platform_shop_code: getResolvedQuery().platform_shop_code,
          item_code: getResolvedQuery().item_code,
          type_local: getResolvedQuery().type_local
        }).filter(([, value]) => value !== undefined && value !== null && value !== '')
      )

    const redirectWhenItemNotTracked = () => {
      accessDenied.value = true
      ElMessage.warning($t('$keywordAnalysisAddItemFirst'))
      router.replace({
        name: state.form ? 'shopItemDetail' : 'itemRankTrend',
        query: buildRedirectQuery()
      })
    }

    const ensureTrackedItemAccess = async () => {
      if (!decodeURIComponent(currentCode || '')) return false
      if (!ui.folderOptions.length) return false

      const catalogIdFromRoute = String(getResolvedQuery().catalogId || '0')
      if (catalogIdFromRoute !== '0') {
        const matchedFolder = ui.folderOptions.find(
          (folder) => String(folder.value) === catalogIdFromRoute
        )
        if (!matchedFolder) return false

        ui.selectedFolder = matchedFolder.value
        ui.trackSelectedFolder = matchedFolder.value
        await fetchItemsInFolder()
        return ui.itemTrackedInFolder
      }

      await checkItemInAnyFolder()
      return ui.itemTrackedInAnyFolder
    }

    // Watch for folder changes
    watch(() => ui.selectedFolder, () => {
      if (!accessValidated.value || accessDenied.value) return
      fetchItemsInFolder()
    })

    const fetchTrackKeywords = async () => {
      if (!accessValidated.value || accessDenied.value) return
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
      if (!accessValidated.value || accessDenied.value) return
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
                keyword,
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
        $t('$keywordAnalysisKeyword'),
        'item_code',
        $t('$amountItem'),
        $t('$keywordAnalysisRecent7DaysSalesIndex'),
        $t('$keywordAnalysisRecent7DaysQuantity'),
        $t('$keywordAnalysisRecent14DaysSalesIndex'),
        $t('$keywordAnalysisRecent14DaysQuantity'),
        $t('$keywordAnalysisRecent30DaysSalesIndex'),
        $t('$keywordAnalysisRecent30DaysQuantity')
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
        $t('$keywordAnalysisKeyword'),
        'item_code',
        $t('$keywordAnalysisWordCount'),
        $t('$keywordAnalysisLatestAcquiredAt'),
        $t('$keywordAnalysisPrSearchRankPc'),
        $t('$keywordAnalysisOrganicRecentRank')
      ]
      
      const formatRank = (val) => {
        if (val === null || val === undefined || val === '' || val === '0' || val === 0 || val === '-') {
          return $t('$keywordAnalysisOutOfRangeAfterPage2')
        }
        return val
      }

      const rows = ui.trackTableData.map((r) => [
        r.keyword,
        (decodeURIComponent(currentCode || '')).split('@').pop(),
        r.words_count,
        r.last_spider_time || $t('$keywordAnalysisAcquiring'),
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
          ElMessage.warning($t('$keywordAnalysisSelectFolder'))
          return
        }
        if (!ui.itemTrackedInFolder && !ui.itemTrackedInAnyFolder) {
          ElMessage.warning($t('$keywordAnalysisAddItemFirst'))
          return
        }
        if (keywords.length === 0) {
          ElMessage.warning($t('$keywordAnalysisSelectKeywordToAdd'))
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
            ? $t('$keywordAnalysisAddedKeywordsWithSkipped', { addedCount, skippedCount })
            : $t('$keywordAnalysisAddedKeywords', { addedCount })
          ElMessage.success(message)
          // Clear selection
          recommendTableRef?.value?.clearSelection?.()
          // Switch to track tab to show the updated list
          if (ui.activeTab === 'recommend') {
            setActiveTab('track')
          }
        } else {
          ElMessage.error(res?.message || $t('$keywordAnalysisAddFailed'))
        }
      } catch (e) {
        console.error('[ERROR] Failed to add keywords:', e)
        ElMessage.error($t('$keywordAnalysisAddFailed'))
      }
    }
    const onAddItemToFolder = async () => {
      try {
        console.info('[DEBUG] onAddItemToFolder called')
        console.info('[DEBUG] selectedFolder:', ui.selectedFolder)
        if (!ui.selectedFolder) {
          ElMessage.warning($t('$keywordAnalysisSelectFolder'))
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
          ElMessage.success($t('$keywordAnalysisAddedItemToFolder'))
          ui.itemTrackedInFolder = true
          // Re-check folder contents to keep state in sync
          fetchItemsInFolder()
        } else if (res?.code === RESPONSE_CODE_SUCCESS && res?.data?.success === 0) {
          ElMessage.warning($t('$keywordAnalysisItemAlreadyInFolder'))
          ui.itemTrackedInFolder = true
          fetchItemsInFolder()
        } else {
          ElMessage.error(res?.message || $t('$keywordAnalysisAddItemFailed'))
        }
      } catch (e) {
        console.error('[ERROR] Failed to add item to folder:', e)
        ElMessage.error($t('$keywordAnalysisAddItemFailed'))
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
        if (extra.length >= TRACK_KEYWORD_MAX_LENGTH) {
          ElMessage.error(
            $t('$keywordAnalysisKeywordTooLong', { max: TRACK_KEYWORD_MAX_LENGTH })
          )
          return
        }
        if (extra) keywords = Array.from(new Set([extra, ...keywords]))
        
        if (!ui.trackSelectedFolder) {
          ElMessage.warning($t('$keywordAnalysisSelectFolder'))
          return
        }
        if (keywords.length === 0) {
          ElMessage.warning($t('$keywordAnalysisInputOrSelectKeyword'))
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
          const failure = res?.data?.failure
          if (hasKeywordTrackFailure(failure)) {
            ElMessage.warning($t('$keywordAnalysisKeywordAlreadyTracked'))
          } else {
            ElMessage.success($t('$keywordAnalysisKeywordAdded'))
          }
           ui.trackKeyword = ''

          // If on recommend tab, switch to track tab
          if (ui.activeTab === 'recommend') {
             setActiveTab('track')
             // Also clear selection on recommend table to avoid confusion when returning?
             // Actually fetchTrackKeywords + onSearchRecommend (when returning) will re-sync selection
             // But immediate switch implies we want to see the new keywords providing they are now tracked.
          } else {
             // Refresh the track keywords list when already on track tab
             await fetchTrackKeywords()
          }
        } else {
          ElMessage.error(res?.message || $t('$keywordAnalysisAddFailed'))
        }
      } catch (e) {
        ElMessage.error($t('$keywordAnalysisAddFailed'))
      }
    }

    const onDeleteSelected = async () => {
      try {
        const rows = (trackTableRef?.value?.getSelectionRows?.() || []).filter(
          (r) => !r.__sample
        )
        const keywords = rows.map((r) => r.keyword).filter(Boolean)
        
        if (keywords.length === 0) {
          ElMessage.warning($t('$keywordAnalysisSelectKeywordToDelete'))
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
          ElMessage.success($t('$keywordAnalysisDeletedKeywords', { count: keywords.length }))
        } else {
          ElMessage.error(res?.message || $t('$keywordAnalysisDeleteFailed'))
        }
      } catch (e) {
        console.error('[ERROR] Failed to delete keywords:', e)
        ElMessage.error($t('$keywordAnalysisDeleteFailed'))
      }
    }

    const buildKeywordApearDetailPayload = (kw) => {
      const currentQuery = getResolvedQuery()
      return {
        Cpage: state.market,
        catalogId: currentQuery.catalogId,
        platform_shop_code: currentQuery.platform_shop_code,
        item_code: currentQuery.item_code,
        type_local: currentQuery.type_local,
        unique_item_code: decodeURIComponent(currentCode || ''),
        kw
      }
    }

    const buildKeywordApearDetailUrl = (kw) =>
      buildKeywordAnalysisUrl(
        `${process.env.BASEURL}/v/item/keywordApearDetail`,
        buildKeywordApearDetailPayload(kw)
      )

    const handleDetail = (kw, evt) => {
      const base = buildKeywordApearDetailPayload(kw)
      const tokenizedQuery = buildKeywordAnalysisQuery(base)
      if (evt && (evt.ctrlKey || evt.metaKey)) {
        window.open(buildKeywordApearDetailUrl(kw))
      } else {
        router.push({ name: 'itemKeywordApearDetail', state: {}, query: tokenizedQuery })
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
          ElMessage.success($t('$keywordAnalysisCreatedFolder', { folderName }))
          // Refresh folder list
          await fetchFolders()
          // Select the newly created folder
          const newFolder = ui.folderOptions.find(f => f.label === folderName)
          if (newFolder) {
            ui.selectedFolder = newFolder.value
            ui.trackSelectedFolder = newFolder.value
          }
        } else {
          ElMessage.error(res?.message || $t('$keywordAnalysisCreateFolderFailed'))
        }
      } catch (e) {
        console.error('[ERROR] Failed to create folder:', e)
        ElMessage.error($t('$keywordAnalysisCreateFolderFailed'))
      }
    }



    onMounted(async () => {
      buildRecommendTable()
      buildTrackTable()
      await fetchFolders()

      const hasAccess = await ensureTrackedItemAccess()
      if (!hasAccess) {
        redirectWhenItemNotTracked()
        return
      }

      accessValidated.value = true
      await fetchItem()
      if (ui.activeTab === 'recommend') {
        await onSearchRecommend()
      } else if (ui.activeTab === 'track') {
        await fetchTrackKeywords()
      }
    })

    const windowReload = () => {
      if (!accessValidated.value || accessDenied.value) return
      if (ui.activeTab === 'recommend') {
        onSearchRecommend()
      } else if (ui.activeTab === 'track') {
        fetchTrackKeywords()
      }
    }

    // Function to navigate to recommend tab
    const goToRecommendTab = () => {
      setActiveTab('recommend')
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
