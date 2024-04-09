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
        <el-form-item :label="$t('$shop_detail_37')" prop="date">
          <DateRange
            v-model:startMonth="dateStart"
            v-model:endMonth="dateEnd"
            :monthArr="monthOption"
            :needError="false"
          />
        </el-form-item>
        <el-form-item :label="$t('$shop_detail_47')">
          <el-radio-group v-model="level">
            <el-radio
              v-for="item in levelOptions"
              :key="item.value"
              :label="item.value"
            >
              {{ item.label }}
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
      <Pie
        :data="data"
        @search="chartSearch"
        v-if="searchLevel <= 3"
        @download="handleDownload"
        v-loading2="loading"
      ></Pie>
      <CategoryTable
        :data="data"
        :searchLevel="searchLevel"
        v-else
        @download="handleDownload"
        v-loading2="loading"
      ></CategoryTable>
    </ResultFrame>
  </div>
</template>
<script>
// ショップ分析詳細 => ジャンル分析
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'lodash'

import { getCategorySales, SHOP_URL } from 'src/api/shop'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { dateIsSameOrBefore } from 'src/util'
import { getMonthsInRange } from 'src/util/date.js'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import DateRange from 'src/components/DateRange'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'

import { getLocal } from '../../list/compare/compare'
import CategoryTable from './CategoryTable'
import Pie from './Pie'

export default {
  name: 'Index',
  components: {
    Pie,
    NButton,
    DateRange,
    ConditionFrame,
    ResultFrame,
    CategoryTable
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      data: {},
      levelOptions: [
        {
          value: 1,
          label: $t('$shop_detail_48')
        },
        {
          value: 2,
          label: $t('$shop_detail_49')
        },
        {
          value: 3,
          label: $t('$shop_detail_50')
        },
        {
          value: 4,
          label: $t('$shop_detail_51')
        },
        {
          value: 5,
          label: $t('$shop_detail_52')
        },
        {
          value: 'leaf',
          label: $t('$shop_detail_53')
        }
      ],
      dateStart: '',
      dateEnd: '',
      level: 1,
      market: route.query?.Cpage || 'rakuten',
      searchLevel: 1,
      cidPath: '',
      ruleForm: {
        dateStart: '',
        dateEnd: ''
      },
      formRef: null,
      loading: false
    })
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

    const submitForm = debounce(async () => {
      if (state.formRef) {
        try {
          await state.formRef.validate()
          store.commit('item/setShopCategoryMonthTime', [
            state.dateStart,
            state.dateEnd
          ])
          clickSearch()
        } catch (error) {}
      }
    }, 1000)

    let mixParams = {}
    function setMixParams(params) {
      mixParams = {
        market: state.market,
        platform_shop_code: decodeURIComponent(route.query?.platform_shop_code),
        date_start: state.dateStart,
        date_end: state.dateEnd,
        cid_level: state.level,
        need_fill_category_level: true
      }
    }

    function search(params) {
      state.searchLevel = params.cid_level
      state.loading = true
      getCategorySales(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
          }
        })
        .catch(() => {})
        .finally(() => {
          state.loading = false
        })
    }

    function clickSearch() {
      state.cidPath = ''
      setMixParams()
      const params = {
        ...mixParams
      }
      search(params)
    }

    function chartSearch(cidPath) {
      state.level = state.level + 1
      if (state.level === 6) {
        state.level = 'leaf'
      }
      state.cidPath = cidPath
      setMixParams()
      const params = {
        ...mixParams,
        cid_path: cidPath
      }
      search(params)
    }

    onMounted(() => {
      if (store.getters['item/getShopCategoryMonthTime'].length > 0) {
        const [startMonth, endMonth] =
          store.getters['item/getShopCategoryMonthTime']
        state.dateStart = startMonth
        state.dateEnd = endMonth
      }
      clickSearch()
    })

    function geneMonthOption() {
      // const now = new Date()
      // const last14Month = new Date()
      // last14Month.setMonth(last14Month.getMonth() - 13)
      // state.monthOption = getMonthsInRange(last14Month, now)
      const monthRange = getLocal(state.market + 'shop-dateRange').monthRange
      state.monthOption = getMonthsInRange(monthRange.start, monthRange.end)
      state.dateStart = state.monthOption[state.monthOption.length - 2]
      state.dateEnd = state.monthOption[state.monthOption.length - 2]
    }
    geneMonthOption()

    function handleDownload(type) {
      const params = {
        ...mixParams,
        dl_type: type
      }
      NDownLoad(params, SHOP_URL.CATEGORYSALES, type)
    }

    return {
      ...toRefs(state),
      clickSearch,
      chartSearch,
      handleDownload,
      rules,
      submitForm
    }
  }
}
</script>

<style scoped lang="scss">
:deep(.el-radio) {
  margin-right: 2px;
}
</style>
