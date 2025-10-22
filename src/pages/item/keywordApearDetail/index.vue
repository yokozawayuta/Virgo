<template>
  <div class="item">
    <ItemBreadcrumbOld :catalogTitle="catalogTitle" v-if="!form" />
    <Calculation :market="market" :syncLocal="true" classType="save-to-local-type" />
    <!-- このページはタブナビゲーションを持たない独立ページ -->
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
              <el-row :gutter="20" class="meta-grid">
                <el-col :span="12">
                  <el-form-item label="商品名">
                    <div class="field-text">{{ itemTitle || '—' }}</div>
                  </el-form-item>
                  <el-form-item label="メーカー">
                    <div class="field-text">{{ makerTitle || '—' }}</div>
                  </el-form-item>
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
                  <el-form-item label="追跡KW">
                    <div class="field-text">{{ keyword || '—' }}</div>
                  </el-form-item>
                  <el-form-item label="単語の数">
                    <div class="field-text">{{ wordCount }}</div>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="最新取得日時">
                    <div class="field-text">{{ latestFetchedAt || '—' }}</div>
                  </el-form-item>
                  <el-form-item label="最新広告順位">
                    <div class="field-text">{{ latestAdRank ?? '—' }}</div>
                  </el-form-item>
                  <el-form-item label="最新検索順位">
                    <div class="field-text">{{ latestSearchRank ?? '—' }}</div>
                  </el-form-item>
                  <el-form-item label="期間">
                    <div class="field-text">{{ periodStart }} 〜 {{ periodEnd }}</div>
                  </el-form-item>
                  <el-form-item label="キーワード">
                    <div class="kw-inputs">
                      <NButton colorType="blue" @click="refresh">更新</NButton>
                    </div>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </ConditionFrame>
        </el-col>
      </el-row>

      <ResultFrame>
        <el-row :gutter="20">
          <el-col :span="14">
            <ChartFrame :hideDefaultBtns="true">
              <template #title>
                <font-awesome-icon :icon="['fas', 'chart-line']" class="b-mr-10" /> 検索順位トレンド
              </template>
              <template #btns></template>
              <template #content>
                <div class="chart" ref="chartRef"></div>
              </template>
            </ChartFrame>
          </el-col>
          <el-col :span="10">
            <ChartFrame :hideDefaultBtns="true">
              <template #title>
                <font-awesome-icon :icon="['fas', 'chart-area']" class="b-mr-10" /> Google Trends（モック）
              </template>
              <template #btns></template>
              <template #content>
                <div class="gt-container" ref="gtRef"></div>
              </template>
            </ChartFrame>
          </el-col>
        </el-row>
      </ResultFrame>
    </div>
  </div>
  
</template>

