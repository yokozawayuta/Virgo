<template>
  <div class="condition">
    <div class="q-mt-md">
      <p>
        <q-icon name="fas fa-calendar-alt"></q-icon>
        {{ $t('$condition9') }}
      </p>
      <DateRange
        :vertical="true"
        v-model:startMonth="condition.date_start"
        v-model:endMonth="condition.date_end"
        :monthArr="monthOption"
      />
    </div>
    <div class="q-mt-md">
      <p>
        <q-icon name="fas fa-calendar-alt"></q-icon>
        {{ $t('$compareDateRange2') }}
      </p>
      <DateRange
        :vertical="true"
        v-model:startMonth="condition.compare_date_start"
        v-model:endMonth="condition.compare_date_end"
        :monthArr="monthOption"
      />
    </div>
    <div class="q-mt-md">
      <p>
        <q-icon name="fas fa-th"></q-icon>
        {{ $t('$condition4') }}
      </p>
      <div class="b-flex b-space-between">
        <NButton colorType="white" class="btn" @click="showCategoryDialog">
          {{ $t('$category_add') }}
        </NButton>
        <NButton colorType="white" class="btn" @click="delNoticeCategoryFunc">
          {{ $t('$category_del') }}
        </NButton>
      </div>

      <div v-for="market in MARKETARR" :key="market" class="q-mt-md">
        <div v-if="noticeCategory[market]?.length > 0">
          <p>
            {{ market.replace(market[0], market[0].toUpperCase()) }}({{
              noticeCategory[market].length
            }})
          </p>
          <div class="category-bg">
            <div>
              <el-checkbox-group v-model="deleteCategory">
                <el-checkbox
                  v-for="detail in noticeCategory[market]"
                  :key="detail.cid_path"
                  :label="detail.cid_path"
                >
                  {{ detail.cid_name }}
                  <InfoTooltip
                    :msg="geneCategoryLabel(detail.category_all)"
                  ></InfoTooltip>
                </el-checkbox>
              </el-checkbox-group>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="q-mt-md">
      <p>{{ $t('$condition10') }}</p>
      <div class="b-flex b-align-center">
        <el-select
          v-model="condition.maker_title"
          filterable
          remote
          :remote-method="remoteMaker"
          :loading="makerLoading"
          clearable
          @clear="clearMakerValue"
          placeholder=" "
          @visible-change="clearOption"
          @change="addMakerId"
        >
          <el-option
            v-for="item in makerOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
            <div v-html="item.inner"></div>
          </el-option>
        </el-select>
        <div v-if="makerLoading" class="b-flex b-align-center">
          <div class="loaderWrapper-inline">
            <div class="loader-inline" style="width: 15px; height: 15px"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="q-mt-md">
      <p>{{ $t('$condition12') }}</p>
      <el-input
        v-model="condition.price_start"
        type="number"
        @change="clearPrice('price_start')"
        @blur="clearPrice('price_start')"
      ></el-input>
      <p>〜</p>
      <el-input
        v-model="condition.price_end"
        type="number"
        @change="clearPrice('price_end')"
        @blur="clearPrice('price_end')"
      ></el-input>
      <div class="errorMsg" v-if="!passValidate">{{ $t('$condition34') }}</div>
    </div>

    <!--  算法权限，后端返回 选项值？ -->
    <div class="q-mt-md" v-for="cal in calculationOptions" :key="cal.market">
      <p>
        {{ cal.market.replace(cal.market[0], cal.market[0].toUpperCase())
        }}{{ $t('$condition25') }}
      </p>
      <el-radio-group
        v-model="condition[cal.market.slice(0, 1) + '_calculation']"
      >
        <el-radio
          :label="item.value"
          v-for="item in cal.list"
          :key="item.value"
        >
          {{ item.label }}
        </el-radio>
      </el-radio-group>
      <p>{{ cal.tooltip }}</p>
    </div>
  </div>

  <CategoryDialog
    v-model="showDialog"
    @saveFinish="saveFinish"
    :oriCheckedItem="oriCheckedItem"
  ></CategoryDialog>
</template>
<script>
import { toRefs, reactive, computed, onMounted, watch } from 'vue'
import { useStore } from 'vuex'

import CategoryDialog from './CategoryDialog'
import InfoTooltip from './InfoTooltip'
import { useCalculation } from './useCalculation'
import { useMaker } from './useMaker.js'

import {
  getNoticeCategory,
  getMonthRange,
  setNoticeCategory
} from '@/api/statAll.js'
import DateRange from '@/components/DateRange'
import NButton from '@/components/NButton'
import store from '@/store/index.js'
import { maxNumber } from '@/util'
import { getMonthsInRange } from '@/util/date.js'

