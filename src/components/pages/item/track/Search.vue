<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form class="item-form" label-position="left" label-width="70px">
      <el-form-item :label="$t('$trackType')">
        <NSelect v-model="state.track_type" :dataList="state.typeList" class="select-Width1"></NSelect>
      </el-form-item>
      <el-form-item :label="$t('$logDate')">
        <NDatePicker v-model="state.dateStart" :clearable="false"></NDatePicker>
        <span class="b-margin10">〜</span>
        <NDatePicker v-model="state.dateEnd" :clearable="false"></NDatePicker>
      </el-form-item>
      <span @click="getData('search', '')" class="item-search">
        {{ $t('$search') }}
      </span>
    </el-form>
  </ConditionFrame>
  <ResultFrame>
    <ChartFrame :chartId="chartId" class="n-margin-bottom20" @download="getData('download', $event)" :collapse="true">
      <template #title>
        <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
        {{ tableTitle }}
      </template>
      <template #content>
        <div class="item-table-content" v-loading="loading">
          <NTable border :tableName="state.tableName" :tableData="result" :headerMethod="headerMethod" :arraySpanMethod="arraySpanMethod"></NTable>
        </div>
        <div class="item-pagination-content">
          <el-pagination
            background
            :page-sizes="[10, 20, 50, 100]"
            layout="prev, pager, next"
            :total="totalNum"
            v-model:current-page="curPage"
            :pageSize="pageSize"
            class="b-justify-end q-mt-md"
            @size-change="handleSizeChange"
          />
        </div>
        <div class="margin-collapse"></div>
      </template>
    </ChartFrame>
  </ResultFrame>
</template>

<script setup>
import { reactive, defineEmits } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import dayjs from 'dayjs'
import diffMatchPatch from 'diff_match_patch'
import { $t } from 'src/boot/i18n'
import ChartFrame from 'src/components/ChartFrame.vue'
import ResultFrame from 'src/components/ResultFrame.vue'
import NTable from 'src/components/NTable.vue'
import ConditionFrame from 'src/components/ConditionFrame.vue'

import NDatePicker from 'src/components/form/NDatePicker.vue'
import NSelect from 'src/components/form/NSelect.vue'
import {
  arrayToString,
  generateURL,
  getAddDate,
  getSmallImg,
  NDownLoad,
  numFormat,
  toCamelize,
  usePagination
  // useMixPagination
} from 'src/util'
import { ITEM_URL, getTrackData, getItemInfo } from 'src/api/item'

const router = useRouter()
const route = useRoute()
const emit = defineEmits(['change-bread-crumb'])

const dateFormat = 'YYYY-MM-DD'
const defaultTrackType = 'price'

const now = new Date()

const tableTitle = ''
const chartId = ''

const market = arrayToString(route.query.Cpage) || 'rakuten'
const catalogId = Number(arrayToString(route.query.catalogId) || '0')
const dmp = new diffMatchPatch.diff_match_patch()// eslint-disable-line new-cap
const state = reactive({
  market,
  catalogId,
  typeList: [
    { label: $t('$trackTypePrice'), value: 'price' },
    { label: $t('$trackTypeTitle'), value: 'title' }
  ],
  track_type: arrayToString(route.query.track_type) || defaultTrackType,
  dateStart: arrayToString(route.query.dateStart) || dayjs(getAddDate(now, 'month', -1).setDate(1)).format(dateFormat),
  dateEnd: arrayToString(route.query.date_end) || dayjs(getAddDate(now, 'day', -2)).format(dateFormat),
  unique_item_code: arrayToString(route.query.unique_item_code),
  cid_path: arrayToString(route.query.cid_path),
  itemName: '',
  selectedTrackType: '',
  tableName: [],
  pageSize: 20
})
state.selectedTrackType = selectedTrackType()

breadCrumb().then(data => {
  emit('change-bread-crumb', data)
})
// TODO: rakuten/yahoo以外はどうするの？
if (!['rakuten', 'yahoo'].includes(market)) {
  // redirect to
}

const { loading, curPage, pageSize, result, totalNum, fetchData } = usePagination({
  apiFunc: getTrackData,
  params: getParams(),
  cancelMountedQuery: true
})

