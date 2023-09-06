<template>
  <div class="report-condition">
    <el-form
      class="shop-form"
      label-position="left"
      label-width="150px"
      :model="ruleForm"
      :rules="rules"
      ref="formRef"
    >
      <el-form-item :label="$t('$dashboard_report_type')">
        <span class="condition-title">
          {{ $t('$dashboard_report_' + reportType) }}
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

      <el-form-item :label="$t('$dashboard_shopCategory_10')"></el-form-item>

      <el-form-item label="" label-width="0" class="b-left-150" prop="cid_path">
        <Category
          :cidPath="cid_path"
          :market="market"
          @callback="getCategory"
        ></Category>
      </el-form-item>

      <el-form-item v-if="reportType === 5" prop="rate">
        <template #label>
          <span class="condition-title b-flex-start">
            <span>{{ $t('$dashboard_newItem_10') }}</span>
            <Tooltip
              :msg="$t('$dashboard_newItem_11')"
              class="condition-tooltip"
            ></Tooltip>
          </span>
        </template>
        <el-input
          v-model.number="rate"
          :max="2 ** 31"
          @input="formatterNum('rate')"
          class="condition-input condition-input2"
        ></el-input>
        %
      </el-form-item>

      <el-form-item prop="sales">
        <template #label>
          <span class="condition-title">
            <span class="height-label">
              {{ $t('$dashboard_newItem_12') + $t('$dashboard_newItem_13') }}
              <span class="question-mark"></span>
              <q-tooltip class="bg-pink text-black" max-width="300px">
                {{ $t('$dashboard_newItem_14') }}
              </q-tooltip>
            </span>
          </span>
        </template>
        <el-input
          v-model.number="last_7_sales_start"
          :max="2 ** 31"
          @input="formatterNum('last_7_sales_start')"
          class="condition-input condition-input2"
        ></el-input>
        〜
        <el-input
          v-model.number="last_7_sales_end"
          :max="2 ** 31"
          @input="formatterNum('last_7_sales_end')"
          class="condition-input condition-input2"
        ></el-input>
      </el-form-item>

      <el-form-item :label="$t('$dashboard_report_type')" prop="salesNum">
        <template #label>
          <span class="condition-title">
            <span class="b-flex-start">
              {{ $t('$dashboard_newItem_15') }}
              <Tooltip
                :msg="$t('$dashboard_newItem_16')"
                class="condition-tooltip"
              ></Tooltip>
            </span>
          </span>
        </template>
        <el-input
          v-model.number="price_start"
          :max="2 ** 31"
          @input="formatterNum('price_start')"
          class="condition-input condition-input2"
        ></el-input>
        〜
        <el-input
          v-model.number="price_end"
          :max="2 ** 31"
          @input="formatterNum('price_end')"
          class="condition-input condition-input2"
        ></el-input>
      </el-form-item>

      <!-- <el-form-item :label="$t('$dashboard_report_type')"></el-form-item> -->
    </el-form>
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition-title">
        {{ $t('$dashboard_report_' + reportType) }}
      </span>
    </p> -->
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_title') }}</span>
      <el-input
        v-model="report_title"
        @input="formatter(e)"
        class="condition-input"
        maxlength="50"
      ></el-input>
    </p> -->
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$market') }}</span>
      <el-select v-model="market" class="condition-select">
        <el-option label="Rakuten" value="rakuten"></el-option>
        <el-option label="Yahoo" value="yahoo"></el-option>
      </el-select>
    </p> -->

    <!-- <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_shopCategory_10') }}
      </span>
    </p> -->
    <!-- <Category
      :cidPath="cid_path"
      :market="market"
      @callback="getCategory"
    ></Category> -->

    <!-- <p class="condition" v-if="reportType === 5">
      <span class="condition-title">
        {{ $t('$dashboard_newItem_10') }}
        <Tooltip :msg="$t('$dashboard_newItem_11')"></Tooltip>
      </span>
      <el-input
        v-model.number="rate"
        :max="2 ** 31"
        @input="formatterNum('rate')"
        class="condition-input condition-input2"
      ></el-input>
      %
    </p> -->
    <!-- <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_newItem_12') }}
        <br />
        {{ $t('$dashboard_newItem_13') }}
        <Tooltip :msg="$t('$dashboard_newItem_14')"></Tooltip>
      </span>
      <el-input
        v-model.number="last_7_sales_start"
        :max="2 ** 31"
        @input="formatterNum('last_7_sales_start')"
        class="condition-input condition-input2"
      ></el-input>
      〜
      <el-input
        v-model.number="last_7_sales_end"
        :max="2 ** 31"
        @input="formatterNum('last_7_sales_end')"
        class="condition-input condition-input2"
      ></el-input>
    </p> -->
    <!-- <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_newItem_15') }}
        <Tooltip :msg="$t('$dashboard_newItem_16')"></Tooltip>
      </span>
      <el-input
        v-model.number="price_start"
        :max="2 ** 31"
        @input="formatterNum('price_start')"
        class="condition-input condition-input2"
      ></el-input>
      〜
      <el-input
        v-model.number="price_end"
        :max="2 ** 31"
        @input="formatterNum('price_end')"
        class="condition-input condition-input2"
      ></el-input>
    </p> -->
  </div>
