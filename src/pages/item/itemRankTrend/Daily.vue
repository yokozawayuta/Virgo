<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form label-width="120px" label-position="left" class="shop-form">
      <el-form-item :label="$t('$logDate')">
        <NDatePicker v-model="dateStart"></NDatePicker>
        &nbsp;~&nbsp;
        <NDatePicker v-model="dateEnd"></NDatePicker>
      </el-form-item>
      <div class="b-flex">
        <NButton colorType="blue" @click="fetchDailyData()">
          {{ $t('$search') }}
        </NButton>
      </div>
    </el-form>
  </ConditionFrame>
  <ResultFrame>
    <div v-loading="loading">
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
    <div v-loading="loading2">
      <div class="q-mb-md">
        <ItemDailyDetailTable :data="result" @download="handleDownload" />
      </div>
      <TitleTable :data="result2" @download="handleDownload"></TitleTable>
    </div>
  </ResultFrame>
</template>
<script>
import { defineComponent, reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { NDownLoad } from 'src/util/download'
import { initDate } from 'src/pages/shop/commonJs/date.js'
import {
  getItemTrendDetail,
  getItemTrackData,
  ITEM_URL,
  RESPONSE_CODE_SUCCESS
} from 'src/api/item.js'
// import { getShopTrackData } from 'src/api/shop.js'

import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import NDatePicker from 'src/components/form/NDatePicker'
import NButton from 'src/components/NButton'

import ItemChartDailyPrice from 'src/components/pages/item/ItemChartDailyPrice'
import ItemChartDailyRanking from 'src/components/pages/item/ItemChartDailyRanking'
import ItemDailyDetailTable from 'src/components/pages/item/ItemDailyDetailTable'

import TitleTable from 'src/pages/item/itemRankTrend/ItemTitleTable'

export default defineComponent({
  components: {
    ConditionFrame,
    ResultFrame,
    NDatePicker,
    NButton,
    ItemChartDailyRanking,
    ItemChartDailyPrice,
    ItemDailyDetailTable,
    TitleTable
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
      ...initDate()
    })

    const fetchDailyData = () => {
      const params = {
        market: state.market,
        unique_item_code: state.unique_item_codes[0],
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
    }

    const fetchDailyTitleData = () => {
      state.loading2 = true
      if (state.result2) {
        state.result2 = null
      }
      // FIXME: from_shop_analysis
      // if (state.platform_shop_code !== '') {
      //   const forShopParams = {
      //     market: state.market,
      //     date_start: state.dateStart,
      //     date_end: state.dateEnd,
      //     platform_shop_code: [state.platform_shop_code],
      //     track_type: 'title'
      //   }
      //   getShopTrackData(forShopParams)
      //     .then((res) => {
      //       if (res.data.code === RESPONSE_CODE_SUCCESS) {
      //         state.chartKey++
      //         state.result2 = res.data.data
      //       }
      //     })
      //     .finally(() => {
      //       state.loading2 = false
      //     })
      // } else {
      const forItemParams = {
        market: state.market,
        unique_item_code: state.unique_item_codes[0],
        date_start: state.dateStart,
        date_end: state.dateEnd,
        catalog_id: state.catalog_id,
        track_type: 'title',
        page: 1,
        page_size: 100
      }
      getItemTrackData(forItemParams)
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
      // }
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
      const params = {
        market: state.market,
        unique_item_code: state.unique_item_codes[0],
        date_type: 'day',
        date_start: state.dateStart,
        date_end: state.dateEnd,
        dl_type: type
      }
      NDownLoad(params, ITEM_URL.GETITEMTRENDDETAIL, type)
    }

    initDate()
    onMounted(() => {
      fetchDailyData()
    })
    return {
      filterFunction,
      fetchDailyData,
      fetchDailyTitleData,
      handleDownload,
      ...toRefs(state)
    }
  }
})
</script>
