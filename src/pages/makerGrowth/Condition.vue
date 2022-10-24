<template>
  <div>
    <ConditionFrame>
      <div v-loading="loading">
        <el-row justify="center" :gutter="20">
          <el-col :span="4" class="borderRight">
            <div class="label">{{ $t('$market') }}</div>
            <el-select v-model="market" @change="initCondition(true)">
              <el-option
                v-for="item in marketOption"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>

            <div class="label">{{ $t('$maker') }}</div>
            <el-select
              v-model="maker"
              :class="[makerOption.length === 0 ? 'placeholder' : '']"
              :placeholder="
                makerOption.length === 0 ? $t('$pleaseAddMaker') : $t('$pleaseChoose')
              "
            >
              <el-option
                v-for="item in makerOption"
                :key="item.value"
                :label="item.label"
                :value="item.value"
                @click="handleClick(item.label)"
              />
              <div class="addBtn">
                <NormalBtn
                  iconLeft="fas fa-plus"
                  :label="$t('$addMaker')"
                  class="blueBtn"
                  @click="addMaker"
                  :disabled="
                    managerAuth !== 'manager' && makerOption.length >= makerLimit
                  "
                ></NormalBtn>
              </div>

              <template v-slot:empty>
                <div class="addBtn">
                  <NormalBtn
                    iconLeft="fas fa-plus"
                    :label="$t('$addMaker')"
                    class="blueBtn"
                    @click="addMaker"
                  ></NormalBtn>
                </div>
              </template>
            </el-select>
          </el-col>

          <el-col :span="4" class="borderRight">
            <div class="label">{{ $t('$category') }}</div>
            <Category
              :market="market"
              :amazontree="amazontree"
              :getCategoryApi="getChildCategories"
              v-model="category"
              ref="categoryRef"
            />
            <template v-if="market === 'amazon'">
              <div class="label">{{ $t('$amazonType') }}</div>
              <el-select v-model="calculation">
                <el-option
                  v-for="item in calculationOption"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
              <div class="label" v-if="amazontreeShow">{{ $t('$amazontree') }}</div>
              <el-select
                v-model="amazontree"
                @change="initCondition(true)"
                v-if="amazontreeShow"
              >
                <el-option
                  v-for="item in amazontreeOption"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </el-col>

          <el-col :span="4" class="borderRight">
            <div class="label">{{ $t('$dateRange1') }}</div>
            <DateRange
              :vertical="true"
              v-model:startMonth="beforeDate.startMonth"
              v-model:endMonth="beforeDate.endMonth"
              @validate="handleValidate"
              :monthArr="monthArr"
              ref="beforeDateRef"
            />
          </el-col>

          <el-col :span="4" class="borderRight">
            <div class="label">{{ $t('$dateRange2') }}</div>
            <DateRange
              :vertical="true"
              v-model:startMonth="afterDate.startMonth"
              v-model:endMonth="afterDate.endMonth"
              @validate="handleValidate"
              :monthArr="monthArr"
              ref="afterDateRef"
            />
          </el-col>

          <el-col :span="4">
            <div class="label">{{ $t('$maxItems') }}</div>
            <el-select v-model="maxItems">
              <el-option
                v-for="item in maxItemsOption"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
            <div class="label">{{ $t('$showLevel') }}</div>
            <div class="choiceGroup">
              <el-checkbox v-model="isShowLevel">
                {{ $t('$showLevel1') }}
              </el-checkbox>
              <el-radio-group v-model="showLevelNum" class="ml-4">
                <el-radio :label="2" :disabled="!isShowLevel">{{
                  $t('$show2Level')
                }}</el-radio>
                <el-radio :label="3" :disabled="!isShowLevel">{{
                  $t('$show3Level')
                }}</el-radio>
              </el-radio-group>
            </div>
          </el-col>
        </el-row>
        <el-row justify="center" class="q-mt-md">
          <div>
            <NormalBtn
              :label="$t('$search')"
              class="blueBtn searchBtn"
              @click="emitSearch"
              :disabled="!validate"
            ></NormalBtn>
          </div>
        </el-row>
      </div>
    </ConditionFrame>
  </div>

  <!-- 弹框部分 -->
  <AddMaker
    v-if="dialogVisible"
    v-model="dialogVisible"
    :makers="makerOption"
    @updateMaker="handleUpdateMaker"
    :market="market"
    :auth="managerAuth"
    :makerLimit="makerLimit"
  ></AddMaker>
</template>