<script>
import { defineComponent, reactive, toRefs, onMounted, ref, computed, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import * as echarts from 'echarts'

import { getItemInfo, getItemTrendDetail } from '@/api/item'
import { ConditionFrame, NButton, ChartFrame, ResultFrame } from '@/components/'
import { ItemBreadcrumbOld } from '@/components/pages/item/'
import Calculation from '@/components/Calculation'
import { initDate } from '@/pages/shop/commonJs/date.js'

export default defineComponent({
  name: 'itemKeywordApearDetail',
  components: { ItemBreadcrumbOld, Calculation, ConditionFrame, ChartFrame, ResultFrame, NButton },
  setup() {
    const route = useRoute()
    const state = reactive({
      catalogTitle: route.query?.catalogTitle || history.state?.catalogTitle || '',
      form: route.path.indexOf('/shop') > -1,
      market: route.query?.Cpage || 'rakuten',
      platform_shop_code: route.query?.platform_shop_code || '',
      catalogId: route.query?.catalogId || ''
    })

    const currentCode = route.query.unique_item_code || route.query.unique_item_codes || ''
    // このページはタブ遷移を持たないため、リンク処理は不要

    const ui = reactive({
      itemImage: '',
      genreText: '',
      keyword: decodeURIComponent(route.query?.kw || '') || '',
      itemTitle: '',
      makerTitle: '',
      latestFetchedAt: '',
      latestAdRank: null,
      latestSearchRank: null,
      periodStart: '',
      periodEnd: '',
      loading: false
    })
    const splitGenre = (text) => {
      if (!text || typeof text !== 'string') return []
      const parts = text
        .split(/\s*[»›＞>/→]\s*/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
      return parts
    }
    const genrePath = computed(() => splitGenre(ui.genreText))

    const chartRef = ref(null)
    const gtRef = ref(null)
    let chart

    const renderChart = () => {
      if (!chartRef.value) return
      if (chart) { chart.dispose() }
      chart = echarts.init(chartRef.value, null, { renderer: 'svg' })
      const days = Array.from({ length: 14 }, (_, idx) => {
        const d = new Date()
        d.setDate(d.getDate() - (13 - idx))
        return `${d.getMonth() + 1}/${d.getDate()}`
      })
      const mock = days.map((_, i) => Math.max(1, Math.floor(1 + Math.abs(7 - i) + Math.random() * 5)))
      const option = {
        tooltip: { trigger: 'axis' },
        grid: { left: 40, right: 20, top: 30, bottom: 30 },
        xAxis: { type: 'category', data: days, boundaryGap: false },
        yAxis: { type: 'value', inverse: true, name: '順位', nameLocation: 'start', nameGap: 10 },
        series: [{ name: '検索順位', type: 'line', smooth: true, data: mock }]
      }
      chart.setOption(option)
    }

    const loadTrends = async () => {
      const kw = ui.keyword || 'Cursor'
      const ensureLoader = () => new Promise((resolve) => {
        if (window.trends && window.trends.embed) return resolve()
        const id = 'trends-embed-loader'
        if (document.getElementById(id)) {
          const onReady = () => resolve()
          setTimeout(onReady, 500)
          return
        }
        const s = document.createElement('script')
        s.id = id
        s.src = 'https://ssl.gstatic.com/trends_nrtr/4215_RC01/embed_loader.js'
        s.onload = () => resolve()
        document.head.appendChild(s)
      })
      await ensureLoader()
      nextTick(() => {
        try {
          if (window.trends && window.trends.embed && gtRef.value) {
            const conf = { comparisonItem: [{ keyword: kw, geo: 'JP', time: 'now 1-d' }], category: 0, property: '' }
            const extras = { exploreQuery: `q=${encodeURIComponent(kw)}&date=now%201-d&geo=JP&hl=ja`, guestPath: 'https://trends.google.co.jp:443/trends/embed/' }
            if (window.trends.embed.renderExploreWidgetTo) {
              window.trends.embed.renderExploreWidgetTo(gtRef.value, 'TIMESERIES', conf, extras)
            } else if (window.trends.embed.renderExploreWidget) {
              // fallback: inject script usage (may write globally)
              window.trends.embed.renderExploreWidget('TIMESERIES', conf, extras)
            }
          }
        } catch (e) {}
      })
    }

    const refresh = () => {
      renderChart()
      loadTrends()
    }

    const fetchItem = async () => {
      try {
        const { data: res } = await getItemInfo({ market: state.market, unique_item_codes: [decodeURIComponent(currentCode)] }, { mock: true })
        const info = res?.data?.list?.[0] || {}
        ui.itemImage = info.item_image || info.info?.item_image || ''
        ui.itemTitle = info.item_title || info.info?.item_title || ''
        ui.makerTitle = info.maker_title || info.info?.maker_title || info.brand_title || info.info?.brand_title || ''
        ui.genreText = info.cid_path_title || info.info?.cid_path_title || ''
        const d = initDate(state.market)
        ui.periodStart = d.dateStart
        ui.periodEnd = d.dateEnd
        try {
          const { data } = await getItemTrendDetail({ market: state.market, unique_item_code: decodeURIComponent(currentCode), date_start: d.dateStart, date_end: d.dateEnd }, { mock: true })
          const cr = data?.data?.category_rank || []
          if (!ui.genreText && cr.length > 0) ui.genreText = cr[cr.length - 1]?.cid_path_title || cr[0]?.cid_path_title || ''
          // 最新検索順位（最後のカテゴリの最後のトレンドのrank）
          const lastCat = cr?.[cr.length - 1]
          const lastTrend = lastCat?.trend?.[lastCat.trend.length - 1]
          ui.latestSearchRank = lastTrend?.rank ?? null
          // 最新取得日時（トレンドが持つ日時 or 現在時刻）
          ui.latestFetchedAt = lastTrend?.date || new Date().toISOString().slice(0, 19).replace('T', ' ')
        } catch (e) {}
      } catch (e) {}
    }

    onMounted(() => {
      fetchItem()
      renderChart()
      loadTrends()
    })

    const wordCount = computed(() => {
      const kw = ui.keyword?.trim()
      if (!kw) return 0
      return kw.split(/\s+/).filter(Boolean).length
    })

    return { ...toRefs(state), ...toRefs(ui), genrePath, chartRef, gtRef, refresh, wordCount }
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
.chart { width: 100%; height: 380px; }
.gt-container { width: 100%; height: 380px; overflow: hidden; }
</style>
