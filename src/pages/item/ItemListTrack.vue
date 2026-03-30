<template>
  <div class="item">
    <div class="shop-breadCrumb">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0">></span>
        <span
          :class="
            index > 1 && index < breadCrumb.length - 1
              ? 'shop-hover-underline'
              : ''
          "
          @click="index === 2 ? goToPath('index') : ''"
        >
          {{ item.title }}
        </span>
      </template>
    </div>
    <Calculation
      :market="market"
      :syncLocal="true"
      @change="windowReload"
      classType="save-to-local-type"
    ></Calculation>
    <div class="b-flex">
      <a
        class="stat-tab"
        :href="url1"
        @click.prevent="
          linkTo({ catalogId: 0, type: 'price', Cpage: market }, $event, url1)
        "
        :class="[track_type === 'price' ? 'stat-tab-active' : 'link']"
      >
        <span>
          <q-icon name="fas fa-cubes"></q-icon>
          {{ $t('$itemListTrackPrice') }}
        </span>
      </a>
      <a
        class="stat-tab"
        :href="url2"
        @click.prevent="
          linkTo({ catalogId: 0, type: 'title', Cpage: market }, $event, url2)
        "
        :class="[track_type === 'title' ? 'stat-tab-active' : 'link']"
      >
        <span>
          <q-icon name="fas fa-chart-line"></q-icon>
          {{ $t('$itemListTrackTitle') }}
        </span>
      </a>
      <a
        class="stat-tab"
        :href="url2"
        @click.prevent="
          linkTo({ catalogId: 0, type: 'keyword', Cpage: market }, $event, url2)
        "
        :class="[track_type === 'keyword' ? 'stat-tab-active' : 'link']"
      >
        <span>
          <q-icon name="fas fa-chart-line"></q-icon>
          {{ $t('$itemListTrackKeyword') }}
          <span class="new-badge">New!</span>
        </span>
      </a>
    </div>
    <div class="main-box">
      <ResultFrame>
        <ChartFrame
          v-if="track_type !== 'keyword'"
          :chartId="chartId"
          @resize="resize"
          class="n-margin-bottom0"
        >
          <template #title>
            <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          </template>
          <template #btns>
            <span @click.stop="showDialog2 = true" class="compare-item">
              {{ $t('$wayOfCompareItems') }}
            </span>
            <div class="q-mr-xs" v-if="getAllAuth('Download')">
              <NButton
                colorType="white"
                class="btn"
                @click.stop="getItemData('download', 'xls')"
              >
                <q-icon class="fas fa-download q-mr-xs"></q-icon>
                XLS DL
              </NButton>
            </div>
            <div class="q-mr-md" v-if="getAllAuth('Download')">
              <NButton
                colorType="white"
                class="btn"
                @click.stop="getItemData('download', 'csv')"
              >
                <q-icon class="fas fa-download q-mr-xs"></q-icon>
                CSV DL
              </NButton>
            </div>
          </template>
          <template #content>
            <div class="table-content" v-loading2="loading">
              <NTable
                border
                stripe
                :tableName="tableName"
                :defaultSort="defaultSort"
                :tableData="tableData"
                @changeSort="getItemData('order', $event)"
              ></NTable>
            </div>
            <div class="pagination-content">
              <el-pagination
                background
                layout="prev, pager, next"
                :total="totalNum"
                v-model:current-page="curPage"
                :pageSize="pageSize"
                class="b-justify-end q-mt-md"
              />
            </div>
          </template>
        </ChartFrame>
        <ChartFrame
          v-if="track_type === 'keyword'"
          :chartId="chartId + '_keyword'"
          @resize="resize"
          class="n-margin-bottom0"
        >
          <template #title>
            <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
            {{ $t('$itemListTrackKeyword') }}
            <div class="title-stats-inline">
              <div>キーワード追跡枠数({{ keywordCount }}/{{ keywordLimit }})</div>
            </div>
          </template>
          <template #btns>
            <div class="q-mr-xs" v-if="getAllAuth('Download')">
              <NButton
                colorType="white"
                class="btn"
                @click.stop="getItemData('download', 'xls')"
              >
                <q-icon class="fas fa-download q-mr-xs"></q-icon>
                XLS DL
              </NButton>
            </div>
            <div class="q-mr-md" v-if="getAllAuth('Download')">
              <NButton
                colorType="white"
                class="btn"
                @click.stop="getItemData('download', 'csv')"
              >
                <q-icon class="fas fa-download q-mr-xs"></q-icon>
                CSV DL
              </NButton>
            </div>
          </template>
          <template #dl-info>
            <div class="title-header-actions">
              <NButton
                colorType="red"
                @click="onDeleteSelected"
                class="delete-btn"
              >
                選択したキーワードを削除
              </NButton>
            </div>
          </template>
          <template #content>

            <div class="table-content" v-loading2="recommendLoading">
              <NTable
                ref="recommendTableRef"
                border
                stripe
                :tableName="recommendTableName"
                :tableData="recommendTableData"
                :multipleSelect="true"
              ></NTable>
            </div>

          </template>
        </ChartFrame>
      </ResultFrame>
    </div>
  </div>
  <ItemCompare @compare="compare" ref="compareRef"></ItemCompare>
  <ItemCompareDialog
    v-model="showDialog2"
    @callback="showDialog2 = false"
  ></ItemCompareDialog>
  <ItemNoticePanel v-if="tableData.length > 0" />
