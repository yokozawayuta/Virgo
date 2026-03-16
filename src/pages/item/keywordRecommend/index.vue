<template>
  <div class="item">
    <ItemBreadcrumbOld :catalogTitle="catalogTitle" v-if="!form" />
    <Calculation
      :market="market"
      :syncLocal="true"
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
          <font-awesome-icon :icon="['fas', 'lightbulb']" />
          {{ $t('$gotoKeywordRecommend') }}
        </span>
      </a>
      <a
        class="stat-tab link"
        :href="url7"
        @click.prevent="linkTo('itemKeywordApearTrack', $event)"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'eye']" />
          {{ $t('$gotoKeywordApearTrack') }}
        </span>
      </a>
    </div>

    <div class="main-box item">
      <!-- 上部：画像 + 右側コントロール群 -->
      <el-row :gutter="20" class="top-row">
        <el-col :span="4" class="thumb-col">
          <div class="thumb-box">
            <img v-if="itemImage" :src="itemImage" class="thumb" alt="thumb" />
            <div v-else class="thumb thumb--placeholder"></div>
          </div>
        </el-col>
        <el-col :span="20">
          <el-row :gutter="20">
            <el-col :span="16">
              <ConditionFrame title="検索" icon="fas fa-sliders-h">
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

                  <el-form-item label="キーワード検索">
                    <div class="kw-inputs">
                      <el-input
                        v-model="keyword"
                        placeholder="キーワードを入力"
                        class="q-mr-sm kw-input"
                        clearable
                      />
                    </div>
                  </el-form-item>

                  <el-form-item label="単語の数">
                    <el-input-number
                        v-model="minWords"
                        :min="1"
                        :max="10"
                        :step="1"
                        size="small"
                        class="q-mr-sm num-input--compact"
                        placeholder="最小語数"
                      />
                      〜
                      <el-input-number
                        v-model="maxWords"
                        :min="1"
                        :max="20"
                        :step="1"
                        size="small"
                        class="q-mr-sm num-input--compact"
                        placeholder="最大語数"
                      />
                      <NButton colorType="blue" @click="onSearch">
                        {{ $t('$search') }}
                      </NButton>
                  </el-form-item>
                </el-form>
              </ConditionFrame>
            </el-col>
            <el-col :span="8">
              <ConditionFrame title="商品分析フォルダ" icon="fas fa-folder">
                <div class="folder-row">
                  <NSelectAddNewFolder
                    v-model="selectedFolder"
                    :dataList="folderOptions"
                    class="q-mr-sm folder-select"
                    @openModal="openCreate"
                  />
                  <NButton colorType="green" @click="onAddToFolder">
                    追加
                  </NButton>
                </div>
              </ConditionFrame>
            </el-col>
          </el-row>
        </el-col>
      </el-row>

      <!-- 下部：結果テーブル -->
      <ResultFrame>
        <ChartFrame>
          <template #title>
            <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
            キーワード一覧
          </template>
          <template #content>
            <div class="table-content" v-loading2="loading">
              <NTable
                ref="tableRef"
                border
                stripe
                :tableData="tableData"
                :tableName="tableName"
                :multipleSelect="true"
              />
            </div>
          </template>
        </ChartFrame>
      </ResultFrame>
    </div>
  </div>
</template>

