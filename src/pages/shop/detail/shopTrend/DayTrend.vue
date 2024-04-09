<template>
  <div class="main-box">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form
        label-width="120px"
        label-position="left"
        class="shop-form"
        :model="ruleForm"
        :rules="rules"
        ref="formRef"
      >
        <el-form-item :label="$t('$shop_detail_1')" prop="date">
          <div class="table-checkbox-header">
            <NDatePicker v-model="dateStart"></NDatePicker>
            <span class="b-margin10">〜</span>
            <NDatePicker v-model="dateEnd"></NDatePicker>
          </div>
        </el-form-item>
        <el-form-item :label="$t('$shop_detail_34')">
          <el-radio-group v-model="showType">
            <el-radio label="chart" size="">
              {{ $t('$shop_detail_35') }}
            </el-radio>
            <el-radio label="table" size="">
              {{ $t('$shop_detail_36') }}
            </el-radio>
          </el-radio-group>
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
          type="day"
          :key="'day' + chartKey"
          @download="handleDownload"
          @jump="handleJump"
        ></Chart>
        <TrendTable
          v-else
          :data="result"
          type="day"
          @download="handleDownload"
          @jump="handleJump"
        ></TrendTable>
      </div>
    </ResultFrame>
  </div>
</template>
<script>
// ショップ分析詳細 => ショップ情勢 => 日次
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'lodash'

import { getShopTrendSales, SHOP_URL } from 'src/api/shop.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { dateIsSameOrBefore, dayRangInMonth } from 'src/util/diff.js'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'
import NDatePicker from 'src/components/form/NDatePicker'

import { disabledDate, initDate } from '../../commonJs/date.js'
import Chart from './Chart'
import TrendTable from './Table'

export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    NDatePicker,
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
      ...initDate(route.query?.Cpage || 'rakuten'),
      showType: 'chart',
      result: null,
      loading: false,
      chartKey: 0,
      ruleForm: {
        dateStart: '',
        dateEnd: ''
      },
      formRef: null
    })
    if (store.getters['item/getShopDetailTime'].length > 0) {
      const [startTime, endTime] = store.getters['item/getShopDetailTime']
      state.dateStart = startTime
      state.dateEnd = endTime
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
    function getData() {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: [
          decodeURIComponent(route.query?.platform_shop_code)
        ],
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'day',
        request_page: 'trend'
      }
      state.loading = true
      if (state.result) {
        state.result = null
      }
      emit('changeDataShowType')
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
    const submitForm = debounce(async () => {
      if (state.formRef) {
        try {
          await state.formRef.validate()
          store.commit('item/setShopDetailDayTime', [
            state.dateStart,
            state.dateEnd
          ])
          getData()
        } catch (error) {}
      }
    }, 1000)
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
        date_type: 'day',
        request_page: 'trend',
        dl_type: type
      }

      NDownLoad(params, SHOP_URL.GETSHOPTRENDSALES, type)
    }

    function handleJump(date) {
      const params = {
        date,
        platform_shop_code: route.query?.platform_shop_code,
        type: 'day',
        Cpage: route.query?.Cpage || 'rakuten'
      }
      // router.push({ name: 'trendDetail', query: { ...params } })
      window.open(
        `${
          process.env.BASEURL
        }/v/shop/trendDetail?date=${date}&platform_shop_code=${encodeURIComponent(
          params.platform_shop_code
        )}&type=day&Cpage=${params.Cpage}`
      )
    }

    return {
      ...toRefs(state),
      getData,
      handleDownload,
      handleJump,
      disabledDate,
      rules,
      submitForm
    }
  }
}
</script>
