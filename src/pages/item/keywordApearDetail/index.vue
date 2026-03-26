<template>
  <div class="item">
    <ItemBreadcrumbOld
      :catalogTitle="catalogTitle"
      :catalogId="catalogId"
      :itemTitle="itemTitle"
      v-if="!form"
    />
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
                  <el-form-item label="ショップ名">
                    <div class="field-text">{{ shopTitle || '—' }}</div>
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
                    <div class="field-text" v-loading="loading">{{ latestFetchedAt || '—' }}</div>
                  </el-form-item>
                  <el-form-item label="最新広告順位">
                    <div class="field-text">{{ latestAdRank ?? '—' }}</div>
                  </el-form-item>
                  <el-form-item label="最新検索順位">
                    <div class="field-text" v-loading="loading">{{ latestSearchRank ?? '—' }}</div>
                  </el-form-item>
                  <el-form-item label="期間">
                    <div class="field-text">{{ periodStart }} 〜 {{ periodEnd }}</div>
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
              <template #btns>
                <div class="q-mr-xs">
                  <NButton colorType="white" class="btn" :disabled="loading || trendData.length === 0" @click="onDownload('xls')">
                    <font-awesome-icon :icon="['fas', 'download']" class="q-mr-xs" /> XLS DL
                  </NButton>
                </div>
                <div class="q-mr-md">
                  <NButton colorType="white" class="btn" :disabled="loading || trendData.length === 0" @click="onDownload('csv')">
                    <font-awesome-icon :icon="['fas', 'download']" class="q-mr-xs" /> CSV DL
                  </NButton>
                </div>
              </template>

              <template #content>
                <div class="chart" ref="chartRef" v-loading="loading"></div>
              </template>
            </ChartFrame>
          </el-col>
          <el-col :span="10">
            <ChartFrame :hideDefaultBtns="true">
              <template #title>
                <font-awesome-icon :icon="['fas', 'chart-area']" class="b-mr-10" /> Google Trends
              </template>

              <template #content>
                <div v-if="!trendsLoaded" class="gt-placeholder">
                  <el-button type="primary" @click="loadTrends">Google Trendsを読み込む</el-button>
                </div>
                <div v-else class="gt-container" ref="gtRef"></div>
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

import { getItemInfo, getItemTrendDetail, getItemKeywordTrackList, getKeywordTrackMetrics } from '@/api/item'
import { ConditionFrame, ChartFrame, ResultFrame, NButton } from '@/components/'
import Calculation from '@/components/Calculation'
import { ItemBreadcrumbOld } from '@/components/pages/item/'
import { initDate } from '@/pages/shop/commonJs/date.js'
import { downloadCsv, downloadExcel } from '@/util/'
import { resolveKeywordAnalysisQuery } from '@/util/keywordAnalysisToken'

