<template>
  <div>
    <el-dialog-v2
      :title="$t('$categorySetting')"
      width="90%"
      style="min-width: 1000px"
      modal-class="nint-dialog  category-dialog"
      @update:modelValue="update"
      :modelValue="modelValue"
    >
      <q-expansion-item v-model="expanded" dense dense-toggle>
        <template #header>
          <div class="title b-pointer">
            <q-icon name="fas fa-sliders-h"></q-icon>
            <span>{{ $t('$condition') }}</span>
          </div>
        </template>
        <div class="main">
          <el-row :gutter="30">
            <el-col :span="3" style="min-width: 150px">
              <div class="select-content">
                <span class="title">{{ $t('$trend_index16') }}</span>
                <DateRange
                  :vertical="true"
                  v-model:startMonth="condition.date_start"
                  v-model:endMonth="condition.date_end"
                  :monthArr="monthOption"
                />
              </div>
            </el-col>

            <!--  算法权限，后端返回 选项值？ -->
            <el-col
              :span="3"
              style="min-width: 150px"
              v-for="cal in calculationOptions"
              :key="cal.market"
            >
              <NStatSelect
                v-model="condition[cal.market + '_calculation']"
                :dataList="cal.list"
                :size="3"
                :title="
                  cal.market.replace(
                    cal.market[0],
                    cal.market[0].toUpperCase()
                  ) + $t('$condition25')
                "
                :Id="cal.market + '_calculation'"
              ></NStatSelect>
              <p>{{ cal.tooltip }}</p>
            </el-col>
            <el-col :span="3" style="min-width: 150px">
              <NStatSelect
                v-model="condition.show_type"
                :dataList="showTypeList"
                :size="3"
                :title="$t('$trend_index3')"
                Id="show_type"
              ></NStatSelect>
            </el-col>

            <el-col :span="8" style="min-width: 300px">
              <div class="select-content">
                <span class="title">{{ $t('$stat_search_key') }}</span>
                <el-input
                  v-model="condition.keyword"
                  :placeholder="$t('$stat_placholder_item')"
                ></el-input>
              </div>
            </el-col>

            <el-col :span="4" style="min-width: 150px">
              <div class="select-content">
                <span class="title">{{ $t('$condition10') }}</span>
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
                    style="width: 100%"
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
                      <div
                        class="loader-inline"
                        style="width: 15px; height: 15px"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </el-col>
          </el-row>
          <el-row class="b-justify-center">
            <div class="search-btn">
              <div class="btn" @click="search()">
                <span>{{ $t('$stat_search') }}</span>
              </div>
            </div>
          </el-row>
        </div>
      </q-expansion-item>

      <ResultFrame>
        <div class="b-flex stat-tab-content">
          <div
            v-for="item in tabList"
            :key="item.type"
            :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']"
            @click="switchTab(item.type)"
          >
            <i :class="item.icon" class="b-mr-5"></i>
            {{ item.name }}({{
              item.type === 'rakuten'
                ? rakutenNum
                : item.type === 'yahoo'
                ? yahooNum
                : amazonNum
            }})
          </div>
          <q-space></q-space>
          <div class="category-num">
            {{ $t('$categorySetting_length') }}({{ totalNum }}/20)
          </div>
        </div>
        <div class="tab-content overflow" v-loading2="loading">
          <CategoryChart
            :resData="resData"
            :showType="showType"
            :checkedItem="checkedItem"
            :index="index"
            :total="totalNum"
            @updateCheckedItem="handleCheckedItem"
            @searchNext="handleSearchNext"
            v-for="(resData, index) in resDataArr"
            :key="resData"
          ></CategoryChart>
        </div>
      </ResultFrame>

      <template #footer>
        <div class="b-flex b-justify-end">
          <div class="search-btn">
            <div class="btn" @click="save">
              <span>{{ $t('$categorySetting_save') }}</span>
            </div>
          </div>
          <div class="search-btn">
            <div class="btn" @click="update(false)">
              <span>{{ $t('$categorySetting_close') }}</span>
            </div>
          </div>
        </div>
      </template>
    </el-dialog-v2>
  </div>
</template>
<script>
import { ref, toRefs, reactive, watch, computed } from 'vue'

import { ElMessage } from 'element-plus'
import { difference, cloneDeep } from 'lodash'

import {
  getScaleData,
  setNoticeCategory,
  getCategoryList,
  getMonthRange as getMonthRangeApi
} from 'src/api/statAll.js'
import { $t } from 'src/boot/i18n'
import { getMonthsInRange } from 'src/util/date.js'

import DateRange from 'src/components/DateRange'
import NStatSelect from 'src/components/NStatSelect'
import ResultFrame from 'src/components/ResultFrame'

