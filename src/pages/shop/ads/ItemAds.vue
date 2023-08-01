<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form
      class="shop-form"
      label-position="left"
      label-width="70px"
      :model="ruleForm"
      :rules="rules"
      ref="formRef"
    >
      <el-form-item prop="Col.prop" :label="$t('$shop_ads_type')">
        <NSelect
          v-model="adType"
          :dataList="adsList"
          class="select-Width2"
        ></NSelect>
        <NSelect
          v-model="adType1"
          :dataList="adsList1"
          class="select-Width3"
        ></NSelect>
      </el-form-item>
      <el-form-item :label="$t('$logDate')" prop="date">
        <NDatePicker v-model="dateStart" :clearable="false"></NDatePicker>
        <span class="b-margin10">〜</span>
        <NDatePicker v-model="dateEnd" :clearable="false"></NDatePicker>
      </el-form-item>
      <span @click="submitForm" class="shop-search">
        {{ $t('$search') }}
      </span>
    </el-form>
  </ConditionFrame>
  <div class="margin-collapse"></div>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      @download="getData('download', $event)"
      @resize="resize"
      class="n-margin-bottom20"
      :collapse="true"
    >
      <template #title>
        <q-icon
          name="fa fa-fw aj_panel-header-icon-primary fa-th-list"
        ></q-icon>
        {{ tableTitle }}
      </template>
      <template #content>
        <div class="table-content" v-loading="loading">
          <NTable
            border
            :tableName="tableName"
            :tableData="tableData"
            height="800px"
            :arraySpanMethod="spanMethod"
          ></NTable>
        </div>
        <div class="margin-collapse"></div>
      </template>
    </ChartFrame>
  </ResultFrame>
</template>
<script>
import { computed, reactive, toRefs, watch } from 'vue'
import { useRouter } from 'vue-router'

import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { cloneDeep, debounce } from 'lodash'

import { getAnalysisItemAd } from 'src/api/shop/shop.js'
import { $t } from 'src/boot/i18n'
import { dateIsSameOrBefore, dayRangInMonth } from 'src/util'
import { NDownLoad } from 'src/util/download'

import ChartFrame from 'src/components/ChartFrame'
import ConditionFrame from 'src/components/ConditionFrame'
import NTable from 'src/components/NTable'
import ResultFrame from 'src/components/ResultFrame'
import NDatePicker from 'src/components/form/NDatePicker.vue'
import NSelect from 'src/components/form/NSelect.vue'