export default defineComponent({
  name: 'itemKeywordApearDetail',
  components: { ItemBreadcrumbOld, Calculation, ConditionFrame, ChartFrame, ResultFrame, NButton },
  setup() {
    const route = useRoute()
    const getResolvedQuery = () => resolveKeywordAnalysisQuery(route.query)
    const resolvedQuery = getResolvedQuery()
    const state = reactive({
      catalogTitle: resolvedQuery.catalogTitle || history.state?.catalogTitle || '',
      form: route.path.indexOf('/shop') > -1,
      market: resolvedQuery.Cpage || route.query?.Cpage || 'rakuten',
      platform_shop_code:
        resolvedQuery.platform_shop_code || route.query?.platform_shop_code || '',
      catalogId: resolvedQuery.catalogId || route.query?.catalogId || ''
    })

    const currentCode =
      resolvedQuery.unique_item_code ||
      resolvedQuery.unique_item_codes ||
      ''
    // このページはタブ遷移を持たないため、リンク処理は不要

    const ui = reactive({
      itemImage: '',
      genreText: '',
      keyword: decodeURIComponent(resolvedQuery.kw || route.query?.kw || '') || '',
      itemTitle: '',
      shopTitle: '',
      latestFetchedAt: '',
      latestAdRank: null,
      latestSearchRank: null,
      periodStart: '',
      periodEnd: '',

      loading: false,
      trendsLoaded: false,
      trendData: []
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

    const renderChart = (dataList = []) => {
      if (!chartRef.value) return
      if (chart) { chart.dispose() }
      chart = echarts.init(chartRef.value, null, { renderer: 'svg' })
      
      const days = []
      const ranks = []
      
      if (dataList.length > 0) {
        dataList.forEach(item => {
          // item.date is expected to be YYYY-MM-DD
          days.push(item.date.slice(5)) // MM-DD
          // If rank is 0 or null, it means out of rank. ECharts handles unlinked data if null.
          ranks.push(item.rank && item.rank > 0 ? item.rank : null)
        })
      } else {
        // Fallback or empty state if no data
        const d = new Date()
        const dateStr = `${d.getMonth() + 1}/${d.getDate()}`
        days.push(dateStr)
        ranks.push(null)
      }

      const option = {
        tooltip: { trigger: 'axis' },
        grid: { left: 40, right: 20, top: 30, bottom: 30 },
        xAxis: { type: 'category', data: days, boundaryGap: false },
        yAxis: { 
          type: 'value', 
          inverse: true, 
          name: '順位', 
          nameLocation: 'start', 
          nameGap: 10,
          min: 1,
          minInterval: 1
        },
        series: [{ 
          name: '検索順位', 
          type: 'line', 
          smooth: true, 
          connectNulls: false, // Breaks line if rank is missing/null (out of rank)
          data: ranks 
        }]
      }
      chart.setOption(option)
    }

    const fetchTrendData = async () => {
      ui.loading = true
      try {
        const kw = ui.keyword
        if (!kw) {
          renderChart([])
          ui.trendData = []
          return
        }
        
        // Use latestFetchedAt if available, otherwise today
        let endDateStr = ''
        if (ui.latestFetchedAt) {
           endDateStr = ui.latestFetchedAt.split(' ')[0]
        } else {
           const today = new Date()
           const y = today.getFullYear()
           const m = ('0' + (today.getMonth() + 1)).slice(-2)
           const d = ('0' + today.getDate()).slice(-2)
           endDateStr = `${y}-${m}-${d}`
        }

        const end = new Date(endDateStr)
        const start = new Date(end)
        start.setDate(start.getDate() - 29) // 30 days range including end date

        const formatDate = (d) => {
          const y = d.getFullYear()
          const m = ('0' + (d.getMonth() + 1)).slice(-2)
          const day = ('0' + d.getDate()).slice(-2)
          return `${y}-${m}-${day}`
        }

        const params = {
          market: state.market,
          unique_item_code: decodeURIComponent(currentCode),
          keyword: kw,
          date_start: formatDate(start),
          date_end: formatDate(end)
        }

        ui.periodStart = params.date_start
        ui.periodEnd = params.date_end

        const { data: res } = await getKeywordTrackMetrics(params)
        const list = res?.data?.list || []
        
        // Map to internal format
        // The API returns list of { date, rank_ads, rank_normal }
        // We want to fill in missing dates? Or just use what's returned?
        // The previous logic generated 30 dates. The new API might return gaps.
        // Let's rely on API data, or fill gaps if needed. ECharts handles time axis but here we use category.
        // Ideally we should have continuous dates.
        
        // Let's just use the list from API for now, assuming it returns contiguous days or we accept gaps.
        // Actually, for "Trend" usually continuous X axis is better. 
        // Let's stick to API return order.
        
        const validResults = list.map(item => ({
          date: item.date,
          rank: item.rank_normal,
          rank_ads: item.rank_ads,
          rank_normal: item.rank_normal
        }))

        ui.trendData = validResults

        if (validResults.length > 0) {
           const lastValid = validResults[validResults.length - 1]
           ui.latestSearchRank = lastValid.rank
           ui.latestAdRank = lastValid.rank_ads
           // latestFetchedAtはfetchItem内でgetItemKeywordTrackListから取得したlast_spider_timeを使用
           // ここでは更新しない（keywordAnalysisページと一致させるため）
        } else {
           ui.latestSearchRank = null
           ui.latestAdRank = null
        }

        renderChart(validResults)

      } catch (e) {
        console.error(e)
        renderChart([])
        ui.trendData = []
      } finally {
        ui.loading = false
      }
    }

    const loadTrends = async () => {
      ui.trendsLoaded = true
      await nextTick()

      const kw = ui.keyword || 'Cursor'
      const ensureLoader = () => new Promise((resolve) => {
        if (window.trends && window.trends.embed) return resolve()
        
        const id = 'trends-embed-loader'
        let s = document.getElementById(id)
        if (!s) {
          s = document.createElement('script')
          s.id = id
          s.src = 'https://ssl.gstatic.com/trends_nrtr/4215_RC01/embed_loader.js'
          document.head.appendChild(s)
        }
        
        const interval = setInterval(() => {
          if (window.trends && window.trends.embed) {
            clearInterval(interval)
            resolve()
          }
        }, 100)
        
        setTimeout(() => {
          clearInterval(interval)
          resolve()
        }, 10000)
      })
      await ensureLoader()
      nextTick(() => {
        try {
          if (window.trends && window.trends.embed && gtRef.value) {
            const conf = { comparisonItem: [{ keyword: kw, geo: 'JP', time: 'today 1-m' }], category: 0, property: '' }
            const extras = { exploreQuery: `q=${encodeURIComponent(kw)}&date=today%201-m&geo=JP&hl=ja`, guestPath: 'https://trends.google.co.jp:443/trends/embed/' }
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
      ui.trendsLoaded = false
      fetchTrendData()
    }

    const fetchItem = async () => {
      try {
        const { data: res } = await getItemInfo({ market: state.market, unique_item_codes: [decodeURIComponent(currentCode)] }, { mock: true })
        const info = res?.data?.list?.[0] || {}
        ui.itemImage = info.item_image || info.info?.item_image || ''
        ui.itemTitle = info.item_title || info.info?.item_title || ''
        ui.shopTitle = info.shop_title || info.info?.shop_title || ''
        // Fallback: extract shop name from item title if missing
        if (!ui.shopTitle && ui.itemTitle) {
          const parts = ui.itemTitle.split(/[|｜]/)
          if (parts.length > 1) {
            const lastPart = parts[parts.length - 1].trim()
            if (lastPart) {
              ui.shopTitle = lastPart
            }
          } else {
            const match = ui.itemTitle.match(/【(.*?)】$/)
            if (match && match[1]) {
              ui.shopTitle = match[1]
            }
          }
        }
        ui.genreText = info.cid_path_title || info.info?.cid_path_title || ''
        const d = initDate(state.market)
        ui.periodStart = d.dateStart
        ui.periodEnd = d.dateEnd
        try {
          const { data } = await getItemTrendDetail({ market: state.market, unique_item_code: decodeURIComponent(currentCode), date_start: d.dateStart, date_end: d.dateEnd }, { mock: true })
          const cr = data?.data?.category_rank || []
          if (!ui.genreText && cr.length > 0) ui.genreText = cr[cr.length - 1]?.cid_path_title || cr[0]?.cid_path_title || ''
        } catch (e) {}

        // 最新取得日時はgetItemKeywordTrackListから取得したlast_spider_timeを使用（keywordAnalysisと一致させる）
        // データがない場合は空のままにする
        if (state.catalogId) {
           try {
             const { data: res } = await getItemKeywordTrackList({
               market: state.market,
               unique_item_code: decodeURIComponent(currentCode),
               catalog_id: state.catalogId
             })
             const list = res?.data?.list || []
             const trackItem = list.find(x => x.keyword === ui.keyword)
             if (trackItem && trackItem.last_spider_time) {
               ui.latestFetchedAt = trackItem.last_spider_time
             }
           } catch (e) {
             console.error(e)
           }
        }
      } catch (e) {}
    }

    onMounted(async () => {
      await fetchItem()
      fetchTrendData()
    })

    const wordCount = computed(() => {
      const kw = ui.keyword?.trim()
      if (!kw) return 0
      return kw.split(/\s+/).filter(Boolean).length
    })

    const onDownload = (type) => {
      const header = [
        '取得日時',
        'キーワード',
        '単語の数',
        '<PR>サーチ広告表示順位(PC)',
        '<organic>直近表示順位'
      ]

      const adCheck = (val) => {
        if (val === null || val === undefined || val === '' || val === '0' || val === 0 || val === '-') {
          return '圏外(2ページ目以降)'
        }
        return val
      }

      const rows = ui.trendData.map((item) => {
        const rank = item.rank_normal && item.rank_normal > 0 ? item.rank_normal : '圏外(2ページ目以降)'
        return [
          item.date,
          ui.keyword,
          wordCount.value,
          adCheck(item.rank_ads),
          rank
        ]
      })

      if (type === 'xls') downloadExcel([header, ...rows], 'SearchRankTrend')
      else downloadCsv([header, ...rows], 'SearchRankTrend')
    }

    return { ...toRefs(state), ...toRefs(ui), genrePath, chartRef, gtRef, refresh, wordCount, loadTrends, onDownload }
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
.gt-placeholder { width: 100%; height: 380px; display: flex; justify-content: center; align-items: center; background: #fafafa; border: 1px dashed #eee; }
</style>
