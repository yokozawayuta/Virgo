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
          :tableData="tableData"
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
import { defineComponent, reactive, toRefs, watch, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import dayjs from 'dayjs'
import diffMatchPatch from 'diff_match_patch'

import { $t } from 'src/boot/i18n'
import { numFormat } from 'src/util/numFormat'
import store from 'src/store/index.js'
import { arrayToString, getAddDate, getSmallImg } from 'src/util'

import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'

export default defineComponent({
  name: 'Rename',
  components: {
    ChartFrame,
    NTable
  },
  props: {
    data: {}
  },
  emits: ['download', 'change-bread-crumb'],
  setup(prop, { emit }) {
    const router = useRouter()
    const route = useRoute()

    const tableData = ref()

    const defaultTrackType = 'price'
    const dateFormat = 'YYYY-MM-DD'
    const now = new Date()
    const catalogId = Number(arrayToString(route.query.catalogId) || '0')
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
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
        prop: 'item_image',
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
      newItemName: {
        label: $t('$newItemName'),
        prop: 'item_title',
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
      categoryName: {
        label: $t('$category'),
        prop: 'category',
        width: 'auto',
        render: (h, scope) => categoryList(scope.category)
      },
      oldItemName: {
        label: $t('$oldItemName'),
        prop: 'pre_title',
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
      price: {
        label: $t('$shop_now_item_price'),
        prop: 'price',
        width: 'auto',
        minWidth: 35,
        render: (h, scope) => numFormat(scope.price)
      },
      adjustDate: {
        label: $t('$AdjustDate'),
        prop: 'update_date',
        width: 'auto',
        render: (h, scope) => dayjs(scope.update_date).format('YYYY-MM-DD')
      }
    }

    const tableNameTitle = [
      tableRow.itemImage,
      tableRow.newItemName,
      tableRow.categoryName,
      tableRow.oldItemName,
      tableRow.price,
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

    watch(
      () => prop.data,
      (newVal) => {
        if (newVal !== null) {
          tableData.value = prop.data.list
        }
      }
    )

    return {
      tableData,
      linkTo,
      headerMethod,
      arraySpanMethod,
      getAllAuthPro,
      emitDownload,
      ...toRefs(state)
    }
  }
})
</script>
