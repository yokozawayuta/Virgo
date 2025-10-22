<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form label-width="120px" label-position="left" class="shop-form">
      <el-form-item :label="$t('$rankPeriod')">
        <div class="b-width-full b-flex b-align-start b-flex-direction-row">
          <NDatePicker v-model="dateStart" />
          &nbsp;〜&nbsp;
          <div class="q-mr-md">
            <NDatePicker v-model="dateEnd" />
          </div>
          <NButton colorType="blue" @click="fetchDailyData()">
            {{ $t('$search') }}
          </NButton>
        </div>

        <div class="errorMsg1 q-mr-md" v-if="!passValidate">
          {{ $t('$errorMsg') }}
        </div>
      </el-form-item>
    </el-form>
  </ConditionFrame>
  <ResultFrame>
    <div v-loading2="loading">
      <div class="q-mb-md">
        <ItemChartDailyRanking
          :data="result"
          :key="chartKey"
          @download="handleDownload"
        ></ItemChartDailyRanking>
      </div>
      <div class="q-mb-md">
        <ItemChartDailyPrice
          :data="result"
          :key="chartKey + 1"
          @download="handleDownload"
        ></ItemChartDailyPrice>
      </div>
    </div>
    <div v-loading2="loading2">
      <div class="q-mb-md">
        <ItemDailyDetailTable :data="result" @download="handleDownload" />
      </div>
      <ItemTitleTable
        :data="result2"
        @download="handleDownload"
      ></ItemTitleTable>
    </div>
  </ResultFrame>
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  onMounted,
  nextTick,
  watch
} from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'lodash'

import { getItemTrendDetail, getItemTrackData, RESPONSE_CODE_SUCCESS } from '@/api/item.js'
import { ConditionFrame, NButton, ResultFrame } from '@/components/'
import NDatePicker from '@/components/form/NDatePicker'
import ItemChartDailyPrice from '@/components/pages/item/itemRankTrend/partials/ItemChartDailyPrice.vue'
import ItemChartDailyRanking from '@/components/pages/item/itemRankTrend/partials/ItemChartDailyRanking.vue'
import ItemDailyDetailTable from '@/components/pages/item/itemRankTrend/partials/ItemDailyDetailTable.vue'
import ItemTitleTable from '@/components/pages/item/itemRankTrend/partials/ItemTitleTable.vue'
import { initDate } from '@/pages/shop/commonJs/date.js'
import { downloadCsv, downloadExcel } from '@/util/'

export default defineComponent({
  components: {
    ConditionFrame,
    ResultFrame,
    NDatePicker,
    NButton,
    ItemChartDailyRanking,
    ItemChartDailyPrice,
    ItemDailyDetailTable,
    ItemTitleTable
  },
  props: {
    parentState: {
      default: [
        {
          unique_item_codes: []
        }
      ]
    }
  },
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      unique_item_codes: prop.parentState.unique_item_codes,
      platform_shop_code: route.query?.platform_shop_code
        ? route.query.platform_shop_code
        : '',
      catalog_id: route.query?.catalogId ? route.query.catalogId : 0,
      result: null,
      result2: null,
      resultPrice: null,
      chartKey: 0,
      loading: false,
      loading2: false,
      ...initDate(),
      passValidate: true
    })

    const fetchDailyData = debounce(() => {
      if (!state.passValidate) {
        return
      }
      const rawCode =
        route?.query?.unique_item_code || route?.query?.unique_item_codes || ''
      const normalizedCode = rawCode ? decodeURIComponent(rawCode) : ''
      const uic =
        state.platform_shop_code !== ''
          ? normalizedCode
          : state.unique_item_codes?.[0] || normalizedCode
      const params = {
        market: state.market,
        unique_item_code: uic,
        date_start: state.dateStart,
        date_end: state.dateEnd
      }
      state.loading = true
      if (state.result) {
        state.result = null
      }
      getItemTrendDetail(params)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            state.chartKey++
            state.result = res.data.data
          }
        })
        .finally(() => {
          state.loading = false
        })
      fetchDailyTitleData()
    }, 500)

    const fetchDailyTitleData = () => {
      state.loading2 = true
      if (state.result2) {
        state.result2 = null
      }

      const rawCode2 =
        route?.query?.unique_item_code || route?.query?.unique_item_codes || ''
      const normalizedCode2 = rawCode2 ? decodeURIComponent(rawCode2) : ''
      if (state.platform_shop_code !== '') {
        const uic = normalizedCode2

        const params = {
          market: state.market,
          unique_item_codes: [uic],
          date_start: state.dateStart,
          date_end: state.dateEnd,
          catalog_id: '0',
          track_type: 'title',
          page: 1,
          page_size: 100
        }

        getItemTrackData(params)
          .then((res) => {
            if (res.data.code === RESPONSE_CODE_SUCCESS) {
              state.chartKey++
              state.result2 = filterFunction(res.data.data)
            }
          })
          .finally(() => {
            state.loading2 = false
          })
      } else {
        const params = {
          market: state.market,
          unique_item_codes: [
            state.unique_item_codes?.[0] || normalizedCode2
          ],
          date_start: state.dateStart,
          date_end: state.dateEnd,
          catalog_id: state.catalog_id,
          track_type: 'title',
          page: 1,
          page_size: 100
        }
        getItemTrackData(params)
          .then((res) => {
            if (res.data.code === RESPONSE_CODE_SUCCESS) {
              state.chartKey++
              const filtered = filterFunction(res.data.data)
              state.result2 = filtered
            }
          })
          .finally(() => {
            state.loading2 = false
          })
      }
    }

    const filterFunction = (data) => {
      if (state.unique_item_codes[0] !== '') {
        const lists = data.list
        const filtered = lists.filter((item) =>
          item.unique_item_code.includes(state.unique_item_codes[0])
        )
        const result = {
          cur_page: 1,
          list: filtered,
          total_num: 1
        }
        return result
      } else if (state.catalog_id !== 0) {
        return data
      } else {
        return []
      }
    }

    const handleDownload = (type) => {
      const categoryTitles = state.result.category_rank.map((element) => {
        return element.cid_path_title
      })
      const header = [
        '日時',
        ...categoryTitles,
        '価格',
        'ポイント',
        'ポイント備考'
      ]

      const contentData = state.result.dates.map((element) => {
        return [element]
      })

      contentData.forEach((element, index) => {
        state.result.category_rank.forEach((categoryElement) => {
          element.push(categoryElement.trend[index].rank)
        })
        element.push(state.result.price[index].value)
        element.push(state.result.point[index].value)
      })

      const outputData = [header, ...contentData]

      if (type === 'csv') {
        downloadCsv(outputData)
      } else {
        downloadExcel(outputData)
      }
    }

    initDate()
    onMounted(() => {
      fetchDailyData()
    })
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
    function validate() {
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

    return {
      validate,
      filterFunction,
      fetchDailyData,
      fetchDailyTitleData,
      handleDownload,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
:deep(.el-form-item__label) {
  align-items: center;
  height: 44px;
}

:deep(.el-form-item) {
  margin-bottom: 0;
}

.errorMsg1 {
  color: red;
  font-size: 12px;
  height: 12px;
  line-height: 22px;
}
</style>
