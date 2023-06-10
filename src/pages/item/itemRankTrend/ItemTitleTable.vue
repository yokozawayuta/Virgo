<template>
  <div>
    <ChartFrame @download="getData('download', $event)">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-list"></q-icon>
          {{ $t('$detail') }}
        </div>
      </template>
      <template #btns>
        <div class="q-mr-md">
          <a
            class="text-white text-bold text-subtitle1"
            @click="
              linkTo('itemTrackFromItemList', {
                unique_item_code: encodeURIComponent(uniqueItemCode),
                type: 'price'
              })
            "
          >
            {{ $t('$linkToPriceTrackHistory') }}
          </a>
        </div>
      </template>
      <template #content>
        <NTable
          border
          stripe
          :tableName="tableName"
          :tableData="result"
          :headerMethod="headerMethod"
          :arraySpanMethod="arraySpanMethod"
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
import { defineComponent, reactive, toRefs } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import dayjs from 'dayjs'
import diffMatchPatch from 'diff_match_patch'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import {
  arrayToString,
  filterParams,
  getAddDate,
  getSmallImg,
  numFormat,
  useMixPagination
} from 'src/util'
import { getTrackData } from 'src/api/item'

import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
// import NButton from 'src/components/NButton'

export default defineComponent({
  name: 'TitleTable',
  components: {
    ChartFrame,
    NTable
    // NButton
  },
  props: {
    unique_item_code: {
      default: '1#:@applied2#:@4549995249996'
    }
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
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      uniqueItemCode: prop.unique_item_code,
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
      pageSize: 100,
      curPage: 1
    })
    const tableRow = {
      itemImage: {
        label: $t('$itemImg'),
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
        label: $t('$itemImg'),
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

    const tableNameTitle = [
      tableRow.itemImage,
      tableRow.newItemName,
      tableRow.categoryName,
      tableRow.oldItemName,
      tableRow.adjustDate
    ]

    state.tableName = tableNameTitle

    function externalTableLink(url, name) {
      return (
        <a target="_blank" href={url} rel="noopener">
          {name}
        </a>
      )
    }
    function generateURL(params) {
      return router.resolve({ ...route, ...params }).href.replace(/^\/v/, '')
    }

    function categoryList(category) {
      return Object.keys(category || {})?.map((cid, i) => {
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
    // FIXME: params get from Props
    const getParams = () => {
      return filterParams({
        market,
        date_start: '2023-05-01',
        date_end: '2023-06-07',
        catalog_id: 72537, // IF shop analysis, can not get catalog id
        track_type: 'title',
        unique_item_codes: [state.uniqueItemCode]
        // platform_shop_code:, // If Item Analysis can not get shop_code
      })
    }

    // FIXME: In case of Shop Analysis.. Which one?
    // marketing/get-track-data
    // https://km.nint.jp/web/#/5/630089
    // marketing/get-analysis-item-detail
    // https://km.nint.jp/web/#/5/690043
    const { loading, curPage, pageSize, result, totalNum, queryData } =
      useMixPagination({
        step: state.pageSize,
        apiFunc: getTrackData,
        params: getParams()
      })
    // FIXME: There is no pagination

    const headerMethod = ({ row, column, rowIndex, columnIndex }) => {
      if (rowIndex === 0) {
        if (columnIndex === 1) {
          row[1].colSpan = 2
        }
        if (columnIndex === 2) {
          return { display: 'none' }
        }
      }
    }
    const arraySpanMethod = ({ row, column, rowIndex, columnIndex }) => {
      return [1, 1]
    }
    const emitDownload = (type) => {
      emit('download', type)
    }
    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }
    const linkTo = (name, param) => {
      const mall = state.market !== 'rakuten' ? { Cpage: state.market } : {}
      router.push({ name, state: param, query: { ...mall, ...param } })
    }

    return {
      linkTo,
      headerMethod,
      arraySpanMethod,
      loading,
      curPage,
      pageSize,
      result,
      totalNum,
      queryData,
      getAllAuthPro,
      emitDownload,
      ...toRefs(state)
    }
  }
})
</script>