<script>
import { defineComponent, toRefs, reactive, onMounted, computed, ref } from 'vue'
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
  name: 'itemKeywordRecommend',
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
    state.url5 = `${process.env.BASEURL}/v/item/keywordRecommend?Cpage=${
      state.market
    }&catalogId=${route.query?.catalogId || ''}&unique_item_code=${encodeURIComponent(
      currentCode
    )}`
    state.url7 = `${process.env.BASEURL}/v/item/keywordApearTrack?Cpage=${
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
          itemTrackFromItemList: state.url3,
          itemKeywordApearTrack: state.url7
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
      genreText: '',
      keyword: '',
      minWords: 1,
      maxWords: 5,
      folderOptions: [],
      selectedFolder: '',
      loading: false,
      tableName: [],
      tableData: []
    })
    const tableRef = ref(null)

    const splitGenre = (text) => {
      if (!text || typeof text !== 'string') return []
      // 分割用の代表的な区切り文字に対応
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
        {
          label: '直近7日',
          minWidth: 160,
          children: [
            { label: '売上', prop: 'last7_sales', minWidth: 80, align: 'right' },
            { label: '販売量', prop: 'last7_num', minWidth: 80, align: 'right' }
          ]
        },
        {
          label: '直近14日',
          minWidth: 160,
          children: [
            { label: '売上', prop: 'last14_sales', minWidth: 80, align: 'right' },
            { label: '販売量', prop: 'last14_num', minWidth: 80, align: 'right' }
          ]
        },
        {
          label: '直近30日',
          minWidth: 160,
          children: [
            { label: '売上', prop: 'last30_sales', minWidth: 80, align: 'right' },
            { label: '販売量', prop: 'last30_num', minWidth: 80, align: 'right' }
          ]
        },
        { label: '商品数', prop: 'item_count', minWidth: 80, align: 'right' },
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

    const fetchItem = async () => {
      try {
        const { data: res } = await getItemInfo({
          market: state.market,
          unique_item_codes: [decodeURIComponent(currentCode)]
        }, { mock: true })
        const info = res?.data?.list?.[0] || {}
        ui.itemImage = info.item_image || info.info?.item_image || ''
        ui.genreText = info.cid_path_title || info.info?.cid_path_title || ''
        if (!ui.genreText) {
          // fallback: fetch category from trend detail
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
      } catch (e) {
        // ignore
      }
    }

    const fetchFolders = async () => {
      try {
        const { data: res } = await getCatalogs({ market: state.market, need_count: 0 }, { mock: true })
        const list = res?.data?.list || []
        ui.folderOptions = list.map((x) => ({ label: x.catalog_title, value: x.catalog_id }))
        if (ui.folderOptions.length) ui.selectedFolder = ui.folderOptions[0].value
      } catch (e) {
        // ignore
      }
    }

    const makeDummy = () => {
      const rows = []
      for (let i = 1; i <= 10; i++) {
        rows.push({
          keyword: `キーワード${i}`,
          trend: i % 3 === 0 ? '→' : i % 2 === 0 ? '↗' : '↘',
          last30_sales: 1000 * i,
          last30_num: 50 + i,
          last14_sales: 600 * i,
          last14_num: 30 + i,
          last7_sales: 300 * i,
          last7_num: 15 + i,
          item_count: 100 + i
        })
      }
      return rows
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
          ? list.map((it) => ({
              keyword: Array.isArray(it.words) ? it.words.join(' ') : '',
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
              raw_words: it.words
            }))
          : []
      } catch (e) {
        ui.tableData = []
      } finally {
        ui.loading = false
      }
    }

    const onAddToFolder = async () => {
      try {
        const rows = tableRef?.value?.getSelectionRows?.() || []
        const keywords = rows.map((r) => r.keyword).filter(Boolean)
        if (!ui.selectedFolder) {
          ElMessage.warning('フォルダを選択してください')
          return
        }
        if (keywords.length === 0) {
          ElMessage.warning('追加するキーワードを選択してください')
          return
        }
        const payload = {
          market: state.market,
          catalog_id: ui.selectedFolder,
          unique_item_code: decodeURIComponent(currentCode || ''),
          keywords
        }
        const { data: res } = await setKeywordTrack(payload)
        if (res?.code === RESPONSE_CODE_SUCCESS) {
          ElMessage.success('キーワードを追加しました。結果の反映まで1時間程度お待ちください。')
        } else {
          ElMessage.error(res?.message || '追加に失敗しました')
        }
      } catch (e) {
        ElMessage.error('追加に失敗しました')
      }
    }

    const onDownload = (type) => {
      const header = [
        'キーワード',
        '検索トレンド',
        '直近30日_売上',
        '直近30日_販売量',
        '直近14日_売上',
        '直近14日_販売量',
        '直近7日_売上',
        '直近7日_販売量',
        '商品数'
      ]
      const rows = ui.tableData.map((r) => [
        r.keyword,
        r.trend,
        r.last30_sales,
        r.last30_num,
        r.last14_sales,
        r.last14_num,
        r.last7_sales,
        r.last7_num,
        r.item_count
      ])
      if (type === 'xls') downloadExcel([header, ...rows])
      else downloadCsv([header, ...rows])
    }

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

    const openCreate = () => {
      // フォルダ新規作成モーダルを表示（必要であれば実装）
    }

    onMounted(() => {
      buildTable()
      fetchItem()
      fetchFolders()
      ui.tableData = makeDummy()
    })

    return {
      ...toRefs(state),
      linkTo,
      ...toRefs(ui),
      genrePath,
      onSearch,
      onAddToFolder,
      onDownload,
      openCreate,
      handleDetail,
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
  padding: 20px;
}
.top-row {
  margin-bottom: 16px;
}
.thumb-col .thumb-box {
  width: 100%;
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
}
.num-input--compact {
  width: 80px;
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
