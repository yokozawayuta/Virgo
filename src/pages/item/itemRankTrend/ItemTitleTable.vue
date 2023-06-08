<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-list"></q-icon>
          {{ $t('$detail') }}
        </div>
      </template>
      <template #btns>
        <div class="q-mr-xs" v-if="getAllAuthPro('CsvDownload')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-md" v-if="getAllAuthPro('CsvDownload')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('csv')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            CSV DL
          </NButton>
        </div>
      </template>
      <template #content>
        <NTable
          border
          stripe
          scrollbar-always-on
          :tableName="tableName"
          :tableData="testData"
          :defaultSort="defaultSort"
        >
          <template #empty>
            <div style="color: #000">
              {{ $t('$scale_table9') }}
            </div>
          </template>
        </NTable>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
// refer to shop > shopCompare > shopTrend > MonthTable.vue
import { defineComponent, reactive, toRefs, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import dayjs from 'dayjs'
import diffMatchPatch from 'diff_match_patch'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import {
  arrayToString,
  // NDownLoad,
  filterParams,
  getAddDate,
  getSmallImg,
  numFormat,
  toCamelize,
  useMixPagination
} from 'src/util'
import {
  // ITEM_URL,
  getTrackData
} from 'src/api/item'

import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import NButton from 'src/components/NButton'

export default defineComponent({
  name: 'TitleTable',
  components: {
    ChartFrame,
    NTable,
    NButton
  },
  props: {
    data: {}
  },
  emits: ['download', 'change-bread-crumb'],
  setup(prop, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const market = arrayToString(route.query.Cpage) || 'rakuten'
    const defaultTrackType = 'price'
    const dateFormat = 'YYYY-MM-DD'
    const now = new Date()
    const catalogId = Number(arrayToString(route.query.catalogId) || '0')

    const testData = ref([
      {
        img_url: '',
        new_item_title: '新',
        category: 'A>B>C',
        old_item_title: '旧',
        price: 1234,
        update_date: '2023-01-06'
      },
      {
        img_url: '',
        new_item_title: '新',
        category: 'A>B>C',
        old_item_title: '旧',
        price: 1234,
        update_date: '2023-01-05'
      },
      {
        img_url: '',
        new_item_title: '新',
        category: 'A>B>C',
        old_item_title: '旧',
        price: 1234,
        update_date: '2023-01-04'
      },
      {
        img_url: '',
        new_item_title: '新',
        category: 'A>B>C',
        old_item_title: '旧',
        price: 1234,
        update_date: '2023-01-03'
      },
      {
        img_url: '',
        new_item_title: '新',
        category: 'A>B>C',
        old_item_title: '旧',
        price: 1234,
        update_date: '2023-01-02'
      },
      {
        img_url: '',
        new_item_title: '新',
        category: 'A>B>C',
        old_item_title: '旧',
        price: 1234,
        update_date: '2023-01-01'
      }
    ])
    const tableData = ref()
    const generateData = () => {
      console.log(prop.data)
      return []
    }

    const defaultSort = ref({
      prop: 'update_date',
      order: 'descending'
    })
    const state = reactive({
      market,
      catalogId,
      typeList: [
        { label: $t('$trackTypePrice'), value: 'price' },
        { label: $t('$trackTypeTitle'), value: 'title' }
      ],
      track_type: arrayToString(route.query.track_type) || defaultTrackType,
      dateStart:
        arrayToString(route.query.dateStart) ||
        dayjs(getAddDate(now, 'month', -1).setDate(1)).format(dateFormat),
      dateEnd:
        arrayToString(route.query.date_end) ||
        dayjs(getAddDate(now, 'day', -2)).format(dateFormat),
      tableName: [],
      pageSize: 10,
      curPage: 1
      // tableName: [
      //   {
      //     width: 80,
      //     label: $t('$itemImg'),
      //     prop: 'img_url',
      //     fixed: false,
      //     render(h, scope) {
      //       return scope.img_url
      //     }
      //   },
      //   {
      //     label: $t('$newItemName'),
      //     prop: 'new_item_title',
      //     fixed: false,
      //     render(h, scope) {
      //       return scope.new_item_title
      //     }
      //   },
      //   {
      //     width: 200,
      //     label: $t('$stat_category'),
      //     prop: 'category',
      //     fixed: false,
      //     render(h, scope) {
      //       return scope.category
      //     }
      //   },
      //   {
      //     label: $t('$oldItemName'),
      //     prop: 'old_item_title',
      //     fixed: false,
      //     render(h, scope) {
      //       return scope.old_item_title
      //     }
      //   },

      //   {
      //     width: 80,
      //     label: $t('$shop_now_item_price'),
      //     prop: 'price',
      //     fixed: false,
      //     render(h, scope) {
      //       return scope.price
      //     }
      //   },
      //   {
      //     width: 80,
      //     label: $t('$AdjustDate'),
      //     prop: 'update_date',
      //     fixed: false,
      //     render(h, scope) {
      //       return scope.update_date
      //     }
      //   }
      // ]
    })
    const tableRow = {
      shopName: {
        label: $t('$shopName'),
        width: 'auto',
        maxWidth: 200,
        render: (_h, scope) =>
          externalTableLink(scope.shop_url, scope.shop_title)
      },
      itemImage: {
        label: $t('$itemName'),
        width: 70,
        render(h, scope) {
          const image = scope.item_image
          return (
            <img
              src={image && getSmallImg(state.market, image)}
              style="width: 60px"
            />
          )
        }
      },
      itemName: {
        label: $t('$itemName'),
        width: 'auto',
        minWidth: 300,
        render: (_h, scope) =>
          externalTableLink(scope.item_url, scope.item_title)
      },
      newItemName: {
        label: $t('$newItemName'),
        width: 'auto',
        minWidth: 300,
        render: (_h, scope) => {
          if (scope?.pre_title == null && scope?.item_title == null) return ''
          const dmp = new diffMatchPatch.diff_match_patch() // eslint-disable-line new-cap
          const preTitle = scope.pre_title ?? scope.item_title
          const itemTitle = scope.item_title ?? scope.pre_title
          try {
            const diffs = dmp.diff_main(preTitle, itemTitle, 0)
            const html = diffs.map(([diff, text]) => {
              if (diff === 0) return <>{text}</>
              if (diff === 1) return <span class="diff-add">{text}</span>
              return ''
            })
            return externalTableLink(scope.item_url, <>{html}</>)
          } catch (ex) {
            console.warn(ex)
          }
        }
      },
      oldItemName: {
        label: $t('$oldItemName'),
        width: 'auto',
        minWidth: 300,
        render: (_h, scope) => {
          if (scope?.pre_title == null && scope?.item_title == null) return ''
          const dmp = new diffMatchPatch.diff_match_patch() // eslint-disable-line new-cap
          const preTitle = scope.pre_title ?? scope.item_title
          const itemTitle = scope.item_title ?? scope.pre_title
          try {
            const diffs = dmp.diff_main(itemTitle, preTitle, 0)
            const html = diffs.map(([diff, text]) => {
              if (diff === 0) return <>{text}</>
              if (diff === 1) return <span class="diff-del">{text}</span>
              return ''
            })
            return <>{html}</>
          } catch (ex) {
            console.warn(ex)
          }
        }
      },
      confirmItem: {
        label: $t('$confirmItem'),
        width: 'auto',
        minWidth: 35,
        render(_h, scope) {
          const href = generateURL({
            path: '/item/track',
            query: { ...route.query, itemCode: scope.item_code }
          })
          return (
            <div class="table-title">
              <router-link to={href}>{$t('$confirmItem')}</router-link>
            </div>
          )
        }
      },
      categoryName: {
        label: $t('$category'),
        width: 'auto',
        render: (h, scope) => categoryList(scope.category)
      },
      oldPrice: {
        label: $t('$oldPrice'),
        width: 'auto',
        minWidth: 35,
        render: (h, scope) => numFormat(scope.pre_price)
      },
      newPrice: {
        label: $t('$newPrice'),
        width: 'auto',
        minWidth: 35,
        render(h, scope) {
          const isUpper = scope.after_price > scope.pre_price
          const iconClass = isUpper
            ? 'fa fa-2x fa-arrow-up'
            : 'fa fa-2x fa-arrow-down'
          return (
            <>
              {numFormat(scope.after_price)}
              <span className={isUpper ? 'item-arrow-up' : 'item-arrow-down'}>
                {' '}
                <i className={iconClass} />
              </span>
            </>
          )
        }
      },
      adjustDate: {
        label: $t('$AdjustDate'),
        width: 'auto',
        render: (h, scope) => dayjs(scope.update_date).format('YYYY-MM-DD')
      }
    }
    // title:[ ショップ名, 新商品名, 単品確認, ジャンル, 旧商品名, 調整日時 ]
    const tableNameTitle = [
      tableRow.shopName,
      { ...tableRow.itemImage, label: tableRow.newItemName.label },
      tableRow.newItemName,
      tableRow.confirmItem,
      tableRow.categoryName,
      tableRow.oldItemName,
      tableRow.adjustDate
    ]

    state.tableName = tableNameTitle

    const getParams = () => {
      return filterParams({
        Cpage: toCamelize(market).replace(/^Rakuten$/, ''),
        date_start: state.dateStart,
        date_end: state.dateEnd,
        track_type: state.track_type,
        market,
        catalog_id: catalogId,
        itemCode: state.uniqueItemCode
      })
    }
    function externalTableLink(url, name) {
      return (
        <a target="_blank" href={url} rel="noopener">
          {name}
        </a>
      )
    }
    function generateURL(params) {
      // build時にquasarのpublicPathにより `/v` が追加されるからreplaceで切り落とす
      return router.resolve({ ...route, ...params }).href.replace(/^\/v/, '')
    }

    function categoryList(category) {
      return Object.keys(category || {})?.map((cid, i) => {
        // TODO: categoryIdに一定の規則性があるならutilとかにロジック書くべきでは？
        const categoryId = cid.replaceAll('@', '').split('#').slice(-1)[0]
        const categoryName = category[cid]
        const href = generateURL({
          path: '/item/track',
          query: {
            ...route.query,
            Cpage: state.market,
            cid: categoryId,
            clv: i + 1,
            page: 1,
            catalogId
          }
        })

        return (
          <>
            {i !== 0 && <span class="category-split"> » </span>}
            <router-link to={href}>{categoryName}</router-link>
          </>
        )
      })
    }
    const { loading, curPage, pageSize, result, totalNum, queryData } =
      useMixPagination({
        step: state.pageSize,
        apiFunc: getTrackData,
        params: getParams()
      })

    const emitDownload = (type) => {
      emit('download', type)
    }
    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }
    watch(
      () => prop.data,
      (newVal) => {
        if (newVal !== null) {
          init()
        }
      }
    )
    const init = () => {
      tableData.value = generateData()
    }
    return {
      loading,
      curPage,
      pageSize,
      result,
      totalNum,
      queryData,
      getAllAuthPro,
      testData,
      defaultSort,
      emitDownload,
      ...toRefs(state)
    }
  }
})
</script>
