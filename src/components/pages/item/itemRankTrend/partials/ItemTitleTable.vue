<template>
  <div>
    <ChartFrame @download="getData('download', $event)" :collapse="true">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ $t('$addChangeName') }}
        </div>
      </template>
      <template #btns>
        <div class="q-mr-md">
          <a
            class="text-white text-bold text-subtitle1 pointer"
            @click="
              linkTo(
                'itemTrackFromItemList',
                {
                  Cpage: market,
                  unique_item_codes: [uniqueItemCode],
                  type: 'price',
                  catalogId: catalogId
                },
                {
                  Cpage: market,
                  unique_item_codes: [uniqueItemCode],
                  type: 'price',
                  catalogId: catalogId
                }
              )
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
import store from 'src/store/index.js'
import { arrayToString, getAddDate, getSmallImg, numFormat } from 'src/util'

import { ChartFrame, NTable } from 'src/components/'
import Tooltip from 'src/components/Tooltip'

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
    const dmp = new diffMatchPatch.diff_match_patch() // eslint-disable-line new-cap

    const tableData = ref()

    const defaultTrackType = 'price'
    const dateFormat = 'YYYY-MM-DD'
    const now = new Date()
    const catalogId = Number(arrayToString(route.query.catalogId) || '0')

    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      uniqueItemCode: route.query?.unique_item_code,
      catalogId,
      typeList: [
        { label: $t('$trackTypePrice'), value: 'price' },
        { label: $t('$trackTypeTitle'), value: 'title' }
      ],
      track_type: arrayToString(route.query.track_type) || defaultTrackType,
      dateStart:
        arrayToString(route.query.date_start) ||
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
        render: (h, scope) => {
          if (scope?.pre_title == null && scope?.item_title == null) return ''
          const preTitle = scope.pre_title ?? scope.item_title
          const afterTitle = scope.after_title ?? scope.item_title
          try {
            const diffs = dmp.diff_main(preTitle, afterTitle, 0)
            const html = diffs.map(([diff, text]) => {
              if (diff === 0) return <>{unescapeHtml(text)}</>
              if (diff === 1)
                return <span class="diff-add">{unescapeHtml(text)}</span>
              return ''
            })
            return h(() => [h(externalTableLink(scope.item_url, <>{html}</>))])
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
          const preTitle = scope.pre_title ?? scope.item_title
          const afterTitle = scope.after_title ?? scope.item_title
          try {
            const diffs = dmp.diff_main(afterTitle, preTitle, 0)
            const html = diffs.map(([diff, text]) => {
              if (diff === 0) return <>{unescapeHtml(text)}</>
              if (diff === 1)
                return <span class="diff-del">{unescapeHtml(text)}</span>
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
        align: 'right',
        fitColumn: true,
        minWidth: 100,
        render: (h, scope) => numFormat(scope.price)
      },
      adjustDate: {
        label: $t('$AdjustDate'),
        headerRender(h, scope) {
          return (
            <div>
              <span>{$t('$AdjustDate')}</span>
              <Tooltip msg="価格が変更された日"></Tooltip>
            </div>
          )
        },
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

    function categoryList(category) {
      return Object.keys(category || {})?.map((cid, i) => {
        const categoryName = category[cid]
        return (
          <>
            {i !== 0 && <span class="category-split"> » </span>}
            <span>{categoryName}</span>
          </>
        )
      })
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
    const linkTo = (name, state, param) => {
      if (route.path.indexOf('/shop') > -1) {
        router.push({
          name: 'shopItemDetailTrack',
          query: {
            Cpage: route.query.Cpage,
            unique_item_codes: route.query?.unique_item_code,
            platform_shop_code: route.query?.platform_shop_code,
            item_code: route.query?.item_code,
            type_local: route.query?.type_local
          }
        })
      } else {
        router.push({ name, state, query: { ...param } })
      }
    }

    watch(
      () => prop.data,
      (newVal) => {
        if (newVal !== null) {
          tableData.value = prop.data.list
        }
      }
    )

    const unescapeHtml = (str) => {
      if (typeof str !== 'string') return str

      const patterns = {
        '&lt;': '<',
        '&gt;': '>',
        '&amp;': '&',
        '&quot;': '"',
        '&#x27;': "'",
        '&#x60;': '`',
        '&times;': '×',
        '&plusmn;': '±',
        '&copy;': '©',
        '&reg;': '®',
        '&yen;': '¥',
        '&deg;': '°',
        '&larr;': '←',
        '&uarr;': '↑',
        '&rarr;': '→',
        '&darr;': '↓',
        '&hellip;': '…'
      }
      return str.replace(
        /&(lt|gt|amp|quot|#x27|#x60|times|plusmn|copy|reg|yen|deg|larr|uarr|rarr|darr|hellip);/g,
        function (match) {
          return patterns[match]
        }
      )
    }

    return {
      unescapeHtml,
      tableData,
      linkTo,
      arraySpanMethod,
      getAllAuthPro,
      emitDownload,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
:deep(.diff-add) {
  color: #f00;
}

:deep(.diff-del) {
  color: #080;
  text-decoration: line-through;
}

.pointer {
  cursor: pointer;
}
</style>