export default {
  name: 'LeftCondition',
  components: {
    DateRange,
    CategoryDialog,
    NButton,
    InfoTooltip
  },

  props: {
    modelValue: {}
  },

  setup(props, { emit }) {
    const state = reactive({
      monthOption: [],
      conditionFinish: false,
      showDialog: false,
      oriCheckedItem: [],
      noticeCategory: [],
      deleteCategory: []
    })
    const condition = computed({
      get: () => props.modelValue,
      set: (newVal) => {
        emit('update:modelValue', newVal)
      }
    })

    const MARKETARR = ['rakuten', 'yahoo', 'amazon']

    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }

    // maker

    const {
      clearMakerValue,
      clearOption,
      remoteMaker,
      makerLoading,
      makerOptions
    } = useMaker(condition)

    const { calculationOptions, getCalculationMapList } =
      useCalculation(condition)

    function clearPrice(key) {
      if ((condition.value[key] || '').trim() === '') {
        delete condition.value[key]
      } else {
        condition.value[key] = condition.value[key].replace(/^(0+)|[^\d]+/g, '')
      }
    }

    const passValidate = computed(() => {
      if (
        (![undefined, ''].includes(condition.value.price_start) &&
          !(condition.value.price_start + '').match(/^(-)?\d+(\.\d+)?$/g)) ||
        !maxNumber([condition.value.price_start])
      ) {
        return false
      }
      if (
        (![undefined, ''].includes(condition.value.price_end) &&
          !(condition.value.price_end + '').match(/^(-)?\d+(\.\d+)?$/g)) ||
        !maxNumber([condition.value.price_end])
      ) {
        return false
      }

      if (
        ![undefined, ''].includes(condition.value.price_start) &&
        ![undefined, ''].includes(condition.value.price_end)
      ) {
        if (condition.value.price_start * 1 > condition.value.price_end * 1) {
          return false
        } else {
          return true
        }
      } else {
        return true
      }
    })

    async function getDateRange() {
      const res = await getMonthRange()

      const { startMonth, endMonth } = res.data.data.date
      if (startMonth === '' || endMonth === '') {
        state.monthOption = []
      } else {
        state.monthOption = getMonthsInRange(startMonth, endMonth)
      }
      const length = state.monthOption.length
      if (length >= 2) {
        condition.value.date_start = state.monthOption[length - 1]
        condition.value.date_end = state.monthOption[length - 1]
        condition.value.compare_date_start = state.monthOption[length - 2]
        condition.value.compare_date_end = state.monthOption[length - 2]
      } else if (length >= 1) {
        condition.value.date_start = state.monthOption[length - 1]
        condition.value.date_end = state.monthOption[length - 1]
        condition.value.compare_date_start = state.monthOption[length - 1]
        condition.value.compare_date_end = state.monthOption[length - 1]
      } else {
        condition.value.date_start = ''
        condition.value.date_end = ''
        condition.value.compare_date_start = ''
        condition.value.compare_date_end = ''
      }
    }

    function showCategoryDialog() {
      state.showDialog = true
    }

    function getNoticeCategoryFunc() {
      getNoticeCategory().then((res) => {
        if (res.data.code === 20000) {
          state.noticeCategory = res.data.data.list
          state.oriCheckedItem = []
          MARKETARR.forEach((market) => {
            state.noticeCategory[market]?.forEach((cid) => {
              state.oriCheckedItem.push(cid.cid_path)
            })
          })
        }
      })
    }

    async function saveFinish() {
      getNoticeCategoryFunc()
      await getDateRange()
      emit('search')
    }

    function delNoticeCategoryFunc() {
      if (state.deleteCategory.length === 0) {
        return
      }
      setNoticeCategory({
        del_category: state.deleteCategory
      }).then(async (res) => {
        state.deleteCategory = []
        getNoticeCategoryFunc()
        await getDateRange()
        emit('search')
      })
    }

    function geneCategoryLabel(arr) {
      let result = ''
      arr.forEach((cate, index) => {
        if (index > 0) {
          result += ' > '
        }
        result += cate.cid_name
      })
      return result
    }

    function addMakerId() {
      if (condition.value.maker_title && makerOptions.value.length > 0) {
        const target = makerOptions.value.filter(
          (makerOption) => makerOption.value === condition.value.maker_title
        )
        condition.value.maker_id = target[0].id
      }
    }

    const langStore = useStore()
    watch(
      () => langStore.state.lang.language,
      () => {
        console.log('getCalculationMapList')
        getCalculationMapList()
      }
    )

    onMounted(async () => {
      getNoticeCategoryFunc()
      await getDateRange()
      emit('initFinish')
    })

    return {
      ...toRefs(state),
      condition,

      remoteMaker,
      clearMakerValue,
      clearOption,
      makerLoading,
      makerOptions,

      calculationOptions,

      clearPrice,

      passValidate,

      getAllAuth,
      showCategoryDialog,
      getNoticeCategoryFunc,
      MARKETARR,
      delNoticeCategoryFunc,
      geneCategoryLabel,
      saveFinish,
      addMakerId
    }
  }
}
</script>
<style lang="scss" scoped>
.condition {
  background: white;
  border: 0 solid transparent;
  border-radius: 4px;
  box-shadow: 0 4px 8px rgb(0 0 0 / 20%);
  box-shadow: 0 4px 8px rgb(0 0 0 / 20%);
  margin-bottom: 20px;
  padding: 15px;
  width: 100%;

  div p {
    align-items: center;
    display: flex;
  }

  p {
    color: #333;
    font-size: 14px;
    font-weight: bold;
    margin-bottom: 0;
  }

  :deep(.el-select) {
    width: 100%;
  }

  :deep(.el-input__wrapper) {
    border-radius: 4px;
  }
}

.errorMsg {
  text-align: center;
}
.category-bg {
  background-color: #fafafa;
  border: solid 1px #eee;
  border-radius: 4px;
  box-shadow: 0 0 4px rgba(0, 0, 0, 0.08) inset;
  margin: 0 10px;
  padding: 5px;
}

:deep(.category-bg .el-checkbox__label) {
  line-height: 22px;
}
:deep(.category-bg .el-checkbox) {
  white-space: normal;
  height: unset;
}
</style>
