<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form class="item-form" label-position="left" label-width="70px">
      <el-form-item :label="$t('$trackType')">
        <NSelect v-model="state.type" :dataList="state.typeList" class="select-Width1"></NSelect>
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
        <div class="table-content" v-loading="loading">
          <NTable border :tableName="state.tableName" :tableData="result" :headerMethod="headerMethod"></NTable>
        </div>
        <div class="item-pagination-content">
          <el-pagination
            background
            layout="prev, pager, next"
            :total="totalNum"
            v-model:current-page="curPage"
            :pageSize="pageSize"
            class="b-justify-end q-mt-md"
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

import { $t } from 'src/boot/i18n'
import ChartFrame from 'src/components/ChartFrame.vue'
import ResultFrame from 'src/components/ResultFrame.vue'
import NTable from 'src/components/NTable.vue'
import ConditionFrame from 'src/components/ConditionFrame.vue'

import NDatePicker from 'src/components/form/NDatePicker.vue'
import NSelect from 'src/components/form/NSelect.vue'
import {
  arrayToString,
  NDownLoad,
  filterParams,
  getAddDate,
  getSmallImg,
  numFormat,
  toCamelize,
  useMixPagination
} from 'src/util'
import { ITEM_URL, getTrackData } from 'src/api/item'

const router = useRouter()
const route = useRoute()
const emit = defineEmits(['change-bread-crumb'])

const dateFormat = 'YYYY-MM-DD'
const defaultType = 'price'

const now = new Date()

const tableTitle = ''
const chartId = ''

const state = reactive({
  typeList: [
    { label: $t('$trackTypePrice'), value: 'price' },
    { label: $t('$trackTypeTitle'), value: 'title' }
  ],
  type: arrayToString(route.query.type) || defaultType,
  dateStart: arrayToString(route.query.dateStart) || dayjs(getAddDate(now, 'month', -1).setDate(1)).format(dateFormat),
  dateEnd: arrayToString(route.query.date_end) || dayjs(getAddDate(now, 'day', -2)).format(dateFormat),
  tableName: []
})

const market = arrayToString(route.query.Cpage) || 'rakuten'
const catalogId = Number(arrayToString(route.query.catalogId) || '0')

// TODO: rakuten/yahoo以外はどうするの？
if (!['rakuten', 'yahoo'].includes(market)) {
  // redirect to
}

const params = reactive({
  Cpage: toCamelize(market).replace(/^Rakuten$/, ''),
  date_start: state.dateStart,
  date_end: state.dateEnd,
  track_type: state.type,
  market,
  catalog_id: catalogId,
  unique_item_code: state.uniqueItemCode
})

const { loading, curPage, pageSize, result, totalNum, queryData } = useMixPagination({
  step: 10,
  apiFunc: getTrackData,
  params: filterParams(params),
  resultFunc: formatter
})

const headerMethod = ({ row, column, rowIndex, columnIndex }) => {}
emit('change-bread-crumb', [{ linkName: selectedType() }])

createTable()

function externalTableLink(url, name) {
  return (
    <div class="table-title">
      <a target="_blank" href={url} rel="noopener">
        {name}
      </a>
    </div>
  )
}

function generateURL(params) {
  const url = router.resolve({
    ...route,
    query: params
  }).href

  return url
}

function createTable() {
  // price:[ ショップ名, 商品名, 単品確認, ジャンル, 旧価格, 新価格, 調整日時 ]
  // title:[ ショップ名, 新商品名, 単品確認, ジャンル, 旧商品名, 調整日時 ]

  state.tableName = []

  // ショップ名
  state.tableName.push({
    label: $t('$shopName'),
    width: 'auto',
    maxWidth: 200,
    render(_h, scope) {
      return externalTableLink(scope.item_url, scope.item_title)
    }
  })
  // 商品名 or 新商品名
  state.tableName.push({
    label: state.type === 'price' ? $t('$itemName') : $t('$newItem'),
    width: 'auto',
    minWidth: 300,
    render(_h, scope) {
      return externalTableLink(scope.item_url, scope.item_title)
    }
  })
  // 単品確認
  state.tableName.push({
    label: $t('$confirmItem'),
    width: 'auto',
    maxWidth: 200,
    render(_h, scope) {
      const href = generateURL({ itemCode: scope.unique_item_code })
      return (
        <div class="table-title">
          <a onClick={href}>{$t('$confirmItem')}</a>
        </div>
      )
    }
  })
  // ジャンル
  state.tableName.push({
    label: $t('$category'),
    width: 'auto',
    maxWidth: 200,
    render(h, scope) {
      return (
        <div class="table-title">
          {scope.category?.map((category, i) => {
            const toLink = () => {}
            return (
              <>
                {i !== 0 && <span class="category-split"> » </span>}
                <a onClick={toLink}>{category.cid_name}</a>
              </>
            )
          })}
        </div>
      )
    }
  })
  if (state.type === 'price') {
    // 旧価格
    state.tableName.push({
      label: $t('$oldPrice'),
      width: 'auto',
      maxWidth: 200,
      render(h, scope) {
        return (
          <div class="table-title">
            <a target="_blank" href={''}>
              {$t('$confirmItem')}
            </a>
          </div>
        )
      }
    })
    // 新価格
    state.tableName.push({
      label: $t('$newPrice'),
      width: 'auto',
      maxWidth: 200,
      render(h, scope) {
        return (
          <div class="table-title">
            <a target="_blank" href={''}>
              {$t('$confirmItem')}
            </a>
          </div>
        )
      }
    })
  } else {
    // 旧商品名
    state.tableName.push({
      label: $t('$oldItem'),
      width: 'auto',
      maxWidth: 200,
      render(h, scope) {
        return (
          <div class="table-title">
            <a target="_blank" href={''}>
              {$t('$confirmItem')}
            </a>
          </div>
        )
      }
    })
  }
  // 調整日時
  state.tableName.push({
    label: $t('$AdjustDate'),
    width: 'auto',
    maxWidth: 200,
    render(h, scope) {
      return (
        <div class="table-title">
          <a target="_blank" href={''}>
            {dayjs(scope.update_date).format('YYYY-MM-DD')}
          </a>
        </div>
      )
    }
  })
}

function getData(type, info) {
  const cloneParams = filterParams(structuredClone(params))
  if (type === 'download') {
    /**
     * TODO: downloadするのにpage系parameterあって平気？
     */
    // delete cloneParams.page
    // delete cloneParams.pageSize
    cloneParams.dl_type = info
    NDownLoad(cloneParams, ITEM_URL.GETTRACKDATA, info)
    return
  } else if (type === 'search') {
    // apiとpageのparameterの違いを吸収
    delete cloneParams.catalog_id
    cloneParams.catalogId = catalogId
    const breadCrumb = [
      { linkName: selectedType() }
    ]
    router.push({ path: '/item/track', query: cloneParams })
    emit('change-bread-crumb', breadCrumb)
  }
  queryData(1, true)
}

function formatter(data) {
  return data.map((item, index) => {
    return {
      ...item,
      item_image: getSmallImg(state.market, item.item_image),
      price: numFormat(item.price),
      pre_price: numFormat(item.pre_price),
      after_price: numFormat(item.after_price)
    }
  })
}

function selectedType() {
  const { label } =
    state.typeList.find(({ value }) => {
      return value === state.type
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
</style>
