<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form class="item-form" label-position="left" label-width="70px">
      <el-form-item :label="$t('$trackType')" v-if="!state.more">
        <NSelect
          v-model="state.track_type"
          :dataList="state.typeList"
          class="select-Width1"
        ></NSelect>
      </el-form-item>
      <el-form-item :label="$t('$logDate')">
        <div class="b-width-full b-flex b-align-start b-flex-direction-row">
          <NDatePicker
            v-model="state.dateStart"
            :clearable="false"
          ></NDatePicker>
          <span class="b-margin10">&nbsp;〜&nbsp;</span>
          <div class="q-mr-md">
            <NDatePicker
              v-model="state.dateEnd"
              :clearable="false"
            ></NDatePicker>
          </div>
          <NButton colorType="blue" @click="getData('search', '')">
            {{ $t('$search') }}
          </NButton>
        </div>
        <div class="errorMsg1 q-ml-md" v-if="!state.passValidate">
          {{ $t('$errorMsg') }}
        </div>
      </el-form-item>
      <!-- <el-form-item :label="$t('$logDate')">
        <NDatePicker v-model="state.dateStart" :clearable="false"></NDatePicker>
        <span class="b-margin10">&nbsp;〜&nbsp;</span>
        <NDatePicker v-model="state.dateEnd" :clearable="false"></NDatePicker>
        <div class="errorMsg errorMsg1 q-ml-md" v-if="!state.passValidate">
          {{ $t('$errorMsg') }}
        </div>
      </el-form-item>
      <span @click="getData('search', '')" class="item-search">
        {{ $t('$search') }}
      </span> -->
    </el-form>
  </ConditionFrame>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      class="n-margin-bottom20"
      @download="getData('download', $event)"
      :collapse="true"
    >
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ tableTitle }}
      </template>
      <template #btns>
        <div class="q-mr-xs" v-if="!getAllAuthPro('CsvDownloadForbidden')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="getData('download', 'xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-md" v-if="!getAllAuthPro('CsvDownloadForbidden')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="getData('download', 'csv')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            CSV DL
          </NButton>
        </div>
      </template>
      <template #content>
        <div class="item-table-content" v-loading2="loading">
          <NTable
            border
            :tableName="state.tableName"
            :tableData="result"
            :headerMethod="headerMethod"
            :arraySpanMethod="arraySpanMethod"
          ></NTable>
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
import { reactive, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import dayjs from 'dayjs'
import { debounce } from 'lodash'

import { ITEM_URL, getItemTrackData, getItemInfo } from 'src/api/item'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import {
  arrayToString,
  filterParams,
  getAddDate,
  NDownLoad,
  usePagination
} from 'src/util'

import ChartFrame from 'src/components/ChartFrame.vue'
import ConditionFrame from 'src/components/ConditionFrame.vue'
import NButton from 'src/components/NButton.vue'
import NTable from 'src/components/NTable.vue'
import ResultFrame from 'src/components/ResultFrame.vue'
import NDatePicker from 'src/components/form/NDatePicker.vue'
import NSelect from 'src/components/form/NSelect.vue'
import { TableRow } from 'src/components/pages/item/track/TableRow'

const router = useRouter()
const route = useRoute()
const emit = defineEmits(['change-bread-crumb'])

const dateFormat = 'YYYY-MM-DD'
const defaultTrackType = 'price'

const now = new Date()
const tableRow = new TableRow(route)
const tableTitle = ''
const chartId = ''

const market = arrayToString(route.query.Cpage) || 'rakuten'
const catalogId = 0

const checkEncoded = (code) => {
  const regex = /[@:]/
  if (regex.test(code)) {
    return code
  } else {
    return decodeURIComponent(code)
  }
}
const state = reactive({
  market,
  fromShop: route.path.indexOf('/shop') > -1,
  catalogId,
  typeList: [
    { label: $t('$trackTypePrice'), value: 'price' },
    { label: $t('$trackTypeTitle'), value: 'title' }
  ],
  track_type:
    arrayToString(route.query.type) ||
    arrayToString(route.query.track_type) ||
    defaultTrackType,
  dateStart:
    arrayToString(route.query.date_start) ||
    dayjs(getAddDate(now, 'month', -1).setDate(1)).format(dateFormat),
  dateEnd:
    arrayToString(route.query.date_end) ||
    dayjs(getAddDate(now, 'day', -2)).format(dateFormat),
  unique_item_codes: checkEncoded(route.query.unique_item_codes),
  cid_path: arrayToString(route.query.cid_path),
  more: !!arrayToString(route.query.more),
  itemName: '',
  selectedTrackType: '',
  tableName: [],
  pageSize: 20,
  passValidate: true
})
state.selectedTrackType = selectedTrackType()

state.tableName = tableRow.getTable(state.track_type)

breadCrumb().then((data) => {
  emit('change-bread-crumb', data)
})

if (!['rakuten', 'yahoo'].includes(market)) {
  // redirect to
}

const { loading, curPage, pageSize, result, totalNum, fetchData } =
  usePagination({
    apiFunc: getItemTrackData,
    params: getParams(),
    cancelMountedQuery: true
  })

function nullOrArray(value) {
  if (value instanceof Array && value.length) return value
  if (value == null || !value.length) return undefined
  return [value]
}

function getParams() {
  const uic = nullOrArray(state.unique_item_codes)
  const clid = uic ? undefined : catalogId

  return {
    Cpage: market.toLowerCase().replace(/^rakuten$/, ''),
    date_start: state.dateStart,
    date_end: state.dateEnd,
    track_type: state.track_type,
    market,
    catalog_id: clid,
    unique_item_codes: uic,
    cid_path: state.cid_path
  }
}

async function breadCrumb() {
  const ret = []

  if (state.unique_item_codes?.length) {
    const { data: response } = await getItemInfo({
      market,
      unique_item_codes: nullOrArray(state.unique_item_codes)
    })
    ret.push({ linkName: response.data.list[0].item_title })
  }
  !state.more && ret.push({ linkName: state.selectedTrackType })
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

const getData = debounce(function (type, info) {
  if (!state.passValidate) {
    return
  }
  const params = getParams()

  state.tableName = tableRow.getTable(params.track_type)

  switch (type) {
    case 'download':
      params.dl_type = info
      NDownLoad(params, ITEM_URL.GETTRACKDATA, info)
      break
    case 'search':
      delete params.market
      state.selectedTrackType = selectedTrackType()
      if (!state.fromShop) {
        router.push({
          path: route.path,
          query: filterParams({ ...params, catalogId: route.query?.catalogId })
        })
        breadCrumb().then((data) => {
          emit('change-bread-crumb', data)
        })
      } else {
        router.push({
          path: route.path,
          query: {
            ...params,
            platform_shop_code: route.query.platform_shop_code,
            unique_item_codes: state.unique_item_codes,
            Cpage: route.query.Cpage || 'rakuten',
            item_code: route.query?.item_code,
            type_local: route.query?.type_local
          }
        })
      }
      fetchData(1)
      break
    default:
      console.warn('invalid type')
      break
  }
}, 500)

function selectedTrackType() {
  const { label } =
    state.typeList.find(({ value }) => {
      return value === state.track_type
    }) ?? state.typeList[0]

  return label
}

function getAllAuthPro(auth) {
  return store.getters['example/getAllAuthPro'](auth)
}

watch(
  () => state.dateEnd,
  () => {
    validate()
  }
)
watch(
  () => state.dateStart,
  () => {
    validate()
  }
)
const validate = () => {
  nextTick(() => {
    state.passValidate = true
    if (state.dateStart && state.dateEnd) {
      const date1 = new Date(state.dateStart)
      const date2 = new Date(state.dateEnd)
      if (Date.parse(date1) > Date.parse(date2)) {
        state.passValidate = false
      }
    }
  })
}
</script>

<style scoped lang="scss">
:deep(.title) {
  margin: 20px 0;
}

:deep(.el-table .cell) {
  color: #333 !important;
  padding: 0 !important;
}

:deep(.el-table .el-table__cell) {
  padding: 5px;
}

:deep(tr:nth-child(odd)) {
  --el-table-tr-bg-color: #f9f9f9;
}

:deep(.el-pagination) {
  margin-top: 0;
  padding-bottom: 8px;
  padding-top: 8px;
}

.errorMsg {
}

.errorMsg1 {
  color: red;
  height: 12px;
  line-height: 12px;
  font-size: 12px;
}
</style>