import CategoryChart from './CategoryChart'
import { useCalculation } from './useCalculation'
import { useMaker } from './useMaker.js'
export default {
  name: 'CategoryDialog',
  components: {
    DateRange,
    ResultFrame,
    NStatSelect,
    CategoryChart
  },
  props: {
    modelValue: {},
    oriCheckedItem: {}
  },
  setup(props, { emit }) {
    function update(value) {
      emit('update:modelValue', value)
    }

    const state = reactive({
      resDataArr: [],
      showType: 'sales',
      checkedItem: [],
      monthOption: [],
      loading: false
    })

    const condition = ref({})
    async function getDateRange() {
      const res = await getMonthRangeApi()

      const { startMonth, endMonth } = res.data.data.date
      state.monthOption = getMonthsInRange(startMonth, endMonth)
      const length = state.monthOption.length
      if (length >= 2) {
        condition.value.date_start = state.monthOption[length - 1]
        condition.value.date_end = state.monthOption[length - 1]
      } else if (length >= 2) {
        condition.value.date_start = state.monthOption[length - 1]
        condition.value.date_end = state.monthOption[length - 1]
      } else {
        condition.value.date_start = ''
        condition.value.date_end = ''
      }
    }

    const { calculationOptions } = useCalculation(condition)
    const showTypeList = [
      {
        value: 'sales',
        label: $t('$trend_index10')
      },
      {
        value: 'num',
        label: $t('$trend_index11')
      }
    ]
    condition.value.show_type = 'sales'
    const {
      clearMakerValue,
      clearOption,
      remoteMaker,
      makerLoading,
      makerOptions
    } = useMaker(condition)

    const tabList = ref([
      { type: 'rakuten', name: 'Rakuten', value: 0 },
      { type: 'yahoo', name: 'Yahoo', value: 0 },
      { type: 'amazontree', name: 'Amazon', value: 10 }
    ])

    const tab = ref('rakuten')

    function switchTab(value) {
      tab.value = value
      search()
    }

    function search() {
      state.resDataArr = []
      searchCategory()
    }

    const fakeData = [
      {
        summary: 123124115,
        category: 'sss',
        list: [
          {
            category_name: 'aaaa',
            sales: 200000
          },
          {
            category_name: 'aa',
            sales: 2000
          },
          {
            category_name: 'aan',
            sales: 2000222
          },
          {
            category_name: '3aan',
            sales: 40222
          },
          {
            category_name: 'aaaa',
            sales: 200000
          },
          {
            category_name: 'aa',
            sales: 2000
          },
          {
            category_name: 'aan',
            sales: 2000222
          },
          {
            category_name: '3aan',
            sales: 40222
          }
        ]
      },
      {
        summary: 123124115,
        category: 'sss',
        list: [
          {
            category_name: 'aaaa',
            sales: 200000
          },
          {
            category_name: 'aa',
            sales: 2000
          },
          {
            category_name: 'aan',
            sales: 2000222
          },
          {
            category_name: '3aan',
            sales: 40222
          },
          {
            category_name: 'aaaa',
            sales: 200000
          }
        ]
      },
      {
        summary: 123124115,
        category: 'sss',
        list: [
          {
            category_name: 'aaaa',
            sales: 200000
          },
          {
            category_name: 'aa',
            sales: 2000
          },
          {
            category_name: 'aan',
            sales: 2000222
          },
          {
            category_name: '3aan',
            sales: 40222
          }
        ]
      },
      {
        summary: 123124115,
        category: 'sss',
        list: [
          {
            category_name: 'aaaa',
            sales: 200000
          },
          {
            category_name: 'aa',
            sales: 2000
          },
          {
            category_name: 'aan',
            sales: 2000222
          },
          {
            category_name: '3aan',
            sales: 40222
          }
        ]
      }
    ]

    function checked(cidPath) {
      let result = false
      state.checkedItem.forEach((cidPath2) => {
        if (cidPath2.includes(cidPath)) {
          result = true
        }
      })
      return result
    }

    function searchCategory(cid) {
      let params = {}
      let api = null
      state.loading = true
      if (!condition.value.keyword?.trim()) {
        params = {
          market: tab.value,
          product_type: 'ent',
          date_start: condition.value.date_start,
          date_end: condition.value.date_end,
          show_type: condition.value.show_type,
          maker_title: condition.value.maker_title,
          item_keyword: condition.value.keyword,
          cid_path: cid
        }
        if (tab.value === 'rakuten') {
          params.calculation = condition.value.rakuten_calculation
        } else if (tab.value === 'yahoo') {
          params.calculation = condition.value.yahoo_calculation
        }
        api = getScaleData
      } else {
        params = {
          market: tab.value,
          date_start: condition.value.date_start,
          date_end: condition.value.date_end,
          show_type: condition.value.show_type,
          maker_title: condition.value.maker_title,
          item_keyword: condition.value.keyword,
          cid_path: cid
        }
        api = getCategoryList
      }

      state.showType = condition.value.show_type
      console.log(params)
      api(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.resDataArr.push(res.data.data)
            state.resDataArr.forEach((chartData) => {
              chartData.list.forEach((item) => {
                item.checked = checked(item.info.cid_path)
              })
            })
          }
        })
        .finally(() => {
          state.loading = false
        })
    }

    function handleSearchNext(obj) {
      state.resDataArr.splice(obj.index, state.resDataArr.length)
      searchCategory(obj.cidPath)
    }

    function handleCheckedItem(obj) {
      if (obj.value === true) {
        if (filterCheckedItem.value.length === 20) {
          ElMessage.warning($t('$categorySetting_max'))
          return
        }

        if (state.checkedItem.indexOf(obj.cidPath) === -1) {
          state.checkedItem.push(obj.cidPath)
        }
      } else {
        const index = state.checkedItem.indexOf(obj.cidPath)

        state.checkedItem.splice(index, 1)
      }
      state.resDataArr.forEach((chartData) => {
        chartData.list.forEach((item) => {
          item.checked = checked(item.info.cid_path)
        })
      })
    }

    const filterCheckedItem = computed(() => {
      const resultArr = []
      const list = state.checkedItem
      list.forEach((cid) => {
        let result = false
        list.forEach((cid2) => {
          if (cid2.includes(cid) && cid2 !== cid) {
            result = true
          }
        })
        if (!result) {
          resultArr.push(cid)
        }
      })
      return resultArr
    })

    const rakutenNum = computed(() => {
      const rakutenArr = filterCheckedItem.value.filter((item) =>
        item.includes('1#')
      )
      return rakutenArr.length
    })

    const yahooNum = computed(() => {
      const rakutenArr = filterCheckedItem.value.filter((item) =>
        item.includes('2#')
      )
      return rakutenArr.length
    })

    const amazonNum = computed(() => {
      const rakutenArr = filterCheckedItem.value.filter((item) =>
        item.includes('3#')
      )
      return rakutenArr.length
    })

    const totalNum = computed(() => {
      return filterCheckedItem.value.length
    })

    function save() {
      const addArr = difference(filterCheckedItem.value, props.oriCheckedItem)
      const delArr = difference(props.oriCheckedItem, filterCheckedItem.value)
      setNoticeCategory({ add_category: addArr, del_category: delArr }).then(
        (res) => {
          if (res.data.code === 20000) {
            update(false)
            emit('saveFinish')
          }
        }
      )
    }

    watch(
      () => props.modelValue,
      async (value) => {
        if (value) {
          state.checkedItem = cloneDeep(props.oriCheckedItem)
          state.resDataArr = []
          await getDateRange()
          searchCategory()
        }
      }
    )
    return {
      condition,
      ...toRefs(state),
      calculationOptions,
      showTypeList,
      update,
      clearMakerValue,
      clearOption,
      remoteMaker,
      makerLoading,
      makerOptions,
      tabList,
      tab,
      switchTab,
      fakeData,
      handleCheckedItem,
      searchCategory,
      handleSearchNext,
      filterCheckedItem,
      rakutenNum,
      yahooNum,
      amazonNum,
      totalNum,
      save,
      search
    }
  }
}
</script>
<style lang="scss" scoped>
.select-content {
  .title {
    color: rgba(0, 0, 0, 0.4);
    font-size: 12px;
    font-weight: 700;
    margin: 4px 0;
    justify-content: center;
  }
}
.tab-content {
  background: #fff;
  box-shadow: 0 2px 3px rgba(0, 0, 0, 0.15);
  min-height: 666px;
  padding: 20px 10px 60px;
}
.overflow {
  overflow: auto;
}

