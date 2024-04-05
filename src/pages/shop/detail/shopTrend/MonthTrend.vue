<template>
  <div class="main-box" id="dayFrame">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form
        label-width="120px"
        label-position="left"
        :model="ruleForm"
        :rules="rules"
        ref="formRef"
      >
        <el-form-item
          :label="$t('$shop_detail_37')"
          class="shop-form"
          prop="date"
        >
          <DateRange
            v-model:startMonth="dateStart"
            v-model:endMonth="dateEnd"
            :monthArr="monthOption"
            :needError="false"
          />
        </el-form-item>
        <div class="b-flex">
          <NButton colorType="blue" @click.stop="submitForm">
            {{ $t('$shop_detail_2') }}
          </NButton>
        </div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <div v-loading2="loading">
        <Chart
          v-if="dataShowType === 'chart'"
          :data="result"
          type="month"
          :key="'month' + chartKey"
          @download="handleDownload"
          @jump="handleJump"
        ></Chart>
        <TrendTable
          v-else
          :data="result"
          type="month"
          @download="handleDownload"
          @jump="handleJump"
        ></TrendTable>
      </div>
    </ResultFrame>
  </div>
</template>
<script>
// ショップ分析詳細 => ショップ情勢 => 月次
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'lodash'

import { getShopTrendSales, SHOP_URL } from 'src/api/shop.js'
import { $t } from 'src/boot/i18n.js'
import store from 'src/store/index.js'
import { getMonthsInRange } from 'src/util/date.js'
import { dateIsSameOrBefore } from 'src/util/diff.js'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import DateRange from 'src/components/DateRange'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'

import { getShopMonth } from '../../commonJs/date.js'
import { getLocal } from '../../list/compare/compare'
import Chart from './Chart'
import TrendTable from './Table'

export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    DateRange,
    Chart,
    NButton,
    TrendTable
  },
  props: {
    dataShowType: {}
  },
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      dateStart: '',
      dateEnd: '',
      result: null,
      loading: false,
      chartKey: 0,
      monthOption: [],
      ruleForm: {
        dateStart: '',
        dateEnd: ''
      },
      formRef: null
    })
    if (store.getters['item/getShopCategoryMonthTime'].length > 0) {
      state.dateStart = store.getters['item/getShopCategoryMonthTime'][0]
      state.dateEnd = store.getters['item/getShopCategoryMonthTime'][1]
    }
    const validatePass = (rule, value, callback) => {
      if (!state.dateStart || !state.dateEnd) {
        callback(new Error($t('$compare_info7')))
      } else {
        const flag1 = dateIsSameOrBefore(state.dateStart, state.dateEnd)
        if (!flag1) {
          callback(new Error($t('$compare_info7')))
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
    const submitForm = debounce(async (needScroll = true) => {
      if (state.formRef) {
        try {
          await state.formRef.validate()
          store.commit('item/setShopCategoryMonthTime', [
            state.dateStart,
            state.dateEnd
          ])
          getData(needScroll)
        } catch (error) {}
      }
    }, 1000)

    function getData(needScroll) {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: [
          decodeURIComponent(route.query?.platform_shop_code)
        ],
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'month',
        request_page: 'trend'
      }
      state.loading = true
      if (state.result) {
        state.result = null
      }

      emit('changeDataShowType')
      if (needScroll) {
        setTimeout(() => {
          scrollIntoView()
        }, 100)
      }
      getShopTrendSales(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.chartKey++
            state.result = res.data.data
          }
        })
        .catch(() => {})
        .finally(() => {
          state.loading = false
        })
    }

    onMounted(() => {
      getData()
    })

    function handleDownload(type) {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: [
          decodeURIComponent(route.query?.platform_shop_code)
        ],
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'month',
        request_page: 'trend',
        dl_type: type
      }
      NDownLoad(params, SHOP_URL.GETSHOPTRENDSALES, type)
    }

    function handleJump(date) {
      const params = {
        date,
        platform_shop_code: route.query?.platform_shop_code,
        type: 'month',
        Cpage: route.query?.Cpage || 'rakuten'
      }
      // router.push({ name: 'trendDetail', query: { ...params } })
      window.open(
        `${
          process.env.BASEURL
        }/v/shop/trendDetail?date=${date}&platform_shop_code=${encodeURIComponent(
          params.platform_shop_code
        )}&type=month&Cpage=${params.Cpage}`
      )
    }

    function geneMonthOption() {
      // const now = new Date()
      // const last14Month = new Date()
      // last14Month.setMonth(last14Month.getMonth() - 13)
      // state.monthOption = getMonthsInRange(last14Month, now)
      if (store.getters['item/getShopCategoryMonthTime'].length > 0) {
        state.dateStart = store.getters['item/getShopCategoryMonthTime'][0]
        state.dateEnd = store.getters['item/getShopCategoryMonthTime'][1]
      } else {
        const monthRange = getLocal(
          (route.query?.Cpage || 'rakuten') + 'shop-dateRange'
        ).monthRange
        state.monthOption = getMonthsInRange(monthRange.start, monthRange.end)
        state.dateStart = state.monthOption[0]
        state.dateEnd = getShopMonth(route.query?.Cpage || 'rakuten')
      }
    }
    geneMonthOption()

    function scrollIntoView() {
      const element = document.getElementById('day' + 'Frame')
      element?.scrollIntoView()
    }
    return {
      ...toRefs(state),
      getData,
      handleDownload,
      handleJump,
      rules,
      submitForm
    }
  }
}
</script>