</template>

<script>
import { reactive, toRefs, ref, watch, onMounted, provide, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'

import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'

import { getItemList, getKeywordTrackList, delKeywordTrack, RESPONSE_CODE_SUCCESS } from '@/api/item'
import { $t } from '@/boot/i18n'
import {
  ChartFrame,
  NTable,
  NButton,
  ResultFrame,
  Tooltip,

} from '@/components/'
import Calculation from '@/components/Calculation'
import {
  ItemSetTrackItemBtn,
  ItemNoticePanel,
  Vhtml
} from '@/components/pages/item/'
import ItemCompareDialog from '@/pages/shop/compare/ItemCompareDialog.vue'
import ItemCompare from '@/pages/shop/list/compare/itemCompare.vue'
import store from '@/store/index.js'
import {
  getSmallImg,
  useMixPagination,
  numFormat,
  downloadCsv,
  downloadExcel
} from '@/util/'
import {
  buildKeywordAnalysisQuery,
  buildKeywordAnalysisUrl
} from '@/util/keywordAnalysisToken'

export default {
  components: {
    ResultFrame,
    ChartFrame,
    NButton,
    NTable,
    ItemCompare,
    ItemCompareDialog,
    ItemNoticePanel,
    Calculation,

  },
  setup() {
    const router = useRouter()
    const route = useRoute()
    const resize = () => {
      //
    }
    const goToPath = (type) => {
      if (type === 'index') {
        router.push({ name: 'catalogList', query: { Cpage: state.market } })
      }
    }
    const state = reactive({
      chartId: 'itemTrack',
      market: route.query?.Cpage || 'rakuten',
      catalog: route.query?.catalog || 'price', // price, title
      track_type: route.query?.type || 'price',
      showDialog2: false,
      compareRef: null,
      recommendTableRef: null, // Initial state if needed, but ref is separate
      url1: '',
      url2: '',
      // Keyword Tracking State
      trackTableData: [],
      trackTableName: [],
      keywordLoading: false,
      // Keyword Recommend State (replacing Track keywords logic for this view as requested)
      recommendKeyword: '',
      minWords: 1,
      maxWords: null,
      recommendLoading: false,
      recommendTableName: [],
      recommendTableData: [],
      // Dynamic counts for display
      keywordCount: 0,
      keywordLimit: 0,
      itemCount: 0,
      itemLimit: 500
    })

    const breadCrumb = computed(() => {
      const marketName =
        state.market && state.market.length > 0
          ? state.market.replace(
              state.market[0],
              state.market[0].toUpperCase()
            )
          : ''
      return [
        {
          title: marketName
        },
        { title: $t('$itemAnalysis') },
        { title: $t('$allFolders') },
        {
          title:
            state.track_type === 'price'
              ? $t('$itemListTrackPrice')
              : state.track_type === 'title'
              ? $t('$itemListTrackTitle')
              : $t('$itemListTrackKeyword')
        }
      ]
    })

    const buildRecommendTable = () => {
      state.recommendTableName = [
        { type: 'selection', width: 60, fixed: 'left' },
        { label: 'キーワード', prop: 'keyword', minWidth: 140, align: 'left', fixed: 'left' },
        {
          label: $t('$item'),
          width: 80,
          prop: 'item_image',
          fixed: 'left',
          render(h, scope) {
            const img = scope.item_image ? scope.item_image : ''
            const url = getSmallImg(state.market, img)
            return h(() => [
              h('img', {
                src: url,
                class: 'search-image b-pointer',
                onClick: () => {
                  window.open(scope.item_url, '_blank')
                }
              })
            ])
          }
        },
        {
          label: '商品名',
          minWidth: 300,
          prop: 'item_title',
          align: 'left',
          fixed: 'left',
          render: (h, scope) => {
             const trimmed =
              scope?.item_title?.length > 70
                ? scope.item_title.substring(0, 70) + '...'
                : scope.item_title || scope.keyword
            return h('a', { href: scope.item_url, target: '_blank', class: 'shop-hover-underline' }, trimmed)
          }
        },
        {
          label: $t('$lastSaleAll2'),
          minWidth: 160,
          children: [
            {
              label: '直近30日',
              minWidth: 160,
              children: [
                { label: '売上', prop: 'last30_sales', minWidth: 80, align: 'right', render: (h, scope) => numFormat(Math.round(scope.last30_sales / 1000)) },
                { label: '販売量', prop: 'last30_num', minWidth: 80, align: 'right', render: (h, scope) => numFormat(scope.last30_num) }
              ]
            }
          ]
        },
        {
          label: '検索順位',
          width: 100,
          align: 'center',
          render: (h, scope) => {
            return h(
              'a',
              {
                class: 'search-rank-btn',
                href: buildKeywordAnalysisUrl(
                  `${process.env.BASEURL}/v/item/keywordAnalysis`,
                  {
                    Cpage: state.market,
                    catalogId: 0,
                    unique_item_code: scope.unique_item_code,
                    tab: 'track'
                  }
                ),
                onClick: (e) => {
                  if (!e.ctrlKey && !e.metaKey) {
                    e.preventDefault()
                    router.push({
                      name: 'itemKeywordAnalysis',
                      query: buildKeywordAnalysisQuery({
                        Cpage: state.market,
                        catalogId: 0,
                        unique_item_code: scope.unique_item_code,
                        tab: 'track'
                      })
                    })
                  }
                }
              },
              '検索順位'
            )
          }
        }
      ]
    }

    const recommendTableRef = ref(null)

    const fetchTrackedItemCodes = async () => {
      try {
        const pageSize = 500
        const codes = new Set()
        const addCodes = (items) => {
          items.forEach((item) => {
            const uniqueCode = item.unique_item_code || item.unique_item_codes
            if (uniqueCode) codes.add(uniqueCode)
            if (item.item_code) codes.add(item.item_code)
          })
        }

        const { data: firstRes } = await getItemList({
          market: state.market,
          page: 1,
          page_size: pageSize
        })
        const firstList = firstRes?.data?.list || []
        addCodes(firstList)

        const totalNum = firstRes?.data?.total_num || firstList.length
        const totalPages = Math.ceil(totalNum / pageSize)
        for (let page = 2; page <= totalPages; page += 1) {
          const { data: res } = await getItemList({
            market: state.market,
            page,
            page_size: pageSize
          })
          const list = res?.data?.list || []
          addCodes(list)
        }
        return codes
      } catch (e) {
        console.error('[ERROR] Failed to fetch tracked item codes:', e)
        return null
      }
    }

    const fetchKeywordTrackAll = async () => {
      const pageSize = 500
      let page = 1
      let totalNum = 0
      const all = []
      const meta = {}
      while (true) {
        const { data: res } = await getKeywordTrackList({
          market: state.market,
          page,
          page_size: pageSize,
          sort_type: 'last_30_sales',
          order_type: 'desc'
        })
        const list = res?.data?.list || []
        if (page === 1) {
          totalNum = res?.data?.total_num ?? list.length
          meta.keyword_limit = res?.data?.notice_keyword_limit ?? res?.data?.keyword_limit
          meta.item_limit = res?.data?.item_limit
          meta.item_count = res?.data?.item_count
          meta.keyword_count = res?.data?.notice_keyword_count ?? res?.data?.keyword_count
        }
        all.push(...list)
        if (list.length < pageSize) break
        if (totalNum && all.length >= totalNum) break
        page += 1
      }
      return { list: all, totalNum, meta }
    }

    const onSearchRecommend = async () => {
      // Clear selection before searching/refreshing
      if (recommendTableRef.value) {
         recommendTableRef.value.clearSelection?.()
      }
      state.recommendLoading = true
      try {
        const trackedCodes = await fetchTrackedItemCodes()
        // Fetch all keyword tracking rows (no pagination in UI)
        const resAll = await fetchKeywordTrackAll()
        let list = resAll.list || []
        if (trackedCodes) {
          list = list.filter((it) => {
            const code = it?.unique_item_code || it?.item_code
            return code && trackedCodes.has(code)
          })
        }
        state.recommendTableData = Array.isArray(list)
          ? list.map((it) => {
              const pick = (...keys) => {
                for (const k of keys) {
                  const v = it?.[k]
                  if (v !== undefined && v !== null) return v
                }
                return 0
              }
              return {
                keyword: it.keyword || '', // Might be empty if it's purely item list
                item_title: it.item_title,
                item_image: it.item_image,
                item_url: it.item_url,
                last30_sales: pick('last_30_sales', 'last30_sales'),
                last30_num: pick('last_30_num', 'last30_num'),
                last14_sales: pick('last_14_sales', 'last14_sales'),
                last14_num: pick('last_14_num', 'last14_num'),
                last7_sales: pick('last_7_sales', 'last7_sales'),
                last7_num: pick('last_7_num', 'last7_num'),
                item_count: pick('item_count', 'item_cnt'), // might not exist in 4.3
                 // unique_item_code: it.unique_item_code
                unique_item_code: it.unique_item_code || it.item_code // Ensure we have the code for deletion
              }
            })
          : []
         state.totalNum = list.length
         // Update dynamic counts from API meta when available
         if (resAll.meta?.keyword_count !== undefined && resAll.meta?.keyword_count !== null) {
           state.keywordCount = resAll.meta.keyword_count
         } else {
           state.keywordCount = state.recommendTableData.length
         }
         // Count unique items for itemCount
         const uniqueItems = new Set(state.recommendTableData.map(r => r.unique_item_code).filter(Boolean))
         state.itemCount = resAll.meta?.item_count ?? uniqueItems.size
         // If limits are provided by API
         if (resAll.meta?.keyword_limit !== undefined && resAll.meta?.keyword_limit !== null) {
           state.keywordLimit = resAll.meta.keyword_limit
         }
         if (resAll.meta?.item_limit) state.itemLimit = resAll.meta.item_limit
      } catch (e) {
        state.recommendTableData = []
        console.error(e)
      } finally {
        state.recommendLoading = false
      }
    }

    const onDeleteSelected = async () => {
      try {
        const rows = (recommendTableRef?.value?.getSelectionRows?.() || [])
        
        if (rows.length === 0) {
          ElMessage.warning('削除するキーワードを選択してください')
          return
        }

        // Group by unique_item_code because API requires unique_item_code + list of keywords 
        // AND we might have selected keywords from different items.
        // Or if the API allows batching across items? The API signature is:
        // { market, unique_item_code, keywords: [] }
        // So we likely need to call it once per unique_item_code.

        const itemsMap = {}
        rows.forEach(row => {
          const uic = row.unique_item_code
          if (!uic) return
          if (!itemsMap[uic]) itemsMap[uic] = []
          if (row.keyword) itemsMap[uic].push(row.keyword)
        })

        const itemCodes = Object.keys(itemsMap)
        if (itemCodes.length === 0) {
           ElMessage.warning('削除対象のキーワードが見つかりません')
           return
        }

        let successCount = 0
        let errorCount = 0
        
        // Execute deletion for each item
        // Ideally we should use Promise.all or handle sequentially.
        const promises = itemCodes.map(async (uic) => {
           const keywords = itemsMap[uic]
           if (keywords.length === 0) return
           
           const payload = {
             market: state.market,
             unique_item_code: uic, // ensure it's decoded if needed, but usually it comes from API response as is? 
                                    // The API docs say "unique_item_code".
             keywords
           }
           try {
             const { data: res } = await delKeywordTrack(payload)
             if (res?.code === RESPONSE_CODE_SUCCESS) {
               successCount += keywords.length
             } else {
               errorCount += keywords.length
             }
           } catch(e) {
             console.error('Failed to delete for item:', uic, e)
             errorCount += keywords.length
           }
        })
        
        await Promise.all(promises)

        if (successCount > 0) {
          ElMessage.success(`${successCount}件のキーワードを削除しました`)
          // Refresh
          onSearchRecommend()
        } 
        if (errorCount > 0) {
          ElMessage.error(`${errorCount}件の削除に失敗しました`)
        }

      } catch (e) {
        console.error('[ERROR] Failed to delete keywords:', e)
        ElMessage.error('削除に失敗しました')
      }
    }
    const params = reactive({
      market: route.query?.Cpage || 'rakuten',
      track_type: route.query?.type || 'price',
      sort_type: 'last_30_sales',
      order_type: 'desc'
    })
    const defaultSort = ref({
      prop: 'last_30_sales',
      order: 'descending'
    })

    if (state.market === 'amazon') {
      router.push({ name: 'mainlayout', query: { Cpage: 'amazon' } })
    }
    const pickupItems = ref([])
    provide('compareItems', pickupItems)
    // const checkInclude = (code) => {
    //   const arr = pickupItems.value || []
    //   return (
    //     arr.filter((item) => item.unique_item_code.includes(code)).length === 0
    //   )
    // }
    // const pushItems = (params) => {
    //   if (pickupItems.value?.length < 20) {
    //     state.compareRef.addItem(params)
    //   }
    // }
    const clearItems = () => {
      pickupItems.value = []
    }
    const compare = () => {
      const uic = pickupItems.value.map((el) => el.unique_item_code)
      router.push({
        name: 'itemCompareItem',
        state: { uniqueItemCodes: uic },
        query: {
          Cpage: route.query?.Cpage || 'rakuten'
        }
      })
    }

    function getNameList() {
      state.tableName = []
      state.tableName = [
        {
          width: 80,
          prop: 'item_image',
          fixed: true,
          render(h, scope) {
            const img = scope.item_image ? scope.item_image : ''
            const url = getSmallImg(state.market, img)
            return h(() => [
              h('img', {
                src: url,
                class: 'search-image b-pointer',
                onClick: () => {
                  state.compareRef.addItem(scope)
                }
              })
            ])
          }
        },
        {
          label: $t('$itemName'),
          minWidth: 210,
          prop: 'item_title',
          render(h, scope) {
            const trimmed =
              scope?.item_title?.length > 70
                ? scope.item_title.substring(0, 70) + '...'
                : scope.item_title

            return h(() => [
              h(
                'a',
                {
                  href: scope.item_url,
                  target: '_blank',
                  class: 'shop-hover-underline',
                  title: scope?.item_title
                },
                [
                  h(Vhtml, {
                    msg: trimmed
                  })
                ]
              )
            ])
          }
        },
        {
          label: $t('$category'),
          minWidth: 130,
          prop: 'index',
          render(h, scope) {
            const html = () => {
              if (scope.category) {
                return Object.keys(scope?.category)?.map((item, index) =>
                  h('span', { key: index }, [
                    index > 0 ? h('span', { class: 'red' }, ' » ') : '',
                    h(
                      'span',
                      {
                        class: 'genre-text shop-hover-underline',
                        onClick: () => {
                          getItemData('category', item)
                        }
                      },
                      scope?.category[item]
                    )
                  ])
                )
              } else {
                return ''
              }
            }
            return h('div', { class: 'table-category genre' }, [h(html)])
          }
        },
        {
          label: $t('$shopName'),
          minWidth: 90,
          prop: 'shop_title',
          render(h, scope) {
            return h(() => [
              h('div', {}, [
                h(
                  'a',
                  {
                    target: '_blank',
                    href: scope.shop_url,
                    class: 'shop-hover-underline'
                  },
                  [
                    h(Vhtml, {
                      msg: scope.shop_title
                    })
                  ]
                )
              ])
            ])
          }
        },
        {
          label: state.market === 'amazon' ? $t('$price3') : $t('$price2'),
          minWidth: 65,
          align: 'right',
          fitColumn: true,
          prop: 'price',
          sortable: 'custom'
        },
        {
          label: $t('$freePostage'),
          minWidth: 24,
          prop: 'free_postage',
          render(h, scope) {
            return h('div', {}, [
              h(
                'span',
                {
                  class:
                    scope.free_postage === true ? 'postage-red' : 'postage-blue'
                },
                scope.free_postage === true
                  ? $t('$isFreePostage')
                  : $t('$notFreePostage')
              )
            ])
          }
        },
        {
          label: $t('$inventory'),
          minWidth: 24,
          prop: 'has_inventory',
          render(h, scope) {
            return h(
              <div>
                {' '}
                <span
                  class={
                    scope.has_inventory === true
                      ? 'postage-green'
                      : 'postage-red'
                  }
                >
                  {scope.has_inventory === true
                    ? $t('$isInventory')
                    : $t('$notInventory')}
                </span>
              </div>
            )
          }
        },
        {
          label: $t('$point'),
          minWidth: 24,
          prop: 'point',
          render(h, scope) {
            return h(
              <div>
                {' '}
                <span>
                  {scope.point !== '' ? scope.point + $t('$pointUnit') : ''}
                </span>
              </div>
            )
          }
        },
        {
          label: $t('$lastSaleAll'),
          prop: 'last_total',
          children: [
            {
              label: $t('$7days'),
              headerRender(h, scope) {
                let str = ''
                if (state.market === 'rakuten') {
                  str = $t('$salesDescription', {
                    market: '楽天',
                    date: '7'
                  })
                } else if (state.market === 'yahoo') {
                  str = $t('$salesDescription', {
                    market: 'Yahoo',
                    date: '7'
                  })
                } else {
                  str = $t('$salesDescription', {
                    market: 'Amazon',
                    date: '7'
                  })
                }
                return (
                  <span>
                    <span style="line-height: 20px">{$t('$7days')}</span>
                    <Tooltip msg={str}></Tooltip>
                  </span>
                )
              },
                children: [
                {
                  label: $t('$sales'),
                  prop: 'last_7_sales',
                  sortable: 'custom',
                  width: 70,
                  align: 'right',
                  fitColumn: true,
                  render: (h, scope) => numFormat(Math.round(scope.last_7_sales / 1000))
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_7_num',
                  sortable: 'custom',
                  width: 70,
                  align: 'right',
                  fitColumn: true
                }
              ]
            },
            {
              label: $t('$14days'),
              headerRender(h, scope) {
                let str = ''
                if (state.market === 'rakuten') {
                  str = $t('$salesDescription', {
                    market: '楽天',
                    date: '14'
                  })
                } else if (state.market === 'yahoo') {
                  str = $t('$salesDescription', {
                    market: 'Yahoo',
                    date: '14'
                  })
                } else {
                  str = $t('$salesDescription', {
                    market: 'Amazon',
                    date: '14'
                  })
                }
                return (
                  <span>
                    <span style="line-height: 20px">{$t('$14days')}</span>
                    <Tooltip msg={str}></Tooltip>
                  </span>
                )
              },
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_14_sales',
                  width: 70,
                  align: 'right',
                  sortable: 'custom',
                  fitColumn: true,
                  render: (h, scope) => numFormat(Math.round(scope.last_14_sales / 1000))
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_14_num',
                  width: 70,
                  align: 'right',
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            },
            {
              label: $t('$30days'),
              headerRender(h, scope) {
                let str = ''
                if (state.market === 'rakuten') {
                  str = $t('$salesDescription', {
                    market: '楽天',
                    date: '30'
                  })
                } else if (state.market === 'yahoo') {
                  str = $t('$salesDescription', {
                    market: 'Yahoo',
                    date: '30'
                  })
                } else {
                  str = $t('$salesDescription', {
                    market: 'Amazon',
                    date: '30'
                  })
                }
                return (
                  <span>
                    <span style="line-height: 20px">{$t('$30days')}</span>
                    <Tooltip msg={str}></Tooltip>
                  </span>
                )
              },
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_30_sales',
                  width: 70,
                  align: 'right',
                  sortable: 'custom',
                  fitColumn: true,
                  render: (h, scope) => numFormat(Math.round(scope.last_30_sales / 1000))
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_30_num',
                  width: 70,
                  align: 'right',
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            }
          ]
        },
        {
          label: $t('$reviewNum2'),
          minWidth: 65,
          fitColumn: true,
          align: 'right',
          prop: 'review_num',
          sortable: 'custom'
        },
        {
          label: $t('$evaluation'),
          minWidth: 36,
          fitColumn: true,
          align: 'right',
          prop: 'review_rate',
          sortable: 'custom'
        },
        {
          label: $t('$addTime'),
          minWidth: 55,
          prop: 'notice_date',
          sortable: 'custom'
        },
        {
          label: $t('$track'),
          width: 80,
          prop: 'index',
          render(h, scope) {
            const priceValue = () => {
              return scope.status?.price_track ? $t('$open') : $t('$close')
            }
            const titleValue = () => {
              return scope.status?.price_title ? $t('$open') : $t('$close')
            }
            return h('div', {}, [
              h(ItemSetTrackItemBtn, {
                market: state.market,
                unique_item_code: scope.unique_item_code,
                track_type: 'title',
                value: titleValue(),
                bool: scope.status?.title_track,
                type: $t('$nameOmit')
              }),
              h(ItemSetTrackItemBtn, {
                market: state.market,
                unique_item_code: scope.unique_item_code,
                track_type: 'price',
                value: priceValue(),
                bool: scope.status?.price_track,
                type: $t('$priceOmit')
              })
            ])
          }
        },
        {
          label: $t('$operate'),
          width: 55,
          render(h, scope) {
            return h(() => [
              h(
                'a',
                {
                  class: 'shop-operate',
                  href: `${process.env.BASEURL}/v/item/detail?Cpage=${
                    state.market
                  }&unique_item_code=${encodeURIComponent(
                    scope.unique_item_code
                  )}`,
                  target: ''
                },
                $t('$shop_operate')
              )
            ])
          }
        }
      ]
    }
    getNameList()
    buildRecommendTable()

    if (state.track_type === 'keyword') {
      onSearchRecommend()
    }

    async function getItemData(type, info) {
      if (type === 'order') {
        params.sort_type = info.prop
        params.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
      } else if (type === 'category') {
        params.cid_path = info
      } else if (type === 'download') {
        let downloadData = []
        if (state.track_type === 'keyword') {
          downloadData = await getDownloadDataKeyword()
        } else {
          downloadData = await getDownloadData()
        }
        if (info === 'csv') {
          downloadCsv(downloadData)
        } else {
          downloadExcel(downloadData)
        }
        return
      }
      queryData(1, true)
    }

    const getDownloadData = async () => {
      params.page_size = totalNum
      const { data } = await getItemList(params)
      params.page_size = 20
      const header = [
        'item_code',
        '商品名',
        'URL',
        'ショップ名',
        'ジャンル',
        '価格',
        '広告出稿',
        '送料',
        '在庫',
        'ポイント',
        '最近7日売上指数（千円）',
        '最近7日販売数量（個数）',
        '最近14日売上指数（千円）',
        '最近14日販売数量（個数）',
        '最近30日売上指数（千円）',
        '最近30日販売数量（個数）',
        'レビュー数',
        '商品評価',
        '画像URL'
      ]

      const contentData = data.data.list.map((element) => {
        let categoryString = ''
        if (element.category) {
          let categoryIndex = 0
          Object.values(element.category).forEach(function (value) {
            categoryString += value
            categoryIndex += 1
            if (categoryIndex === Object.values(element.category).length - 1) {
              categoryString += ' » '
            }
          })
        }

        const result = [
          (element.item_code || '').split('@').pop(),
          element.item_title,
          element.item_url,
          element.shop_title,
          categoryString,
          element.price,
          element.has_ads ? '有' : '無',
          element.free_postage ? '込' : '別',
          element.has_inventory ? '有' : '無',
          `${element.point}倍`,
          Math.round(element.last_7_sales / 1000),
          element.last_7_num,
          Math.round(element.last_14_sales / 1000),
          element.last_14_num,
          Math.round(element.last_30_sales / 1000),
          element.last_30_num,
          element.review_num,
          element.review_rate,
          element.item_image
        ]

        return result
      })
      return [header, ...contentData]
    }

    const getDownloadDataKeyword = async () => {
      const p = {
        market: state.market,
        page: 1,
        page_size: state.totalNum, // Get all available data
        sort_type: params.sort_type, // Use current sort if applicable, or default
        order_type: params.order_type
      }
      // If we have search criteria in the UI (like min/max words, keyword), we should include them?
      // For now, mirroring the logic in onSearchRecommend but fetching all.
      // But verify if onSearchRecommend sets specific params.
      p.sort_type = 'last_30_sales' // default for keyword tab as per onSearchRecommend

      const { data } = await getKeywordTrackList(p)
      const list = data?.data?.list || []

      const header = [
        'キーワード',
        'item_code',
        'URL',
        '画像URL',
        '商品名',
        '最近7日売上指数（千円）',
        '最近7日販売数量（個数）',
        '最近14日売上指数（千円）',
        '最近14日販売数量（個数）',
        '最近30日売上指数（千円）',
        '最近30日販売数量（個数）'
      ]

      const contentData = list.map((element) => {
        const pick = (...keys) => {
          for (const k of keys) {
            const v = element?.[k]
            if (v !== undefined && v !== null) return v
          }
          return 0
        }

        const result = [
          element.keyword || '',
          (element.unique_item_code || element.item_code || '').split('@').pop(),
          element.item_url || '',
          getSmallImg(state.market, element.item_image || ''),
          element.item_title || '',
          Math.round(pick('last_7_sales', 'last7_sales') / 1000),
          pick('last_7_num', 'last7_num'),
          Math.round(pick('last_14_sales', 'last14_sales') / 1000),
          pick('last_14_num', 'last14_num'),
          Math.round(pick('last_30_sales', 'last30_sales') / 1000),
          pick('last_30_num', 'last30_num')
        ]
        return result
      })

      return [header, ...contentData]
    }

    const safeGetItemList = (p) => {
      // If we are on the keyword tab, do not call getItemList
      if (state.track_type === 'keyword') {
        return Promise.resolve({
          data: {
            code: 20000,
            data: { list: [], total_num: 0, cur_page: 1 }
          }
        })
      }
      return getItemList(p)
    }

    const {
      loading,
      curPage,
      pageSize,
      result: tableData,
      totalNum,
      resData,
      queryData
    } = useMixPagination({
      step: 2,
      apiFunc: safeGetItemList,
      params,
      resultFunc: formatter
    })

    function formatter(data) {
      data.forEach((item, index) => {
        item.item_image = getSmallImg(state.market, item.item_image)
        item.price = numFormat(item.price)
        item.last_30_sales = item.last_30_sales
          ? numFormat((item.last_30_sales * 1) / 1000)
          : item.last_30_sales
        item.last_30_num = numFormat(item.last_30_num)
        item.last_14_sales = item.last_14_sales
          ? numFormat((item.last_14_sales * 1) / 1000)
          : item.last_14_sales
        item.last_14_num = numFormat(item.last_14_num)
        item.last_7_sales = item.last_7_sales
          ? numFormat((item.last_7_sales * 1) / 1000)
          : item.last_7_sales
        item.last_7_num = numFormat(item.last_7_num)
        item.review_num = numFormat(item.review_num)
        item.review_rate = item.review_rate
          ? numFormat(item.review_rate, 2)
          : item.review_rate
        item.notice_date = item.notice_date
          ? dayjs(item.notice_date).format('YYYY-MM-DD')
          : ''
      })
      return data
    }
    state.url1 = `${process.env.BASEURL}/v/item/itemListTrack?Cpage=${state.market}&catalogId=0&type=price`
    state.url2 = `${process.env.BASEURL}/v/item/itemListTrack?Cpage=${state.market}&catalogId=0&type=title`
    const linkTo = (query, $event, url) => {
      if ($event.ctrlKey || $event.metaKey) {
        window.open(url)
      } else {
        router.push({ name: 'itemListTracks', state: query, query })
      }
    }

    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }

    watch(
      () => pickupItems.value.length,
      (newVal) => {
        localStorage.setItem(
          state.market + 'CompareItems',
          JSON.stringify(pickupItems.value)
        )
      }
    )

    const langStore = useStore()

    watch(
      () => langStore.state.lang.language,
      (newVal) => {
        getNameList()
      }
    )

    onMounted(() => {
      const status = JSON.parse(
        localStorage.getItem(state.market + 'CompareItems') || '[]'
      )
      if (status.length) {
        pickupItems.value = status
      }
    })

    function windowReload($event) {
      if (state.track_type === 'keyword') {
        onSearchRecommend()
      } else {
        getItemData(1, true)
      }
    }
    return {
      ...toRefs(state),
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      defaultSort,
      compare,
      clearItems,
      getItemData,
      getNameList,
      linkTo,
      getAllAuth,
      resize,
      windowReload,
      // Keyword Recommend
      onSearchRecommend,
      goToPath,
      breadCrumb,
      onDeleteSelected,
      recommendTableRef
    }
  }
}
</script>