const tableRow = {
  shopName: {
    label: $t('$shopName'),
    width: 'auto',
    maxWidth: 200,
    render: (_h, scope) => externalTableLink(scope.shop_url, scope.shop_title)
  },
  itemImage: {
    label: $t('$itemName'),
    width: 70,
    render(h, scope) {
      const image = scope.item_image
      return <img src={image && getSmallImg(state.market, image)} style="width: 60px" />
    }
  },
  itemName: {
    label: $t('$itemName'),
    width: 'auto',
    minWidth: 300,
    render: (_h, scope) => externalTableLink(scope.item_url, scope.item_title)
  },
  newItemName: {
    label: $t('$newItemName'),
    width: 'auto',
    minWidth: 300,
    render: (_h, scope) => {
      if (scope?.pre_title == null && scope?.item_title == null) return ''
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
      const uic = scope.unique_item_code
      const href = generateURL({ path: '/item/track', query: { ...route.query, unique_item_code: uic } })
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
      const iconClass = isUpper ? 'fa fa-2x fa-arrow-up' : 'fa fa-2x fa-arrow-down'
      return (
        <>
          {numFormat(scope.after_price)}
          <span className={isUpper ? 'item-arrow-up' : 'item-arrow-down'}> <i className={iconClass} /></span>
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

// price:[ ショップ名, 商品名, 単品確認, ジャンル, 旧価格, 新価格, 調整日時 ]
const tableNamePrice = [
  tableRow.shopName,
  tableRow.itemImage,
  tableRow.itemName,
  tableRow.confirmItem,
  tableRow.categoryName,
  tableRow.oldPrice,
  tableRow.newPrice,
  tableRow.adjustDate
]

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

state.tableName = arrayToString(route.query?.track_type || '') === 'title' ? tableNameTitle : tableNamePrice

function nullOrArray(value) {
  if (value instanceof Array && value.length) return value
  if (value == null || !value.length) return undefined
  return [value]
}
function getParams() {
  return {
    Cpage: toCamelize(market).replace(/^Rakuten$/, ''),
    date_start: state.dateStart,
    date_end: state.dateEnd,
    track_type: state.track_type,
    market,
    catalog_id: catalogId,
    unique_item_codes: nullOrArray(state.unique_item_code),
    cid_path: state.cid_path
  }
}

async function breadCrumb() {
  const ret = []

  if (state.unique_item_code) {
    const { data: response } = await getItemInfo({ market, unique_item_codes: nullOrArray(state.unique_item_code) })
    ret.push({
      linkName: $t('$trackItem'),
      routerParam: { query: { catalogId } }
    })
    ret.push({ linkName: response.data.list[0].item_title })
  } else {
    ret.push({ linkName: $t('$trackItem') })
  }
  ret.push({ linkName: state.selectedTrackType })
  return ret
}

/**
 * if activate pageSizeChanger,
 * el-pagination layout="prev, pager, next, sizes"
 */
function handleSizeChange(pageSize) {
  fetchData(1, pageSize)
}

function headerMethod({ row, column, rowIndex, columnIndex }) {
  if (rowIndex === 0) {
    if (columnIndex === 1) {
      row[1].colSpan = 2
    }
    if (columnIndex === 2) {
      return { display: 'none' }
    }
  }
}

function arraySpanMethod({ row, column, rowIndex, columnIndex }) {
  return [1, 1]
}

function externalTableLink(url, name) {
  return <a target="_blank" href={url} rel="noopener">{name}</a>
}

function categoryList(category) {
  return Object.keys(category || {})?.map((cid, i) => {
    // TODO: categoryIdに一定の規則性があるならutilとかにロジック書くべきでは？
    // const categoryId = cid.replaceAll('@', '').split('#').slice(-1)[0]
    const categoryName = category[cid]
    const href = generateURL({
      path: '/item/track',
      query: {
        ...route.query,
        Cpage: state.market,
        cid_path: cid,
        page: undefined,
        catalogId
      }
    })

    return (
      <>
        {i !== 0 && <span class="category-split"> » </span>}
        <router-link to={href} >{categoryName}</router-link>
      </>
    )
  })
}

function getData(type, info) {
  const params = getParams()

  switch (params.track_type) {
    case 'price':
      state.tableName = tableNamePrice
      break
    case 'title':
      state.tableName = tableNameTitle
      break
    default:
      throw new Error('invalid track_type')
  }

  switch (type) {
    case 'download':
      /**
       * TODO: downloadするのにpage系parameterあって平気？
       */
      // delete params.page
      // delete params.pageSize
      params.dl_type = info
      NDownLoad(params, ITEM_URL.GETTRACKDATA, info)
      break
    case 'search':
      // apiとpageのparameterの違いを吸収
      delete params.catalog_id
      params.catalogId = catalogId
      delete params.unique_item_codes
      params.unique_item_code = state.unique_item_code

      router.push({ path: '/item/track', query: params })

      fetchData(1)
      state.selectedTrackType = selectedTrackType()
      breadCrumb().then(data => {
        emit('change-bread-crumb', data)
      })
      break
    default:
      throw new Error('invalid type')
  }
}

function selectedTrackType() {
  const { label } =
    state.typeList.find(({ value }) => {
      return value === state.track_type
    }) ?? state.typeList[0]

  return label
}
</script>

<style scoped lang="scss">
:deep(.title) {
  margin: 20px 0;
}
.category-split {
  color: #ff8000;
}
:deep(.el-table .cell) {
  color: #333 !important;
  padding: 0px !important;
}
:deep(.el-table .el-table__cell) {
  padding: 5px;
}
:deep(tr:nth-child(odd)) {
  --el-table-tr-bg-color: #f9f9f9;
}
:deep(.el-pagination) {
  margin-top: 0px;
  padding-top: 8px;
  padding-bottom: 8px;
}
</style>
