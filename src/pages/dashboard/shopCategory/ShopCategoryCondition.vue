<template>
  <div class="report-condition">
    <el-form
      class="shop-form"
      label-position="left"
      label-width="120px"
      :model="ruleForm"
      :rules="rules"
      ref="formRef"
    >
      <el-form-item :label="$t('$dashboard_report_type')">
        <span class="condition-title1">{{ $t('$dashboard_report_1') }}</span>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_report_title')" prop="name">
        <el-input
          v-model="report_title"
          @input="formatter(e)"
          class="condition-input"
          maxlength="50"
        ></el-input>
      </el-form-item>
      <el-form-item :label="$t('$market')" prop="market">
        <el-select v-model="market" class="condition-select">
          <el-option label="Rakuten" value="rakuten"></el-option>
          <el-option label="Yahoo" value="yahoo"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_shopCategory_5')" prop="shop">
        <el-select v-model="platform_shop_code" class="condition-select">
          <el-option
            v-for="shop in shopOptions"
            :label="shop.shop_title"
            :value="shop.platform_shop_code"
            :key="shop.platform_shop_code"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_shopCategory_6')" prop="date_range">
        <el-select v-model="date_range" class="condition-select">
          <el-option
            v-for="dateRange in dateRangeOptions"
            :label="dateRange.dateRangeTitle"
            :value="dateRange.value"
            :key="dateRange.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item
        label=""
        label-width="0px"
        v-if="date_range === 'fixed_date'"
      >
        <WeekPicker
          v-model:dateStart="fixed_date_start"
          v-model:dateEnd="fixed_date_end"
        ></WeekPicker>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_shopCategory_7')">
        <el-radio-group v-model="date_type">
          <el-radio label="month">
            {{ $t('$dashboard_shopCategory_8') }}
          </el-radio>
          <el-radio label="week">
            {{ $t('$dashboard_shopCategory_9') }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_shopCategory_10')"></el-form-item>
      <el-form-item label="" label-width="0px" prop="cid_path">
        <Category
          :cidPath="cid_path"
          :market="market"
          @callback="getCategory"
        ></Category>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import { reactive, toRefs, toRaw, ref, watch } from 'vue'

import { getNoticeShopList } from 'src/api/dashboard.js'
import { $t } from 'src/boot/i18n'
import { dateIsSameOrBefore, weekIsNotFuture } from 'src/util'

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
    const state = reactive({
      ruleForm: {
        report_title: ''
      },
      formRef: null
    })
    const validatePass = (type) => {
      const validate = (rule, value, callback) => {
        if (type === 'name' && !condition.report_title) {
          callback(new Error($t('$dashboard_warning')))
        }
        if (type === 'market' && !condition.market) {
          callback(new Error($t('$warning_market')))
        }
        if (type === 'shopName' && !condition.platform_shop_code) {
          callback(new Error($t('$warning_shop')))
        }
        if (type === 'date_range') {
          if (!condition.date_range) {
            callback(new Error($t('$warning_date')))
          }
          if (
            condition.date_type === 'week' &&
            condition.date_range === 'fixed_date'
          ) {
            if (
              !dateIsSameOrBefore(
                condition.fixed_date_start,
                condition.fixed_date_end
              )
            ) {
              callback(new Error($t('$compare_info7')))
            }
            if (
              !weekChange(
                condition.fixed_date_start,
                condition.fixed_date_end,
                14
              )
            ) {
              callback(new Error($t('$dashboard_warning5')))
            }
            if (
              !weekIsNotFuture(
                condition.fixed_date_start,
                condition.fixed_date_end
              )
            ) {
              callback(new Error($t('$dashboard_warning7')))
            }
          }
        }
        if (type === 'cid_path') {
          if (!condition.cid_path) {
            callback(new Error($t('$warning_category')))
          }
        }
        callback()
      }
      return validate
    }
    const rules = reactive({
      name: [
        {
          validator: validatePass('name'),
          trigger: 'blur'
        }
      ],
      market: [
        {
          validator: validatePass('market'),
          trigger: 'blur'
        }
      ],
      shopName: [
        {
          validator: validatePass('shopName'),
          trigger: 'blur'
        }
      ],
      date_range: [
        {
          validator: validatePass('date_range'),
          trigger: 'blur'
        }
      ],
      cid_path: [
        {
          validator: validatePass('cid_path'),
          trigger: 'blur'
        }
      ]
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
    function weekChange(dateStart, dateEnd, weekDay) {
      let diff = 0
      if (dateEnd.substring(0, 4) === dateStart.substring(0, 4)) {
        diff = dateEnd - dateStart + 1
      } else if (dateEnd.substring(0, 4) - dateStart.substring(0, 4) === 1) {
        const { week } = getYearWeek(dateStart.substring(0, 4) + '-12-31')
        diff =
          week - dateStart.substring(4, 6) + dateEnd.substring(4, 6) * 1 + 1
      } else {
        return false
      }
      console.log(diff)
      if (diff > weekDay) {
        return false
      } else {
        return true
      }
    }
    function getYearWeek(dateString) {
      const da = dateString // 日期格式2015-12-30
      // 当前日期
      const date1 = new Date(
        da.substring(0, 4),
        parseInt(da.substring(5, 7)) - 1,
        da.substring(8, 10)
      )
      // 1月1号
      const date2 = new Date(da.substring(0, 4), 0, 1)
      // 获取1月1号星期（以周一为第一天，0周一~6周日）
      let dateWeekNum = date2.getDay() - 1
      if (dateWeekNum < 0) {
        dateWeekNum = 6
      }
      if (dateWeekNum < 4) {
        // 前移日期
        date2.setDate(date2.getDate() - dateWeekNum)
      } else {
        // 后移日期
        date2.setDate(date2.getDate() + 7 - dateWeekNum)
      }
      const d = Math.round((date1.valueOf() - date2.valueOf()) / 86400000)
      if (d < 0) {
        const date3 = date1.getFullYear() - 1 + '-12-31'
        return getYearWeek(date3)
      } else {
        // 得到年数周数
        const year = date1.getFullYear()
        const week = Math.ceil((d + 1) / 7)
        return { year, week }
      }
    }

    return {
      condition: toRaw(condition),
      ...toRefs(condition),
      ...toRefs(state),
      rules,
      formatter,
      dateRangeOptions,
      shopOptions,
      getCategory
    }
  }
}
</script>