<style scoped lang="scss">
.title-header-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  width: 100%;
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
:deep(.title) {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
}

.compare-item {
  height: auto;
}

.main-box {
  background: #fff;
  border: 1px solid transparent;
  margin-bottom: 40px;
  padding: 20px;
}

.blue {
  color: #337ab7;
  text-decoration: none;
}

.blue:hover {
  text-decoration: underline;
}

.pagination-content {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: flex-end;
  margin-top: 5px;
}

:deep(.search-image) {
  height: auto;
  max-height: 60px !important;
  max-width: 60px;
  vertical-align: middle;
  width: auto;
}

:deep(.el-pagination) {
  margin-top: 0;
  padding-bottom: 8px;
  padding-top: 8px;
}

:deep(.el-table th.el-table__cell) {
  padding: 4px 0;
}

:deep(.el-table .cell a) {
  color: #3a6fab;
}

:deep(.el-table .cell .genre-text) {
  color: #3a6fab;
}

:deep(.el-table .cell .genre) {
  line-height: 1.4286;
}

:deep(.el-table th .cell) {
  line-height: 110% !important;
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

:deep(.el-table .cell) {
  line-height: 1.4286;
}

:deep(.postage-blue) {
  display: inline-block;
  padding: 0 2px;
}

:deep(.postage-green) {
  display: inline-block;
  padding: 0 2px;
}

:deep(.postage-red) {
  display: inline-block;
  padding: 0 2px;
}

:deep(.num-input--compact) {
  width: 80px;
}

.shop-breadCrumb {
  margin: 0;
  margin-bottom: 20px;
  padding: 8px 0;

  .split {
    color: #ccc;
    margin: 0 5px;
  }
}

.shop-hover-underline {
  color: #337ab7;
}

.shop-hover-underline:hover {
  cursor: pointer;
  text-decoration: underline;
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

:deep(.search-rank-btn) {
  display: inline-block;
  background-color: #ffa042 !important;
  color: #fff !important;
  text-align: center;
  border-radius: 5px;
  padding: 4px 8px;
  font-size: 12px;
  font-weight: bold;
  text-decoration: none !important;
  cursor: pointer;
  box-shadow: none;
  text-shadow: none;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: #e8922e !important;
    color: #fff !important;
  }
}
</style>
