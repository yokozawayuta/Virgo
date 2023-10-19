<template>
  <div>
    <ConditionFrame>
      <div v-loading2="loading">
        <el-row justify="center" :gutter="20">
          <el-col :span="4" class="borderRight">
            <div class="label">{{ $t('$market') }}</div>
            <el-select v-model="market" @change="() => clickMarket()">
              <el-option
                v-for="item in marketOption"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>

            <div class="label">
              {{ tab === 'maker' ? $t('$maker') : $t('$designatedShop') }}
            </div>
            <el-select
              v-model="noticeId"
              :class="[noticeOption.length === 0 ? 'placeholder' : '']"
              :placeholder="
                noticeOption.length === 0
                  ? $t('$pleaseAddMaker')
                  : $t('$pleaseChoose')
              "
            >
              <el-option
                v-for="item in noticeOption"
                :key="item.value"
                :label="item.label"
                :value="item.value"
                :disabled="
                  tab === 'shop' &&
                  item.value.split('#:@')[0] !== marketMap[market]
                "
                @click="handleClick(item.label)"
              />
              <div class="addBtn">
                <NormalBtn
                  iconLeft="fas fa-plus"
                  :label="tab === 'maker' ? $t('$addMaker') : $t('$addShop')"
                  class="blueBtn"
                  @click="addNotice"
                  :disabled="
                    managerAuth !== 'manager' && noticeOption.length >= limit
                  "
                ></NormalBtn>
              </div>

              <template v-slot:empty>
                <div class="addBtn">
                  <NormalBtn
                    iconLeft="fas fa-plus"
                    :label="tab === 'maker' ? $t('$addMaker') : $t('$addShop')"
                    class="blueBtn"
                    @click="addNotice"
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

            <template v-if="calculationOption.length > 1">
              <div class="label">{{ $t('$amazonType') }}</div>
              <el-select v-model="calculation">
                <el-option
                  v-for="item in calculationOption"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>

            <template v-if="market === 'amazon'">
              <div class="label" v-if="amazontreeShow">
                {{ $t('$amazontree') }}
              </div>
              <el-select
                v-model="amazontree"
                @change="clickAmazontreeShow()"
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
                <el-radio :label="2" :disabled="!isShowLevel">
                  {{ $t('$show2Level') }}
                </el-radio>
                <el-radio :label="3" :disabled="!isShowLevel">
                  {{ $t('$show3Level') }}
                </el-radio>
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
    v-model="dialogVisible"
    :noticeList="noticeOption"
    @updateNotice="handleUpdateNotice"
    :market="market"
    :auth="managerAuth"
    :limit="limit"
    :tab="tab"
    :key="key"
  ></AddMaker>
</template>

<script>
import {
  defineComponent,
  reactive,
  toRefs,
  nextTick,
  watch,
  computed
} from 'vue'
import { useStore } from 'vuex'

import { $t } from 'boot/i18n.js'
import { cloneDeep } from 'lodash'

import {
  getChildCategories,
  getInitCondition as makerGetInitCondition
} from 'src/api/makerGrowth.js'
import { getInitCondition as shopGetInitCondition } from 'src/api/shopGrowth.js'

import Category from 'src/components/Category'
import ConditionFrame from 'src/components/ConditionFrame'
import DateRange from 'src/components/DateRange'
import NormalBtn from 'src/components/NormalBtn'

