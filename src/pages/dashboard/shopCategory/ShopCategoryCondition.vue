<template>
  <div class="report-condition">
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition-title">{{ $t('$dashboard_report_1') }}</span>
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
      <span class="condition-title">{{ $t('$dashboard_shopCategory_5') }}</span>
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
      <span class="condition-title">{{ $t('$dashboard_shopCategory_6') }}</span>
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
      <span class="condition-title">{{ $t('$dashboard_shopCategory_7') }}</span>
      <el-radio-group v-model="date_type">
        <el-radio label="month">{{ $t('$dashboard_shopCategory_8') }}</el-radio>
        <el-radio label="week">{{ $t('$dashboard_shopCategory_9') }}</el-radio>
      </el-radio-group>
    </p>

    <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_shopCategory_10') }}
      </span>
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
import { $t } from 'src/boot/i18n'

import Category from '../compentent/category.vue'
import WeekPicker from './WeekPicker'
export default {
  name: 'ShopCategoryCondition',
  components: { WeekPicker, Category },

  props: ['defaultCondition', 'emptyReport', 'fakeDateType'],
  setup(props, { emit }) {
    const initFlag = ref(false)

    const condition = reactive({
      market: props.defaultCondition?.market || 'rakuten',
      report_title:
        props.defaultCondition?.report_title ||
        '【' + $t('$dashboard_report_1') + '】',
      platform_shop_code: props.defaultCondition?.platform_shop_code || '',
      date_range: props.defaultCondition?.date_range || '',
      date_type:
        props.defaultCondition?.date_type ||
        (props.fakeDateType === 'month' ? 'month' : 'week'),
      fixed_date_start: props.defaultCondition?.fixed_date_start || '',
      fixed_date_end: props.defaultCondition?.fixed_date_end || '',
      cid_path: props.defaultCondition?.cid_path || ''
    })

    function formatter() {
      condition.report_title = condition.report_title.replace(/^\s*|\s*$/g, '')
    }

    const dateRangeOptionsList = {
      month: [
        {
          dateRangeTitle: $t('$dashboard_shopCategory_11'),
          value: 'last3m'
        },
        {
          dateRangeTitle: $t('$dashboard_shopCategory_12'),
          value: 'last6m'
        },
        {
          dateRangeTitle: $t('$dashboard_shopCategory_13'),
          value: 'last13m'
        }
      ],
      week: [
        {
          dateRangeTitle: $t('$dashboard_shopCategory_14'),
          value: 'last8w'
        },
        {
          dateRangeTitle: $t('$dashboard_shopCategory_15'),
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
        if (
          dateRangeOptions.value
            .map((item) => item.value)
            .includes(props.defaultCondition.date_range)
        ) {
          condition.date_range = props.defaultCondition.date_range
        } else {
          condition.date_range = dateRangeOptions.value[0].value
        }
      },
      {
        immediate: true
      }
    )

    watch([() => shopOptionsList.value, () => condition.market], () => {
      shopOptions.value = shopOptionsList.value[condition.market]

      if (
        shopOptions.value
          .map((item) => item.platform_shop_code)
          .includes(props.defaultCondition.platform_shop_code)
      ) {
        condition.platform_shop_code = props.defaultCondition.platform_shop_code
      } else {
        condition.platform_shop_code = shopOptions.value[0].platform_shop_code
      }
    })

    async function initOptions() {
      const res = await getNoticeShopList()
      if (res.data.code === 20000) {
        shopOptionsList.value = res.data.data
        if (shopOptionsList.value.rakuten.length === 0) {
          shopOptionsList.value.rakuten = [
            {
              platform_shop_code: '',
              shop_title: $t('$dashboard_shopCategory_16')
            }
          ]
        }
        if (shopOptionsList.value.yahoo.length === 0) {
          shopOptionsList.value.yahoo = [
            {
              platform_shop_code: '',
              shop_title: $t('$dashboard_shopCategory_16')
            }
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
