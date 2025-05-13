<template>
  <BannerLayout>
    <div class="shop-breadCrumb1" v-if="state.more">
      <template v-for="(item, index) in state.breadCrumb1" :key="index">
        <span class="split" v-if="index !== 0">></span>
        <span>
          {{ item.title }}
        </span>
      </template>
    </div>
  </BannerLayout>

  <ConditionFrame icon="fas fa-sliders-h">
    <el-form
      class="item-form"
      label-position="left"
      label-width="70px"
      :model="state.ruleForm"
      :rules="rules"
      :ref="
        (el) => {
          state.formRef = el
        }
      "
    >
      <el-form-item :label="$t('$trackType')" v-if="!state.more">
        <NSelect
          v-model="state.track_type"
          :dataList="state.typeList"
          class="select-Width1"
        ></NSelect>
      </el-form-item>
      <el-form-item :label="$t('$logDate')" prop="day">
        <NDatePicker v-model="state.dateStart" :clearable="false"></NDatePicker>
        <span class="b-margin10">&nbsp;〜&nbsp;</span>
        <NDatePicker v-model="state.dateEnd" :clearable="false"></NDatePicker>
      </el-form-item>
      <span @click="submitForm('ruleForm')" class="item-search">
        {{ $t('$search') }}
      </span>
    </el-form>
  </ConditionFrame>

  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      class="n-margin-bottom20"
      @download="getData('download', $event)"
    >
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ tableTitle }}
      </template>
      <template #btns>
        <div class="q-mr-xs" v-if="getAllAuth('Download')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="getData('download', 'xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-md" v-if="getAllAuth('Download')">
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
import { reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import dayjs from 'dayjs'
import { debounce } from 'lodash'

import { DASHBOARDURL, getDashboardTrackData } from '@/api/dashboard'
import { ITEM_URL, getItemTrackData, getItemInfo } from '@/api/item'
import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame.vue'
import ConditionFrame from '@/components/ConditionFrame.vue'
import NButton from '@/components/NButton.vue'
import NTable from '@/components/NTable.vue'
import ResultFrame from '@/components/ResultFrame.vue'
import NDatePicker from '@/components/form/NDatePicker.vue'
import NSelect from '@/components/form/NSelect.vue'
import { TableRow } from '@/components/pages/item/track/TableRow'
import BannerLayout from '@/layouts/BannerLayout.vue'
import store from '@/store/index.js'
import {
  arrayToString,
  dateIsSameOrBefore,
  filterParams,
  getAddDate,
  NDownLoad,
  usePagination
} from '@/util'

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
const catalogId = Number(arrayToString(route.query.catalogId) || '0')

const state = reactive({
  breadCrumb1: [
    { title: market.replace(market[0], market[0].toUpperCase()) },
    { title: $t('$dashboard') },
    {
      title:
        route.query.track_type === 'title'
          ? $t('$trackTypeTitle')
          : $t('$trackTypePrice')
    }
  ],
  market,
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
  unique_item_codes: route.query.unique_item_codes,
  cid_path: arrayToString(route.query.cid_path),
  more: !!arrayToString(route.query.more),
  itemName: '',
  selectedTrackType: '',
  tableName: [],
  pageSize: 20,
  ruleForm: {
    startDate: '',
    endDate: ''
  },
  formRef: null
})
const geneValidatePass = (type) => {
  const validatePass = (rule, value, callback) => {
    if (type === 'day') {
      if (
        state.dateStart &&
        state.dateEnd &&
        dateIsSameOrBefore(state.dateStart, state.dateEnd)
      ) {
        callback()
      } else {
        callback(new Error($t('$errorMsg')))
      }
    }
  }
  return validatePass
}
const rules = reactive({
  day: [{ validator: geneValidatePass('day'), trigger: 'blur' }],
  month: [{ validator: geneValidatePass('month'), trigger: 'blur' }]
})
state.selectedTrackType = selectedTrackType()

state.tableName = tableRow.getTable(state.track_type)

breadCrumb().then((data) => {
  emit('change-bread-crumb', data)
})
const { loading, curPage, pageSize, result, totalNum, fetchData } =
  usePagination({
    apiFunc: state.more * 1 > 0 ? getDashboardTrackData : getItemTrackData,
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
  return {
    Cpage: market.toLowerCase().replace(/^rakuten$/, ''),
    date_start: state.dateStart,
    date_end: state.dateEnd,
    track_type: state.track_type,
    market,
    catalog_id: catalogId,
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
    ret.push({
      linkName: $t('$trackItem'),
      routerParam: { query: { catalogId, Cpage: state.market } }
    })
    ret.push({ linkName: response.data.list[0].item_title })
  } else {
    ret.push({ linkName: $t('$trackItem') })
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

function getData(type, info) {
  const params = getParams()

  state.tableName = tableRow.getTable(params.track_type)

  switch (type) {
    case 'download':
      params.dl_type = info
      NDownLoad(
        params,
        state.more * 1 > 0
          ? DASHBOARDURL.GETDASHBOARDTRACKDATA
          : ITEM_URL.GETTRACKDATA,
        info
      )
      break
    case 'search':
      params.catalogId = catalogId
      params.cid_path = ''
      params.unique_item_codes = []
      delete params.market
      delete params.catalog_id
      if (route.query.more) {
        router.push({
          path: route.path,
          query: filterParams({ ...params, more: route.query.more })
        })
      } else {
        router.push({ path: route.path, query: filterParams(params) })
      }

      state.selectedTrackType = selectedTrackType()
      breadCrumb().then((data) => {
        emit('change-bread-crumb', data)
      })
      fetchData(1)
      break
    default:
      console.warn('invalid type')
      break
  }
}

function selectedTrackType() {
  const { label } =
    state.typeList.find(({ value }) => {
      return value === state.track_type
    }) ?? state.typeList[0]

  return label
}
function getAllAuth(auth) {
  return store.getters['example/getAllAuth'](auth)
}

// watch(
//   () => state.dateEnd,
//   () => {
//     state.formRef.validateField('day')
//   }
// )
// watch(
//   () => state.dateStart,
//   () => {
//     state.formRef.validateField('day')
//   }
// )
const submitForm = debounce(async () => {
  if (state.formRef) {
    try {
      await state.formRef.validate()
      getData('search', '')
    } catch (error) {}
  }
}, 500)
defineExpose({ submitForm })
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
  color: red;
}

.errorMsg1 {
  height: 44px;
  line-height: 22px;
}
</style>
