<template>
  <div>
    <el-dialog-v2
      :title="$t('ジャンル設定')"
      width="90%"
      :before-close="hideDialog"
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
              <div class="btn">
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
            {{ item.name }}({{ item.value }})
          </div>
        </div>
        <div class="tab-content overflow">
          <CategoryChart :resData="fakeData[0]"></CategoryChart>
          <CategoryChart :resData="fakeData[1]"></CategoryChart>
          <CategoryChart :resData="fakeData[2]"></CategoryChart>
          <CategoryChart :resData="fakeData[3]"></CategoryChart>
        </div>
      </ResultFrame>

      <template #footer>
        <div class="b-flex b-justify-end">
          <div class="search-btn">
            <div class="btn">
              <span>{{ $t('保存する') }}</span>
            </div>
          </div>
          <div class="search-btn">
            <div class="btn">
              <span>{{ $t('閉鎖する') }}</span>
            </div>
          </div>
        </div>
      </template>
    </el-dialog-v2>
  </div>
</template>
<script>
import { ref, toRefs, reactive } from 'vue'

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
    modelValue: {}
  },
  setup(props, { emit }) {
    function update(value) {
      emit('update:modelValue', value)
    }

    const state = reactive({})

    const condition = ref({})
    function getDateRange() {
      const startDate = '2014-09'
      const endDate = '2023-11'
      state.monthOption = getMonthsInRange(startDate, endDate)
    }
    getDateRange()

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
      { type: 'amazon', name: 'Amazon', value: 10 }
    ])

    const tab = ref('rakuten')
    function switchTab(value) {
      tab.value = value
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
      fakeData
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
</style>
