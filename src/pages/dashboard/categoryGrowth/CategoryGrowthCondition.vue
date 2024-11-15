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
        <span class="condition-title">
          {{ $t('$dashboard_report_4') }}
        </span>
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

      <el-form-item :label="$t('$dashboard_month')">
        <el-select v-model="target_date" class="condition-select">
          <el-option
            v-for="item in monthOption"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>

      <el-form-item :label="$t('$dashboard_month_compure')">
        <el-radio-group v-model="compare_type" class="ml-4">
          <el-radio label="yoy" size="large" class="condition-title">
            {{ $t('$dashboard_yoy') }}
          </el-radio>
          <el-radio label="mom" size="large" class="condition-title">
            {{ $t('$dashboard_mom') }}
          </el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item :label="$t('$dashboard_categoryGrowth_7')">
        <el-radio-group v-model="is_increased" class="ml-4">
          <el-radio label="1" size="large" class="condition-title">
            {{ $t('$dashboard_categoryGrowth_8') }}
          </el-radio>
          <el-radio label="0" size="large" class="condition-title">
            {{ $t('$dashboard_categoryGrowth_9') }}
          </el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item :label="$t('$dashboard_shopCategory_10')"></el-form-item>

      <el-form-item label="" label-width="0" prop="cid_path">
        <Category
          :cidPath="cid_path"
          :market="market"
          @callback="getCategory"
          ref="categoryRef"
          :showLastLevel="is_leaf * 1"
        ></Category>
      </el-form-item>

      <el-form-item :label="$t('$dashboard_categoryGrowth_10')">
        <el-radio-group v-model="is_leaf" class="ml-4">
          <el-radio label="0" size="large" class="condition-title">
            {{ $t('$dashboard_categoryGrowth_11', { value: level }) }}
          </el-radio>
          <el-radio label="1" size="large" class="condition-title">
            {{ $t('$dashboard_categoryGrowth_12') }}
          </el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item
        :label="$t('$dashboard_categoryGrowth_13')"
        prop="sales_start"
      >
        <el-input
          v-model.number="sales_start"
          :max="2 ** 31"
          @input="formatterNum('sales_start')"
          class="condition-input condition-input2"
        ></el-input>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import { reactive, toRefs, toRaw, ref, computed, watch } from 'vue'

import Category from '../compentent/category.vue'

import { getDateRange as getDateRangeApi } from '@/api/stat.js'
import { $t } from '@/boot/i18n'
import { getLocal } from '@/pages/shop/list/compare/compare'
import { maxNumber } from '@/util'
import { getMonthsInRange } from '@/util/date.js'

export default {
  name: 'ShopCategoryCondition',
  components: { Category },

  props: ['defaultCondition', 'emptyReport', 'reportType'],
  setup(props, { emit }) {
    const initFlag = ref(false)

    const isEmpty = computed(
      () => Object.keys(props.defaultCondition).length === 0
    )
    const condition = reactive({
      market: isEmpty.value ? 'rakuten' : props.defaultCondition?.market,
      report_title: isEmpty.value
        ? '【' + $t('$dashboard_report_4') + '】'
        : props.defaultCondition?.report_title,
      cid_path: isEmpty.value ? '' : props.defaultCondition?.cid_path,
      target_date: isEmpty.value ? '' : props.defaultCondition?.target_date,
      compare_type: isEmpty.value
        ? 'mom'
        : props.defaultCondition?.compare_type,
      is_increased: isEmpty.value ? '1' : props.defaultCondition?.is_increased,
      is_leaf: isEmpty.value ? '1' : props.defaultCondition?.is_leaf,
      sales_start: isEmpty.value
        ? '10000'
        : props.defaultCondition?.sales_start === ''
        ? ''
        : Math.round((props.defaultCondition?.sales_start || 0) / 1000)
    })
    const state = reactive({
      ruleForm: {
        report_title: '',
        sales_start: '',
        market: '',
        cid_path: ''
      },
      formRef: null
    })
    const monthOption = ref([])
    const level = ref('二')
    const categoryRef = ref(null)
    const validatePass = (type) => {
      const validate = (rule, value, callback) => {
        if (type === 'name' && !condition.report_title) {
          callback(new Error($t('$dashboard_warning')))
        }
        if (type === 'market' && !condition.market) {
          callback(new Error($t('$warning_market')))
        }
        if (type === 'cid_path') {
          if (!condition.cid_path) {
            callback(new Error($t('$warning_category')))
          }
        }
        if (type === 'sales_start' && !maxNumber(condition.sales_start)) {
          callback(new Error($t('$warning_max')))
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
      sales_start: [
        {
          validator: validatePass('sales_start'),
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
    function getDateRange() {
      if (!localStorage.getItem(condition.market + 'shop-dateRange')) {
        getDateRangeApi({ market: condition.market || 'rakuten' }).then(
          (res) => {
            if (res.data.code === 20000) {
              const startMonth = new Date(res.data.data.startMonth)
              const endMonth = new Date(res.data.data.endMonth)
              monthOption.value = [
                { label: $t('$dashboard_pre_month'), value: '0000-00' }
              ]
              const arr = getMonthsInRange(startMonth, endMonth)
              arr.forEach((item) => {
                monthOption.value.push({ label: item, value: item })
              })

              if (!props.defaultCondition?.target_date) {
                condition.target_date = '0000-00'
              }
            }
          }
        )
      } else {
        const date = getLocal(condition.market + 'shop-dateRange')
        const startMonth = new Date(date.startMonth)
        const endMonth = new Date(date.endMonth)
        monthOption.value = [
          { label: $t('$dashboard_pre_month'), value: '0000-00' }
        ]
        const arr = getMonthsInRange(startMonth, endMonth)
        arr.forEach((item) => {
          monthOption.value.push({ label: item, value: item })
        })

        if (!props.defaultCondition?.target_date) {
          condition.target_date = '0000-00'
        }
      }
    }

    function formatter() {
      condition.report_title = condition.report_title.replace(/^\s*|\s*$/g, '')
    }

    function formatterNum(key) {
      condition[key] = (condition[key] + '').replace(/\D/g, '')
    }

    function initCondition() {
      if (
        props.defaultCondition.cid_path &&
        condition.cid_path !== props.defaultCondition.cid_path
      ) {
        condition.cid_path = ''
      }
    }

    async function init() {
      await getDateRange()
      setTimeout(() => {
        initCondition()
      }, 100)

      initFlag.value = true
    }

    init()

    function getCategory(cid) {
      condition.cid_path = cid
      const map = {
        1: $t('$one'),
        2: $t('$two'),
        3: $t('$three'),
        4: $t('$four'),
        5: $t('$five'),
        6: $t('$six'),
        7: $t('$seven')
      }
      level.value = map[categoryRef.value.categoryList.length]
    }

    watch(
      () => condition.market,
      () => {
        getDateRange()
        condition.target_date = '0000-00'
      }
    )

    return {
      condition: toRaw(condition),
      ...toRefs(condition),
      ...toRefs(state),
      formatter,

      formatterNum,
      getCategory,
      monthOption,
      level,
      categoryRef,
      rules
    }
  }
}
</script>
<style lang="scss" scoped>
:deep(.condition-input2) {
  width: 170px !important;
}
</style>