<script>
import { defineComponent, reactive, toRefs, nextTick, watch } from 'vue'
import ConditionFrame from 'src/components/ConditionFrame'
import NormalBtn from 'src/components/NormalBtn'
import DateRange from 'src/components/DateRange'
import Category from 'src/components/Category'
import AddMaker from './AddMaker'
import { getChildCategories, getInitCondition } from 'src/api/makerGrowth.js'
import { $t } from 'boot/i18n.js'
export default defineComponent({
  name: 'Condition',
  components: {
    ConditionFrame,
    NormalBtn,
    DateRange,
    Category,
    AddMaker
  },
  emits: ['search'],
  setup(props, { emit }) {
    const condition = reactive({
      market: '',
      maker: '',
      mkname: '',
      maxItems: 100,
      isShowLevel: false,
      showLevelNum: 2,
      amazontreeShow: '',
      amazontree: '',
      calculation: '',
      category: {},
      beforeDate: {
        startMonth: '',
        endMonth: ''
      },
      afterDate: {
        startMonth: '',
        endMonth: ''
      }
    })
    const options = reactive({
      marketOption: [],
      makerOption: [],
      maxItemsOption: [
        {
          label: 100,
          value: 100
        },
        {
          label: 50,
          value: 50
        },
        {
          label: 20,
          value: 20
        }
      ],
      calculationOption: [],

      amazontreeOption: [
        {
          label: $t('$amazonCategoryType'),
          value: 1
        },
        {
          label: $t('$amazonCategoryType2'),
          value: 0
        }
      ],
      monthArr: []
    })

    const state = reactive({
      dialogVisible: false,
      validate: true,
      beforeDateRef: null,
      afterDateRef: null,
      categoryRef: null,
      loading: false,
      managerAuth: '',
      makerLimit: 0
    })
    function addMaker() {
      state.dialogVisible = true
    }

    function handleValidate() {
      state.validate = true
      if (state.beforeDateRef && !state.beforeDateRef.passValidate) {
        state.validate = false
      }
      if (state.afterDateRef && !state.afterDateRef.passValidate) {
        state.validate = false
      }

      if (condition.market === '') {
        state.validate = false
      }
      if (condition.maker === '') {
        state.validate = false
      }
      if (condition.mkname === '') {
        state.validate = false
      }
      if (condition.market === '') {
        state.validate = false
      }
      if (
        condition.market === 'amazon' &&
        (condition.amazontree === '' || condition.calculation === '')
      ) {
        state.validate = false
      }
      if (
        condition.beforeDate.startMonth === '' ||
        condition.beforeDate.endMonth === ''
      ) {
        state.validate = false
      }
      if (condition.afterDate.startMonth === '' || condition.afterDate.endMonth === '') {
        state.validate = false
      }
      if (Object.keys(condition.category).length === 0) {
        state.validate = false
      }
    }

    function handleUpdateMaker(newMakerArr) {
      options.makerOption = newMakerArr
      if (!condition.maker && newMakerArr.length > 0) {
        condition.maker = options.makerOption[0].value
        condition.mkname = options.makerOption[0].label
      }
      if (newMakerArr.length === 0) {
        condition.maker = ''
        condition.mkname = ''
      }
      let exist = false
      options.marketOption.forEach((item) => {
        if (item.value === condition.maker) {
          exist = true
        }
      })
      if (!exist) {
        condition.maker = options.makerOption[0].value
        condition.mkname = options.makerOption[0].label
      }
    }

    function initCondition(onlyMonth = false) {
      state.loading = true
      const params = {
        market: condition.market,
        amazontree: condition.amazontree === '' ? 0 : condition.amazontree
      }

      function geneMakerOption(maker) {
        const result = []
        maker.forEach((item) => {
          const obj = {
            label: item.makernm,
            value: item.makercd
          }
          result.push(obj)
        })

        options.makerOption = result
        if (options.makerOption.length > 0) {
          condition.maker = options.makerOption[0].value
          condition.mkname = options.makerOption[0].label
        } else {
          condition.maker = ''
        }
      }

      function geneMonthArr(month) {
        options.monthArr = month
        if (
          !month.includes(condition.beforeDate.startMonth) ||
          !month.includes(condition.beforeDate.endMonth) ||
          !month.includes(condition.afterDate.startMonth) ||
          !month.includes(condition.afterDate.endMonth)
        ) {
          if (month.length === 0) {
            condition.beforeDate.startMonth = ''
            condition.beforeDate.endMonth = ''
            condition.afterDate.startMonth = ''
            condition.afterDate.endMonth = ''
          } else if (month.length < 2) {
            condition.beforeDate.startMonth = month[month.length - 1]
            condition.beforeDate.endMonth = month[month.length - 1]
            condition.afterDate.startMonth = month[month.length - 1]
            condition.afterDate.endMonth = month[month.length - 1]
          } else if (month.length >= 2 && month.length < 6) {
            condition.beforeDate.startMonth = month[month.length - 2]
            condition.beforeDate.endMonth = month[month.length - 2]
            condition.afterDate.startMonth = month[month.length - 1]
            condition.afterDate.endMonth = month[month.length - 1]
          } else if (month.length >= 12) {
            condition.beforeDate.startMonth = month[month.length - 13]
            condition.beforeDate.endMonth = month[month.length - 13]
            condition.afterDate.startMonth = month[month.length - 1]
            condition.afterDate.endMonth = month[month.length - 1]
          } else {
            condition.beforeDate.startMonth = month[month.length - 6]
            condition.beforeDate.endMonth = month[month.length - 4]
            condition.afterDate.startMonth = month[month.length - 3]
            condition.afterDate.endMonth = month[month.length - 1]
          }
        }
      }

      function geneCalculationOption(auth) {
        const resultArr = []
        if (auth.AmazonCalculationBeta) {
          resultArr.push({
            label: $t('$amazonCalculation3'),
            value: 'beta'
          })
        }
        if (auth.AmazonCalculationFormal) {
          resultArr.push({
            label: $t('$amazonCalculation2'),
            value: 'formal'
          })
        }
        if (auth.AmazonCalculationOrigin) {
          resultArr.push({
            label: $t('$amazonCalculation1'),
            value: 'origin'
          })
        }
        options.calculationOption = resultArr

        let result = 'beta'
        if (auth.AmazonCalculationBetaDefault) {
          result = 'beta'
        }
        if (auth.AmazonCalculationFormalDefault) {
          result = 'formal'
        }
        if (auth.AmazonCalculationOriginDefault) {
          result = 'origin'
        }
        condition.calculation = result
      }

      function geneAmazontreeOption(auth) {
        if (auth.AmazonCategoryTree) {
          condition.amazontreeShow = true
        } else {
          condition.amazontreeShow = false
        }
        condition.amazontree = auth.AmazonCategory
      }

      function geneMarketOption(marketList) {
        const resultArr = []
        const map = {
          rakuten: {
            label: 'Rakuten',
            value: 'rakuten'
          },
          yahoo: {
            label: 'Yahoo',
            value: 'yahoo'
          },
          amazon: {
            label: 'Amazon',
            value: 'amazon'
          }
        }
        marketList.forEach((item) => {
          resultArr.push(map[item])
        })

        options.marketOption = resultArr
        condition.market = resultArr?.[0]?.value || ''
      }

      return getInitCondition(params)
        .then((res) => {
          if (res.data.code === 20000) {
            geneMonthArr(res.data.data.month)
            if (!onlyMonth) {
              state.managerAuth =
                res.data.data.auth.ServicePackAdmin ||
                res.data.data.auth.ServicePackSuperAdmin
                  ? 'manager'
                  : ''
              state.makerLimit = res.data.data.maker_limit
              geneMarketOption(res.data.data.market_list)
              geneMakerOption(res.data.data.maker)
              geneCalculationOption(res.data.data.auth)
              geneAmazontreeOption(res.data.data.auth)
            }
          }
        })
        .then(() => {
          return state.categoryRef.init().then(() => {
            state.loading = false
          })
        })
    }

    function emitSearch() {
      function formatCondition() {
        const params = {
          cid: condition.category.value,
          is_parent: condition.category.isParent,
          mkcd: condition.maker,
          mkname: condition.mkname,
          before_start_month: condition.beforeDate.startMonth,
          before_end_month: condition.beforeDate.endMonth,
          after_start_month: condition.afterDate.startMonth,
          after_end_month: condition.afterDate.endMonth,
          market: condition.market,
          calculation: condition.calculation,
          amazontree: condition.amazontree,
          show_level:
            condition.isShowLevel === false && condition.category.value === '0'
              ? 1
              : condition.isShowLevel === false
                ? 2
                : condition.showLevelNum,
          limit: condition.maxItems
        }
        return params
      }

      function geneSnapshot() {
        const result = {
          condition,
          options,
          categoryState: state.categoryRef.state,
          level: condition.category.level
        }
        return result
      }
      if (state.validate) {
        emit('search', formatCondition(), condition.category.level, geneSnapshot())
      }
    }

    Promise.all([initCondition()]).then(() => {
      nextTick(() => {
        emitSearch()
      })
    })

    function handleClick(name) {
      condition.mkname = name
    }

    watch(() => condition, handleValidate, {
      immediate: true,
      deep: true
    })
    return {
      condition,
      options,
      state,
      ...toRefs(condition),
      ...toRefs(options),
      ...toRefs(state),
      addMaker,
      getChildCategories,
      handleValidate,
      handleUpdateMaker,
      emitSearch,
      handleClick,
      initCondition
    }
  }
})
</script>
<style lang="scss" scoped>
.addBtn {
  border-top: 1px solid #c0c0c0;
  height: 51px;
  margin: 0px 10px;
  padding: 8px 0px;
}
.blueBtn {
  background: #5bc0dd;
  color: white;
  width: 100%;
}
:deep(.el-checkbox) {
  height: 20px;
}
:deep(.el-radio) {
  height: 20px;
  margin-right: 4px;
}

:deep(.el-col) {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.borderRight {
  border-right: 1px solid #959595;
}

.choiceGroup {
  max-width: 192px;
  min-width: 130px;
  width: 100%;
  :deep(span) {
    color: #333;
    font-weight: bold;
  }
}
.label {
  color: #777777;
  font-weight: 700;
  font-size: 12px;
  margin: 5px;
}

.searchBtn {
  font-size: 16px;
  padding: 11px;
  height: 42px;
}

.linkIcon {
  border: 1px solid #939393;
  padding: 0px 5px;
  border-radius: 3px;
  height: 25px;
  margin-top: 70px;
}

.placeholder :deep(.el-input__inner::placeholder) {
  color: red;
}
</style>