import { getAdTypeList } from '../commonJs/shopAdType'
import { getCompareShop } from '../list/compare/compare'
export default {
  //   路由接收参数 platform_shop_code, ad_type, date_start, date_end,unique_item_code
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NTable,
    NSelect,
    NDatePicker
  },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tableName: [],
      tableData: [],
      adsList: [
        { label: 'WEB広告', value: 1 },
        { label: 'メール広告', value: 3 },
        { label: 'サーチ広告', value: 2 }
      ],
      adsList1: [],
      adType: '',
      adType1: 'all',
      loading: true,
      date: route.currentRoute.value.query?.date || '',
      dateStart: route.currentRoute.value.query?.date_start
        ? route.currentRoute.value.query?.date_start
        : '',
      dateEnd: route.currentRoute.value.query?.date_end
        ? route.currentRoute.value.query?.date_end
        : '',
      unique_item_code: route.currentRoute.value.query?.unique_item_code
        ? decodeURIComponent(route.currentRoute.value.query?.unique_item_code)
        : '',
      platform_shop_code: route.currentRoute.value.query?.platform_shop_code
        ? decodeURIComponent(route.currentRoute.value.query?.platform_shop_code)
        : '',
      ruleForm: {
        dateStart: '',
        dateEnd: ''
      },
      formRef: null
    })
    const validatePass = (rule, value, callback) => {
      if (!state.dateStart || !state.dateEnd) {
        callback(new Error($t('$compare_info7')))
      } else {
        const flag1 = dateIsSameOrBefore(state.dateStart, state.dateEnd)
        if (!flag1) {
          callback(new Error($t('$compare_info7')))
          return
        }
        const flag2 = dayRangInMonth(state.dateStart, state.dateEnd, 14)
        if (!flag2) {
          callback(new Error($t('$compare_info6')))
          return
        }
        callback()
      }
    }
    const rules = reactive({
      date: [
        {
          validator: validatePass,
          trigger: 'blur'
        }
      ]
    })
    if (route.currentRoute.value.query.ad_type) {
      state.adType = route.currentRoute.value.query.ad_type.split('-')[0] * 1
      state.adType1 = route.currentRoute.value.query.ad_type.split('-')[1]
    } else {
      state.adType = 1
    }
    function getDisabledDate(time) {
      const date = new Date(time)
      const year = date.getFullYear()
      const month = date.getMonth() //
      const day2 = new Date(year, month + 1, 0)
      const a = dayjs(`${year}-${month}-01`).format('YYYY-MM-DD')
      const b = dayjs(
        `${day2.getFullYear()}-${day2.getMonth() + 1}-${day2.getDate()}`
      ).format('YYYY-MM-DD')
      return [a, b]
    }
    if (!state.dateStart && state.date) {
      state.dateStart = getDisabledDate(state.date)[0]
      state.dateEnd = getDisabledDate(state.date)[1]
      if (
        new Date(state.dateEnd) >
        new Date(getCompareShop('shop-dateRange').dayRange.end)
      ) {
        state.dateEnd = getCompareShop('shop-dateRange').dayRange.end
      }
    } else {
      if (
        !state.dateStart ||
        new Date(state.dateStart).getTime() <
          new Date(getCompareShop('shop-dateRange').dayRange.start).getTime() ||
        new Date(state.dateStart).getTime() >
          new Date(getCompareShop('shop-dateRange').dayRange.end).getTime()
      ) {
        state.dateStart = dayjs(
          new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)
        ).format('YYYY-MM-DD')
        if (
          new Date(state.dateStart).getTime() >
          new Date(state.dateEnd).getTime()
        ) {
          state.dateEnd = state.dateStart
        }
      }
      if (
        !state.dateEnd ||
        new Date(state.dateEnd).getTime() >
          new Date(getCompareShop('shop-dateRange').dayRange.end).getTime() ||
        new Date(state.dateEnd).getTime() <
          new Date(getCompareShop('shop-dateRange').dayRange.start).getTime()
      ) {
        const now = new Date()
        state.dateEnd = dayjs(now.getTime() - 3600 * 24 * 2 * 1000).format(
          'YYYY-MM-DD'
        )
        if (
          new Date(state.dateStart).getTime() >
          new Date(state.dateEnd).getTime()
        ) {
          state.dateEnd = state.dateStart
        }
      }
    }

    const params = reactive({
      ad_type: state.adType === '' ? '' : state.adType + '-' + state.adType1,
      date_start: state.dateStart,
      date_end: state.dateEnd,
      market: state.market,
      unique_item_codes: state.unique_item_code ? [state.unique_item_code] : []
    })
    state.adsList1 = computed(() => {
      const arr = getAdTypeList(state.market, state.adType)
      return arr
    })
    watch(
      () => state.adType,
      (newVal, oldVal) => {
        state.adType1 = 'all'
      }
    )
    function formatter(data) {
      state.tableData = []
      data.forEach((item) => {
        item.date = dayjs(item.date).format('YYYY-MM-DD')
        item.category_rank.forEach((items, index) => {
          item['rank' + index] = items.rank * 1 > 0 ? items.rank : '--'
        })
        if (item.ads_infos.length > 0) {
          item.ads_infos.forEach((items, index) => {
            const obj = cloneDeep(item)
            obj.needSpan = index === 0 ? item.ads_infos.length : 0
            obj.ads_type = items.ads_type
            obj.ads_title = items.ads_title
            obj.ads_url = items.ads_url
            obj.ads_content = items.ads_content
            obj.charge_word = items.charge_word
            obj.rpp_word_list = cloneDeep(items.rpp_word)
            obj.rpp_word =
              items.rpp_word?.length > 20
                ? items.rpp_word.splice(0, 20).join(',') + '...'
                : items.rpp_word?.length > 0
                ? items.rpp_word?.join(',')
                : ''
            state.tableData.push(obj)
          })
        } else {
          item.ads_type = ''
          item.ads_title = ''
          item.ads_url = ''
          item.ads_content = ''
          item.needSpan = 1
          state.tableData.push(item)
        }
      })
    }
    function getData(type, info) {
      if (type === 'download') {
        NDownLoad(
          { ...params, dl_type: info },
          '/marketing/get-analysis-item-ad',
          info
        )
      } else {
        params.ad_type = state.adType + '-' + state.adType1
        params.date_start = state.dateStart
        params.date_end = state.dateEnd
        params.unique_item_codes = state.unique_item_code
          ? [state.unique_item_code]
          : []
        getTableData()
      }
    }
    function getTableData() {
      state.tableData = []
      state.loading = true
      getAnalysisItemAd(params)
        .then((res) => {
          if (res.data.code === 20000) {
            formatterTableName(res.data.data)
            formatter(res.data.data)
          } else {
            ElMessage.error(res.data.message)
          }
        })
        .catch(() => {})
        .finally(() => {
          state.loading = false
        })
    }
    function formatterTableName(data) {
      state.tableName = [
        {
          label: $t('$logDate'),
          minWidth: 40,
          prop: 'date'
        }
      ]
      if (data[0].category_rank.length > 0) {
        data[0].category_rank.forEach((item, index) => {
          const obj = {
            label: item.rank_name,
            minWidth: 70,
            prop: 'rank' + index
          }
          state.tableName.push(obj)
        })
      }
      if (state.adType === 1) {
        state.tableName.push(
          {
            label: $t('$shop_tableName1'),
            minWidth: 100,
            prop: 'ads_type'
          },
          {
            label: $t('$shop_tableName2'),
            minWidth: 120,
            prop: 'ads_title'
          },
          {
            label: $t('$shop_tableName3'),
            minWidth: 140,
            prop: 'ads_url',
            render(h, scope) {
              return (
                <a href={scope.ads_url} target="_blank">
                  {scope.ads_url === '' ? '' : $t('$shop_tableName21')}
                </a>
              )
            }
          },
          {
            label: $t('$shop_tableName4'),
            minWidth: 140,
            prop: 'ads_content'
          }
        )
      } else if (state.adType === 3) {
        state.tableName.push(
          {
            label: $t('$shop_tableName1'),
            width: 100,
            prop: 'ads_type'
          },
          {
            label: $t('$shop_tableName2'),
            width: 'auto',
            minWidth: 150,
            prop: 'ads_title'
          }
        )
      } else {
        state.tableName.push(
          {
            label:
              state.market === 'yahoo'
                ? $t('$shop_marketing_18')
                : $t('$itemName'),
            minWidth: 180,
            prop: 'item_title'
          },
          {
            label:
              state.market === 'yahoo'
                ? $t('$shop_marketing_19')
                : $t('$shop_tableName23'),
            width: 80,
            render(h, scope) {
              if (scope.item_image) {
                return <img src={scope.item_image} width="60" height="60" />
              }
            }
          }
        )
        if (state.market === 'rakuten') {
          state.tableName.push({
            label: $t('$shop_tableName24'),
            minWidth: 120,
            children: [
              {
                label: $t('$shop_tableName25'),
                minWidth: 150,
                prop: 'charge_word'
              },
              {
                label: $t('$shop_tableName26'),
                minWidth: 180,
                prop: 'rpp_word',
                render(h, scope) {
                  return h(
                    <span
                      title={
                        scope.rpp_word_list?.length > 20
                          ? scope.rpp_word_list.join(',')
                          : ''
                      }
                    >
                      {scope.rpp_word}
                    </span>
                  )
                }
              }
            ]
          })
        }
      }
    }
    getTableData()
    function spanMethod({ row, column, rowIndex, columnIndex }) {
      if (columnIndex < state.tableName.length - 4) {
        if (row.needSpan > 1) {
          return {
            rowspan: row.needSpan,
            colspan: 1
          }
        } else if (row.needSpan < 1) {
          return {
            rowspan: 0,
            colspan: 0
          }
        }
      }
    }
    const submitForm = debounce(async () => {
      if (state.formRef) {
        try {
          await state.formRef.validate()
          getData('search', '')
        } catch (error) {}
      }
    }, 1000)
    return {
      ...toRefs(state),
      spanMethod,
      getData,
      submitForm,
      rules
    }
  }
}
</script>