import AddMaker from './AddMaker'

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
  props: {
    tab: {}
  },
  setup(props, { emit }) {
    const getInitCondition = computed(() =>
      props.tab === 'maker' ? makerGetInitCondition : shopGetInitCondition
    )
    const condition = reactive({
      market: '',
      noticeId: '',
      noticeName: '',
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
      noticeOption: [],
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
      limit: 0,
      auth: {},
      key: 0
    })
    function addNotice() {
      state.dialogVisible = true
      state.key++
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
      if (condition.noticeId === '') {
        state.validate = false
      }
      if (condition.noticeName === '') {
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
      if (
        condition.afterDate.startMonth === '' ||
        condition.afterDate.endMonth === ''
      ) {
        state.validate = false
      }
      if (Object.keys(condition.category).length === 0) {
        state.validate = false
      }
    }

    function handleUpdateNotice(newArr) {
      options.noticeOption = newArr
      if (!condition.noticeId && newArr.length > 0) {
        getFirstAllowedNoticeOption()
      }
      if (newArr.length === 0) {
        condition.noticeId = ''
        condition.noticeName = ''
      }
      let exist = false
      options.noticeOption.forEach((item) => {
        if (item.value === condition.noticeId) {
          exist = true
        }
      })
      if (!exist && newArr.length > 0) {
        getFirstAllowedNoticeOption()
      }
    }

    const marketMap = {
      rakuten: '1',
      yahoo: '2',
      amazon: '3'
    }

    function getFirstAllowedNoticeOption() {
      let value = '',
        label = ''

      if (options.noticeOption.length > 0) {
        if (props.tab === 'maker') {
          value = options.noticeOption[0].value
          label = options.noticeOption[0].label
        } else {
          for (let i = 0; i < options.noticeOption.length; i++) {
            const item = options.noticeOption[i]
            if (item.value.split('#:@')[0] === marketMap[condition.market]) {
              value = item.value
              label = item.label
              break
            }
          }
        }

        condition.noticeId = value
        condition.noticeName = label
      } else {
        condition.noticeId = ''
        condition.noticeName = ''
      }
    }
    const store = useStore()
    function getAllAuthEnt(auth) {
      return store.getters['example/getAllAuthEnt'](auth)
    }
    function geneCalculationOption(auth) {
      const resultArr = []
      let result = 'v1'
      if (condition.market === 'rakuten') {
        if (getAllAuthEnt('RakutenCalculationV2')) {
          resultArr.push({ label: $t('$condition32'), value: 'v2' })
        }
        if (getAllAuthEnt('RakutenCalculationV1')) {
          resultArr.push({ label: $t('$condition31'), value: 'v1' })
        }
        if (getAllAuthEnt('RakutenCalculationV1Default')) {
          result = 'v1'
        }
        if (getAllAuthEnt('RakutenCalculationV2Default')) {
          result = 'v2'
        }
        options.calculationOption = resultArr
      } else if (
        condition.market === 'amazon' ||
        condition.market === 'amazontree'
      ) {
        if (auth.AmazonCalculationOrigin) {
          resultArr.push({
            label: $t('$amazonCalculation1'),
            value: 'v1'
          })
        }
        if (auth.AmazonCalculationFormal) {
          resultArr.push({
            label: $t('$amazonCalculation2'),
            value: 'v2'
          })
        }
        if (auth.AmazonCalculationBeta) {
          resultArr.push({
            label: $t('$amazonCalculation3'),
            value: 'v3'
          })
        }
        options.calculationOption = resultArr
        if (auth.AmazonCalculationOriginDefault) {
          result = 'v1'
        }
        if (auth.AmazonCalculationFormalDefault) {
          result = 'v2'
        }
        if (auth.AmazonCalculationBetaDefault) {
          result = 'v3'
        }
      } else {
        if (getAllAuthEnt('YahooCalculationV1')) {
          resultArr.push({ label: $t('$condition35'), value: 'v1' })
        }
        if (getAllAuthEnt('YahooCalculationV2')) {
          resultArr.push({ label: $t('$condition36'), value: 'v2' })
        }
        options.calculationOption = resultArr
        if (getAllAuthEnt('YahooCalculationV1Default')) {
          result = 'v1'
        }
        if (getAllAuthEnt('YahooCalculationV2Default')) {
          result = 'v2'
        }
      }

      // amazon 旧算法，没有shop成长损失功能，在marketOPtion 删除
      if (
        props.tab === 'shop' &&
        (condition.market === 'amazon' || condition.market === 'amazontree')
      ) {
        if (resultArr.length === 1 && resultArr[0].value === 'v1') {
          let index = -1
          options.marketOption.forEach((item, index2) => {
            if (item.value === 'amazon') {
              index = index2
            }
          })
          if (index >= 0) {
            options.marketOption.splice(index, 1)
          }
        }
        let index = -1

        options.calculationOption.forEach((item, index2) => {
          if (item.value === 'v1') {
            index = index2
          }
        })
        if (index >= 0) {
          options.calculationOption.splice(index, 1)
        }
        if (result === 'v1') {
          result = options.calculationOption?.[0]?.value
        }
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
    function initCondition(onlyMonth = false) {
      state.loading = true
      const params = {
        market: condition.market,
        amazontree: condition.amazontree === '' ? 0 : condition.amazontree
      }

      function geneNoticeOption(noticeList) {
        const result = []
        noticeList.forEach((item) => {
          const obj = {
            label: item.name,
            value: item.id
          }
          result.push(obj)
        })

        options.noticeOption = result
        getFirstAllowedNoticeOption()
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

      return getInitCondition
        .value(params)
        .then((res) => {
          if (res.data.code === 20000) {
            geneMonthArr(res.data.data.month)
            if (!onlyMonth) {
              state.managerAuth =
                res.data.data.auth.ServicePackAdmin ||
                res.data.data.auth.ServicePackSuperAdmin
                  ? 'manager'
                  : ''
              state.limit = res.data.data.limit
              geneMarketOption(res.data.data.market_list)
              geneNoticeOption(res.data.data.notice_list)
              geneCalculationOption(res.data.data.auth)
              geneAmazontreeOption(res.data.data.auth)
              state.auth = res.data.data.auth
            }
            if (onlyMonth) {
              // 更新店铺的默认值
              getFirstAllowedNoticeOption()
            }
          }
        })
        .then(() => {
          return state.categoryRef.init().finally(() => {
            state.loading = false
          })
        })
        .finally(() => {
          state.loading = false
        })
    }

    function emitSearch() {
      function formatCondition() {
        function all0() {
          const map = {
            rakuten: '1#0@',
            yahoo: '2#0@',
            amazon: condition.amazontree ? '3#0@' : 0
          }
          return map[
            condition.market === 'amazontree' ? 'amazon' : condition.market
          ]
        }

        const params = {
          cid_path: condition.category.value,
          is_parent: condition.category.isParent,
          before_start_month: condition.beforeDate.startMonth,
          before_end_month: condition.beforeDate.endMonth,
          after_start_month: condition.afterDate.startMonth,
          after_end_month: condition.afterDate.endMonth,
          market: condition.market,
          calculation: condition.calculation,
          amazontree: condition.amazontree,
          show_level:
            condition.isShowLevel === false &&
            condition.category.value === all0()
              ? 1
              : condition.isShowLevel === false
              ? 2
              : condition.showLevelNum,
          limit: condition.maxItems
        }
        if (props.tab === 'maker') {
          params.mkname = condition.noticeName
        } else {
          params.platform_shop_code = condition.noticeId
        }
        return params
      }

      function geneSnapshot() {
        const result = {
          condition: cloneDeep(condition),
          options: cloneDeep(options),
          categoryState: cloneDeep(state.categoryRef.state),
          level: condition.category.level
        }
        return result
      }
      if (state.validate) {
        emit(
          'search',
          formatCondition(),
          condition.category.level,
          geneSnapshot()
        )
      }
    }

    Promise.all([initCondition()]).then(() => {
      nextTick(() => {
        emitSearch()
      })
    })

    function handleClick(name) {
      condition.noticeName = name
    }

    watch(() => condition, handleValidate, {
      immediate: true,
      deep: true
    })

    function clickMarket() {
      Promise.all([initCondition(true)]).then(() => {
        geneAmazontreeOption(state.auth)
        geneCalculationOption(state.auth)
        nextTick(() => {
          emitSearch()
        })
      })
      if (props.tab === 'shop') {
        emit('clearResult')
      }
    }

    function clickAmazontreeShow() {
      Promise.all([initCondition(true)]).then(() => {
        nextTick(() => {
          emitSearch()
        })
      })
    }

    return {
      condition,
      options,
      state,
      ...toRefs(condition),
      ...toRefs(options),
      ...toRefs(state),
      addNotice,
      getChildCategories,
      handleValidate,
      handleUpdateNotice,
      emitSearch,
      handleClick,
      initCondition,
      marketMap,
      clickMarket,
      clickAmazontreeShow
    }
  }
})
</script>
<style lang="scss" scoped>
.addBtn {
  border-top: 1px solid #c0c0c0;
  height: 51px;
  margin: 0 10px;
  padding: 8px 0;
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
  align-items: center;
  display: flex;
  flex-direction: column;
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
  color: #777;
  font-size: 12px;
  font-weight: 700;
  margin: 5px;
}

.searchBtn {
  font-size: 16px;
  height: 42px;
  padding: 11px;
}

.linkIcon {
  border: 1px solid #939393;
  border-radius: 3px;
  height: 25px;
  margin-top: 70px;
  padding: 0 5px;
}

.placeholder :deep(.el-input__inner::placeholder) {
  color: red;
}
</style>