</template>
<script>
import { reactive, toRefs, toRaw, ref, computed } from 'vue'

import { $t } from 'src/boot/i18n'
import { endIsBiggerThanStart, maxNumber } from 'src/util'

import { Tooltip } from 'src/components/index.js'

import Category from '../compentent/category.vue'
export default {
  name: 'ShopCategoryCondition',
  components: { Category, Tooltip },

  props: ['defaultCondition', 'reportType'],
  setup(props, { emit }) {
    const initFlag = ref(false)
    const isEmpty = computed(
      () => Object.keys(props.defaultCondition).length === 0
    )
    const condition = reactive({
      market: isEmpty.value ? 'rakuten' : props.defaultCondition?.market,
      report_title: isEmpty.value
        ? '【' + $t('$dashboard_report_' + props.reportType) + '】'
        : props.defaultCondition?.report_title,
      cid_path: isEmpty.value ? '' : props.defaultCondition?.cid_path,
      last_7_sales_start:
        isEmpty.value ||
        isNaN(parseFloat(props.defaultCondition?.last_7_sales_start))
          ? ''
          : Math.round(
              (props.defaultCondition?.last_7_sales_start || 0) / 1000
            ),
      last_7_sales_end:
        isEmpty.value ||
        isNaN(parseFloat(props.defaultCondition?.last_7_sales_end))
          ? ''
          : Math.round((props.defaultCondition?.last_7_sales_end || 0) / 1000),
      price_start: isEmpty.value ? '' : props.defaultCondition?.price_start,
      price_end: isEmpty.value ? '' : props.defaultCondition?.price_end,
      rate: isEmpty.value ? '100' : props.defaultCondition?.rate
    })
    const state = reactive({
      ruleForm: {
        report_title: '',
        market: '',
        last_7_sales_start: '',
        last_7_sales_end: '',
        price_start: '',
        price_end: ''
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
        if (type === 'cid_path') {
          if (!condition.cid_path) {
            callback(new Error($t('$warning_category')))
          }
        }
        if (type === 'rate') {
          if (condition.rate && condition.rate <= 100) {
            callback(new Error($t('$dashboard_warning8')))
          }
        }
        if (type === 'sales') {
          if (
            !maxNumber(condition.last_7_sales_start) ||
            !maxNumber(condition.last_7_sales_end)
          ) {
            callback(new Error($t('$warning_max')))
          }
          if (
            !endIsBiggerThanStart(
              condition.last_7_sales_start,
              condition.last_7_sales_end
            )
          ) {
            callback(new Error($t('$dashboard_warning1')))
          }
        }
        if (type === 'salesNum') {
          if (
            !maxNumber(condition.price_start) ||
            !maxNumber(condition.price_end)
          ) {
            callback(new Error($t('$warning_max')))
          }
          if (
            !endIsBiggerThanStart(condition.price_start, condition.price_end)
          ) {
            callback(new Error($t('$dashboard_warning1')))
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
      sales: [
        {
          validator: validatePass('sales'),
          trigger: 'blur'
        }
      ],
      rate: [
        {
          validator: validatePass('rate'),
          trigger: 'blur'
        }
      ],
      salesNum: [
        {
          validator: validatePass('salesNum'),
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
      ...toRefs(state),
      rules,
      formatter,

      formatterNum,
      getCategory
    }
  }
}
</script>
<style lang="scss" scoped>
:deep(.condition-input2) {
  width: 170px !important;
}

.question-mark {
  background: url('src/assets/img/question-mark.png') no-repeat;
  cursor: pointer;
  display: inline-block;
  height: 22px;
  margin: 0 -4px;
  vertical-align: middle;
  width: 19px;
}

.height-label {
  display: inline-block;
  line-height: 18px;
}
</style>