:deep(.category-dialog .el-overlay-dialog .el-dialog .el-dialog__header) {
  background-image: unset;
  border-bottom: 1px solid #e5e5e5;
  .el-dialog__title {
    font-size: 20px;
    font-weight: bold;
    color: #333;
  }
}
:deep(.category-dialog .el-overlay-dialog .el-dialog .el-dialog__close) {
  color: #b7b7b7;
}

:deep(.category-dialog .el-overlay-dialog .el-dialog .el-dialog__body) {
  padding-top: 0;
}
:deep(.category-dialog .el-overlay-dialog .el-dialog .el-dialog__footer) {
  background: white;
  border-top: 1px solid #e5e5e5;
}
.title {
  align-items: center;
  color: #777;
  display: flex;
  flex-flow: row nowrap;
  font-size: 18px;
  margin: 10px 0;

  i {
    font-size: 16px;
  }

  span {
    margin-left: 8px;
  }
}

.main {
  background-color: #fafafa;
  border: solid 1px #eee;
  border-radius: 4px;
  box-shadow: 0 0 4px rgb(0 0 0 / 8%) inset;
  margin: 0 10px;
  // width: 100%;
  padding: 15px;
}
:deep(.q-item--dense) {
  padding: 0;
  width: fit-content;
}
:deep(.q-item) {
  color: white;
}
.category-num {
  font-size: 14px;
  font-weight: 700;
  color: black;
  margin-right: 20px;
}
</style>
