<template>
  <div class="item">
    <ItemBreadcrumbOld :catalogTitle="catalogTitle" v-if="!form" />
    <Calculation :market="market" :syncLocal="true" classType="save-to-local-type" />
    <div class="b-flex">
      <a class="stat-tab link" :href="form ? url2 : url1" @click.prevent="form ? linkTo('shopItemDetail', $event) : linkTo('itemRankTrend', $event)">
        <span><font-awesome-icon :icon="['fas', 'info-circle']" /> {{ $t('$gotoItemDetail') }}</span>
      </a>
      <a class="stat-tab link" @click.prevent="form ? linkTo('shopItemDetailTrack', $event) : linkTo('itemTrackFromItemList', $event)" :href="form ? url4 : url3">
        <span><font-awesome-icon :icon="['fas', 'eye']" /> {{ $t('$trackItem') }}</span>
      </a>
      <a class="stat-tab link" :href="url5" @click.prevent="linkTo('itemKeywordRecommend', $event)">
        <span><font-awesome-icon :icon="['fas', 'lightbulb']" /> {{ $t('$gotoKeywordRecommend') }}</span>
      </a>
      <a class="stat-tab stat-tab-active" :href="url7" @click.prevent>
        <span><font-awesome-icon :icon="['fas', 'eye']" /> {{ $t('$gotoKeywordApearTrack') }}</span>
      </a>
    </div>
    <div class="main-box item">
      <el-row :gutter="20" class="top-row">
        <el-col :span="4" class="thumb-col">
          <div class="thumb-box">
            <img v-if="itemImage" :src="itemImage" class="thumb" alt="thumb" />
            <div v-else class="thumb thumb--placeholder"></div>
          </div>
        </el-col>
        <el-col :span="20">
          <ConditionFrame>
            <el-form label-width="150px" label-position="left" class="kw-form">
              <el-form-item label="ジャンル">
                <div class="table-category genre">
                  <template v-if="genrePath.length > 0">
                    <span v-for="(part, idx) in genrePath" :key="idx">
                      <span v-if="idx > 0" class="red"> » </span>
                      <span class="genre-text">{{ part }}</span>
                    </span>
                  </template>
                </div>
              </el-form-item>
              <el-form-item label="商品分析フォルダ">
                <div class="folder-row q-mb-sm">
                  <NSelectAddNewFolder v-model="selectedFolder" :dataList="folderOptions" class="q-mr-sm folder-select" @openModal="openCreate" />
                </div>
              </el-form-item>
              <el-form-item label="アイテム">
                <div class="folder-row">
                  <el-input v-model="itemInput" placeholder="商品URL または ASIN を入力" class="q-mr-sm kw-input" clearable />
                </div>
              </el-form-item>
              <el-form-item label="追跡キーワード">
                <div class="folder-row">
                  <el-input v-model="trackKeyword" placeholder="キーワードを入力" class="q-mr-sm kw-input" clearable @keyup.enter="onAddCombined" />
                  <NButton colorType="green" @click="onAddCombined">追加</NButton>
                </div>
              </el-form-item>
            </el-form>
          </ConditionFrame>
        </el-col>
      </el-row>
      <ResultFrame>
        <ChartFrame>
          <template #title>
            <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" /> 追跡キーワード一覧
          </template>
          <template #dl-info>
            <div class="title-stats-block">
              <div>キーワード追跡枠数({{ keywordCount }}/{{ keywordLimit }})</div>
            </div>
          </template>
          <template #content>
            <div class="table-content" v-loading2="loading">
              <NTable ref="tableRef" border stripe :tableData="tableData" :tableName="tableName" :multipleSelect="true" />
            </div>
          </template>
        </ChartFrame>
      </ResultFrame>
    </div>
  </div>
</template>

