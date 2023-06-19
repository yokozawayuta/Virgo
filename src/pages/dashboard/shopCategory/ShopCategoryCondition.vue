<template>
  <div class="report-condition">
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition-title">ショップ·市場比較</span>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_title') }}</span>
      <el-input
        v-model="report_title"
        @input="formatter(e)"
        class="condition-input"
        maxlength="50"
      ></el-input>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$market') }}</span>
      <el-select v-model="market" class="condition-select">
        <el-option label="Rakuten" value="rakuten"></el-option>
        <el-option label="Yahoo" value="yahoo"></el-option>
      </el-select>
    </p>
    <p class="condition">
      <span class="condition-title">ショップ</span>
      <el-select v-model="platform_shop_code" class="condition-select">
        <el-option
          v-for="shop in shopOptions"
          :label="shop.shop_title"
          :value="shop.platform_shop_code"
          :key="shop.platform_shop_code"
        ></el-option>
      </el-select>
    </p>
    <p class="condition">
      <span class="condition-title">期間選択</span>
      <el-select v-model="date_range" class="condition-select">
        <el-option
          v-for="dateRange in dateRangeOptions"
          :label="dateRange.dateRangeTitle"
          :value="dateRange.value"
          :key="dateRange.value"
        ></el-option>
      </el-select>
    </p>

    <p v-if="date_range === 'fixed_date'">
      <WeekPicker
        v-model:dateStart="fixed_date_start"
        v-model:dateEnd="fixed_date_end"
      ></WeekPicker>
    </p>

    <p class="condition">
      <span class="condition-title">集計データ</span>
      <el-radio-group v-model="date_type">
        <el-radio label="month">月次</el-radio>
        <el-radio label="week">週次</el-radio>
      </el-radio-group>
    </p>

    <p class="condition">
      <span class="condition-title">ジャンル</span>
    </p>
    <Category
      :cidPath="cid_path"
      :market="market"
      @callback="getCategory"
    ></Category>
  </div>
</template>
<script>
import { reactive, toRefs, toRaw, ref, watch } from 'vue'

import { getNoticeShopList } from 'src/api/dashboard.js'

import Category from '../compentent/category.vue'
import WeekPicker from './WeekPicker'
export default {
  name: 'ShopCategoryCondition',
  components: { WeekPicker, Category },

  props: ['defaultCondition', 'emptyReport', 'fakeDateType'],
  setup(props, { emit }) {
    const initFlag = ref(false)

    const condition = reactive({
      market: 'rakuten',
      report_title: '【ショップ·市場比較】',
      platform_shop_code: '',
      date_range: '',
      date_type: props.fakeDateType === 'month' ? 'month' : 'week',
      fixed_date_start: '202304',
      fixed_date_end: '202306',
      cid_path: '',
      ...props.defaultCondition
    })
    function formatter() {
      condition.report_title = condition.report_title.replace(/^\s*|\s*$/g, '')
    }

    const dateRangeOptionsList = {
      month: [
        {
          dateRangeTitle: '過去3ヶ月',
          value: 'last3m'
        },
        {
          dateRangeTitle: '過去6ヶ月',
          value: 'last6m'
        },
        {
          dateRangeTitle: '最大(過去13ヶ月)',
          value: 'last13m'
        }
      ],
      week: [
        {
          dateRangeTitle: '過去8週間',
          value: 'last8w'
        },
        {
          dateRangeTitle: 'カスタム',
          value: 'fixed_date'
        }
      ]
    }
    const shopOptionsList = ref({})

    const dateRangeOptions = ref([])

    const shopOptions = ref([])

    watch(
      [() => condition.date_type],
      () => {
        dateRangeOptions.value = dateRangeOptionsList[condition.date_type]
        condition.date_range = dateRangeOptions.value[0].value
      },
      {
        immediate: true
      }
    )

    watch([() => shopOptionsList.value, () => condition.market], () => {
      shopOptions.value = shopOptionsList.value[condition.market]
      condition.platform_shop_code = shopOptions.value[0].platform_shop_code
    })

    async function initOptions() {
      const res = await getNoticeShopList()
      if (res.data.code === 20000) {
        shopOptionsList.value = res.data.data
        if (shopOptionsList.value.rakuten.length === 0) {
          shopOptionsList.value.rakuten = [
            { platform_shop_code: '', shop_title: '未追加' }
          ]
        }
        if (shopOptionsList.value.yahoo.length === 0) {
          shopOptionsList.value.yahoo = [
            { platform_shop_code: '', shop_title: '未追加' }
          ]
        }
      }
    }

    function initCondition() {
      if (!props.defaultCondition.date_range) {
        if (props.fakeDateType === 'month') {
          condition.date_range =
            dateRangeOptionsList[condition.date_type][2].value
        } else {
          condition.date_range =
            dateRangeOptionsList[condition.date_type][0].value
        }
      }

      if (!props.defaultCondition.platform_shop_code) {
        condition.platform_shop_code =
          shopOptionsList.value[condition.market][0].platform_shop_code
      } else {
        if (
          !shopOptionsList.value[condition.market]
            .map((item) => item.platform_shop_code)
            .includes(props.defaultCondition.platform_shop_code)
        ) {
          condition.platform_shop_code = ''
        }
      }

      if (
        props.defaultCondition.cid_path &&
        condition.cid_path !== props.defaultCondition.cid_path
      ) {
        condition.cid_path = ''
      }
    }

    async function init() {
      await initOptions()
      setTimeout(() => {
        initCondition()
      }, 100)

      initFlag.value = true
    }

    init()

    function getCategory(cid) {
      condition.cid_path = cid
    }

    return {
      condition: toRaw(condition),
      ...toRefs(condition),
      formatter,
      dateRangeOptions,
      shopOptions,
      getCategory
    }
  }
}
</script>
