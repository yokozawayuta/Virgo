<template>
  <div class="report-condition">
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition-title">
        {{ $t('$dashboard_report_4') }}
      </span>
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
      <span class="condition-title">{{ $t('$dashboard_month') }}</span>
      <el-select v-model="target_date" class="condition-select">
        <el-option
          v-for="item in monthOption"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_month_compure') }}</span>
      <el-radio-group v-model="compare_type" class="ml-4">
        <el-radio label="yoy" size="large" class="condition-title">
          {{ $t('$dashboard_yoy') }}
        </el-radio>
        <el-radio label="mom" size="large" class="condition-title">
          {{ $t('$dashboard_mom') }}
        </el-radio>
      </el-radio-group>
    </p>

    <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_categoryGrowth_7') }}
      </span>
      <el-radio-group v-model="is_increased" class="ml-4">
        <el-radio label="1" size="large" class="condition-title">
          {{ $t('$dashboard_categoryGrowth_8') }}
        </el-radio>
        <el-radio label="0" size="large" class="condition-title">
          {{ $t('$dashboard_categoryGrowth_9') }}
        </el-radio>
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
      ref="categoryRef"
      :showLastLevel="is_leaf * 1"
    ></Category>

    <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_categoryGrowth_10') }}
      </span>
      <el-radio-group v-model="is_leaf" class="ml-4">
        <el-radio label="0" size="large" class="condition-title">
          {{ $t('$dashboard_categoryGrowth_11', { value: level }) }}
        </el-radio>
        <el-radio label="1" size="large" class="condition-title">
          {{ $t('$dashboard_categoryGrowth_12') }}
        </el-radio>
      </el-radio-group>
    </p>

    <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_categoryGrowth_13') }}
      </span>
      <el-input
        v-model.number="sales_start"
        :max="2 ** 31"
        @input="formatterNum('sales_start')"
        class="condition-input condition-input2"
      ></el-input>
    </p>
  </div>
</template>
<script>
import { reactive, toRefs, toRaw, ref, computed, watch } from 'vue'

import { getDateRange as getDateRangeApi } from 'src/api/stat.js'
import { $t } from 'src/boot/i18n'
import { getMonthsInRange } from 'src/util/date.js'

import Category from '../compentent/category.vue'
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
      sales_start:
        isEmpty.value || isNaN(parseFloat(props.defaultCondition?.sales_start))
          ? '10000'
          : Math.round((props.defaultCondition?.sales_start || 0) / 1000)
    })

    const monthOption = ref([])
    const level = ref('二')
    const categoryRef = ref(null)

    function getDateRange() {
      getDateRangeApi({ market: condition.market || 'rakuten' }).then((res) => {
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
      })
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
        1: '一',
        2: '二',
        3: '三',
        4: '四',
        5: '五',
        6: '六',
        7: '七'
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
      formatter,

      formatterNum,
      getCategory,
      monthOption,
      level,
      categoryRef
    }
  }
}
</script>
<style lang="scss" scoped>
:deep(.condition-input2) {
  width: 170px !important;
}
</style>