<script>
import { defineComponent, reactive, toRefs, onMounted, computed, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { getItemInfo, getCatalogs, getItemTrendDetail, getKeywordRecommend, setKeywordTrack, RESPONSE_CODE_SUCCESS } from '@/api/item'
import { $t } from '@/boot/i18n'
import { ConditionFrame, NButton, ChartFrame, ResultFrame, NTable } from '@/components/'
import Calculation from '@/components/Calculation'
import NSelectAddNewFolder from '@/components/form/NSelectAddNewFolder.vue'
import { ItemBreadcrumbOld } from '@/components/pages/item/'
import { initDate } from '@/pages/shop/commonJs/date.js'
import { downloadCsv, downloadExcel } from '@/util/'
import {
  buildKeywordAnalysisQuery,
  buildKeywordAnalysisUrl
} from '@/util/keywordAnalysisToken'

export default defineComponent({
  name: 'itemKeywordApearTrack',
  components: {
    ItemBreadcrumbOld,
    Calculation,
    ConditionFrame,
    ChartFrame,
    ResultFrame,
    NButton,
    NTable,
    NSelectAddNewFolder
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
      url5: '',
      url7: ''
    })
    state.catalogTitle = route.query?.catalogTitle || history.state?.catalogTitle
    const currentCode = route.query.unique_item_code || route.query.unique_item_codes || ''
    state.url1 = `${process.env.BASEURL}/v/item/detail?Cpage=${state.market}&catalogId=${route.query?.catalogId || ''}&unique_item_code=${encodeURIComponent(currentCode)}`
    state.url2 = `${process.env.BASEURL}/v/shop/shopItemDetail?Cpage=${state.market}&platform_shop_code=${encodeURIComponent(route.query.platform_shop_code || '')}&unique_item_code=${encodeURIComponent(currentCode)}&item_code=${route.query.item_code || ''}&from=shop&type_local=${route.query?.type_local || ''}`
    state.url3 = `${process.env.BASEURL}/v/item/trackFromDetail?Cpage=${state.market}&catalogId=${route.query?.catalogId || ''}&unique_item_codes=${encodeURIComponent(currentCode)}`
    state.url4 = `${process.env.BASEURL}/v/shop/shopItemDetailTrack?Cpage=${state.market}&unique_item_codes=${encodeURIComponent(route.query.unique_item_code)}&from=true&platform_shop_code=${encodeURIComponent(route.query.platform_shop_code || '')}&item_code=${route.query.item_code || ''}&type_local=${route.query?.type_local || ''}`
    state.url5 = `${process.env.BASEURL}/v/item/keywordRecommend?Cpage=${state.market}&catalogId=${route.query?.catalogId || ''}&unique_item_code=${encodeURIComponent(currentCode)}`
    state.url7 = `${process.env.BASEURL}/v/item/keywordApearTrack?Cpage=${state.market}&catalogId=${route.query?.catalogId || ''}&unique_item_code=${encodeURIComponent(currentCode)}`

    const linkTo = (name, $event) => {
      if ($event.ctrlKey || $event.metaKey) {
        const map = {
          shopItemDetail: state.url2,
          itemRankTrend: state.url1,
          shopItemDetailTrack: state.url4,
          itemTrackFromItemList: state.url3,
          itemKeywordRecommend: state.url5
        }
        window.open(map[name] || state.url7)
      } else {
        const base = {
          Cpage: state.market,
          catalogId: route.query.catalogId,
          platform_shop_code: route.query?.platform_shop_code,
          item_code: route.query?.item_code,
          type_local: route.query?.type_local
        }
        if (name === 'itemTrackFromItemList' || name === 'shopItemDetailTrack') base.unique_item_codes = currentCode
        else base.unique_item_code = currentCode
        router.push({ name, state: {}, query: base })
      }
    }

    // UI state
    const ui = reactive({
      itemImage: '',
      genreText: '',
      trackKeyword: '',
      itemInput: '',
      folderOptions: [],
      selectedFolder: '',
      loading: false,
      tableName: [],
      tableData: []
    })
    const tableRef = ref(null)

    const splitGenre = (text) => {
      if (!text || typeof text !== 'string') return []
      const parts = text
        .split(/\s*[»›＞>/→]\s*/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
      return parts
    }
    const genrePath = computed(() => splitGenre(ui.genreText))

    const buildTable = () => {
      ui.tableName = [
        { type: 'selection', width: 40, fixed: 'left' },
        { label: 'キーワード', prop: 'keyword', minWidth: 140, align: 'left', fixed: 'left' },
        { label: '商品名', prop: 'top_titles', minWidth: 200, align: 'left' },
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
              <a href={url} target="_blank" rel="noopener" title="Google Trends で見る">Google Trends</a>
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
        ]},
        {
          label: $t('$operate'),
          width: 55,
          render(h, scope) {
            return h(() => [
              h(
                'a',
                {
                  class: 'shop-operate',
                  href: buildKeywordApearDetailUrl(scope.keyword),
                  onClick: (e) => handleDetail(scope.keyword, e)
                },
                $t('$shop_operate')
              )
            ])
          }
        }
      ]
    }

    const makeDummy = () => {
      const rows = []
      for (let i = 1; i <= 10; i++) {
        rows.push({
          keyword: `露出キーワード${i}`,
          trend: i % 2 === 0 ? '↗' : '↘',
          item_count: 50 + i,
          last30_sales: 800 * i,
          last30_num: 40 + i,
          last14_sales: 500 * i,
          last14_num: 25 + i,
          last7_sales: 250 * i,
          last7_num: 12 + i
        })
      }
      return rows
    }

    // onSearch is defined below with API call
    const onAddCombined = async () => {
      try {
        const rows = tableRef?.value?.getSelectionRows?.() || []
        let keywords = rows.map((r) => r.keyword).filter(Boolean)
        const extra = (ui.trackKeyword || '').trim()
        if (extra) keywords = Array.from(new Set([extra, ...keywords]))
        if (!ui.selectedFolder) {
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
          catalog_id: ui.selectedFolder,
          unique_item_code: uniqueCode,
          keywords
        }
        const { data: res } = await setKeywordTrack(payload)
        if (res?.code === RESPONSE_CODE_SUCCESS) {
          ElMessage.success('キーワードを追加しました。結果の反映まで1時間程度お待ちください。')
          ui.trackKeyword = ''
        } else {
          ElMessage.error(res?.message || '追加に失敗しました')
        }
      } catch (e) {
        ElMessage.error('追加に失敗しました')
      }
    }
    const onDownload = (type) => {
      const header = ['キーワード','商品名','検索トレンド','商品数','直近30日_売上','直近30日_販売量','直近14日_売上','直近14日_販売量','直近7日_売上','直近7日_販売量']
      const rows = ui.tableData.map(r => [r.keyword, r.top_titles || '', r.trend, r.item_count, r.last30_sales, r.last30_num, r.last14_sales, r.last14_num, r.last7_sales, r.last7_num])
      if (type === 'xls') downloadExcel([header, ...rows]); else downloadCsv([header, ...rows])
    }
    const openCreate = () => {}

    const buildKeywordApearDetailPayload = (kw) => ({
      Cpage: state.market,
      catalogId: route.query.catalogId,
      platform_shop_code: route.query?.platform_shop_code,
      item_code: route.query?.item_code,
      type_local: route.query?.type_local,
      unique_item_code: decodeURIComponent(currentCode || ''),
      kw
    })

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

    const onSearch = async () => {
      ui.loading = true
      try {
        const params = {
          unique_item_code: decodeURIComponent(currentCode || ''),
          market: state.market,
          keyword: ui.keyword || '',
          num_min: ui.minWords || 1,
          num_max: ui.maxWords || 5
        }
        const { data: res } = await getKeywordRecommend(params)
        const list = res?.data?.list || []
        ui.tableData = Array.isArray(list)
          ? list.map((it) => {
              const titles = Array.isArray(it.top_item)
                ? it.top_item
                    .map((x) => x?.item_title || x?.title || '')
                    .filter(Boolean)
                    .join(' / ')
                : ''
              return {
                keyword: Array.isArray(it.words) ? it.words.join(' ') : '',
                top_titles: titles,
                trend: '',
                last30_sales: it.last_30_days_sales ?? 0,
                last30_num: it.last_30_days_num ?? 0,
                last14_sales: it.last_14_days_sales ?? 0,
                last14_num: it.last_14_days_num ?? 0,
                last7_sales: it.last_7_days_sales ?? 0,
                last7_num: it.last_7_days_num ?? 0,
                item_count: it.item_count ?? 0,
                is_traced: it.is_traced ?? false,
                words_count: it.words_count,
                words_hash_id: it.words_hash_id,
                raw_words: it.words,
                raw_top_item: it.top_item
              }
            })
          : []
      } catch (e) {
        ui.tableData = []
      } finally {
        ui.loading = false
      }
    }

    const fetchItem = async () => {
      try {
        const { data: res } = await getItemInfo({ market: state.market, unique_item_codes: [decodeURIComponent(currentCode)] }, { mock: true })
        const info = res?.data?.list?.[0] || {}
        ui.itemImage = info.item_image || info.info?.item_image || ''
        ui.genreText = info.cid_path_title || info.info?.cid_path_title || ''
        if (!ui.genreText) {
          const d = initDate(state.market)
          const { data } = await getItemTrendDetail({
            market: state.market,
            unique_item_code: decodeURIComponent(currentCode),
            date_start: d.dateStart,
            date_end: d.dateEnd
          }, { mock: true })
          const cr = data?.data?.category_rank || []
          if (cr.length > 0) ui.genreText = cr[cr.length - 1]?.cid_path_title || cr[0]?.cid_path_title || ''
        }
      } catch (e) {}
    }
    const fetchFolders = async () => {
      try {
        const { data: res } = await getCatalogs({ market: state.market, need_count: 0 }, { mock: true })
        const list = res?.data?.list || []
        ui.folderOptions = list.map(x => ({ label: x.catalog_title, value: x.catalog_id }))
        if (ui.folderOptions.length) ui.selectedFolder = ui.folderOptions[0].value
      } catch (e) {}
    }

    onMounted(() => { buildTable(); fetchItem(); fetchFolders(); ui.tableData = makeDummy() })

    return {
      ...toRefs(state),
      linkTo,
      ...toRefs(ui),
      genrePath,
      onSearch,
      onAddCombined,
      onDownload,
      openCreate,
      handleDetail,
      tableRef
    }
  }
})
</script>

<style scoped lang="scss">
.main-box { background: #fff; border: 1px solid transparent; box-shadow: 0 2px 3px rgb(0 0 0 / 15%); padding: 20px; }
.top-row { margin-bottom: 16px; }
.thumb-col .thumb-box { width: 100%; }
.thumb { width: 100%; max-width: 140px; height: auto; border: 1px solid #eee; }
.thumb--placeholder { width: 140px; height: 140px; background: #f4f4f4; border: 1px dashed #ddd; }
.genre-text { line-height: 32px; }
.genre-sep { color: #d00; }
.kw-form .kw-inputs { display: flex; align-items: center; }
.folder-row { display: flex; align-items: center; }
.num-input--compact { width: 80px; }
.tab2 { &.active2 { background: #fff; } &.link { background: transparent; &:hover { background: #fff; } } }

.title-stats-block {
  color: #fff;
  font-size: 12px;
  line-height: 1.2;
  text-align: right;
}
</style>
