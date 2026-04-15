<template>
  <SearchConditonFrame @onSearch="handleSearch" @onReset="handleClear">
    <div class="search-condition-frame">
      <div class="standard-params">
        <Toggle :fullWidth="true">
          <template #title>{{ $t('$standardParams') }}</template>
          <template #content>
            <div class="standard-params-content">
              <div class="form-col-lg">
                <GenreSelector
                  :initialMenuData="genreMenuData"
                  :selectedMenu="genreData"
                  :selectedTagMenu="tagData"
                  :market="condition.market"
                  :isEnt="false"
                  @onSelect="handleSelectGenre"
                  @onSelectTag="handleSelectTag"
                  :tab="tab"
                />
              </div>
              <div class="form-col-md">
                <SearchConditonDateRange
                  v-model:startMonth="selectedStartDate"
                  v-model:endMonth="selectedEndDate"
                  :monthArr="monthList"
                />
              </div>
              <div class="form-col-md">
                <div class="field-wrapper" v-if="showList.length > 0">
                  <div>
                    <label class="field-label">
                      {{ $t('$salesEstimate') }}
                      <br />
                      ({{ $t('$indicator') }})
                    </label>
                  </div>
                  <div>
                    <el-select
                      :modelValue="show_type"
                      @update:modelValue="handleChangeShowType"
                    >
                      <el-option
                        v-for="item in showList"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </Toggle>
      </div>
      <div class="detail-params">
        <Toggle :fullWidth="true">
          <template #title>{{ $t('$detailParams') }}</template>
          <template #content>
            <div
              v-if="tab === StatType.HOT_ITEM"
              class="keyword-option-container"
            >
              <div>
                <div class="label-bottom-margin">
                  <label class="bold">
                    {{ $t('$stat_search_btn') }}
                  </label>
                </div>
                <p class="search-option-warning">{{ $t(`$stat_search_option_warning_${condition.market === 'amazontree' ? 'amazon' : condition.market}`) }}</p>

                <div class="grid-item-flex">
                  <el-input
                    v-model="keyword.key"
                    :placeholder="placeholderValue"
                    class="keyword-input"
                  ></el-input>

                  <div>
                    <button
                      class="keyword-option-button"
                      @click="showKeywordOptionDialog = true"
                    >
                      {{ $t('$stat_search_btn') }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <SelectAlgorithmsRadio
              :market="condition.market"
              v-model="algorithm"
              :syncLocal="true"
            />
          </template>
        </Toggle>
      </div>
    </div>
  </SearchConditonFrame>
  <KeywordOptionDialog
    v-model="showKeywordOptionDialog"
    :keyword="keyword"
    :keywordList="keywordList"
    @onChangeKeyword="onChangeKeyWord"
    @onDeleteKeywordHistory="handleDeleteKeywordHistory"
  />
</template>
<script>
import { reactive, toRefs, computed, watch } from 'vue'

import { cloneDeep } from 'lodash'

import GenreSelector from '../component/GenreSelector.vue'
import SearchConditonDateRange from '../component/SearchConditonDateRange.vue'
import SearchConditonFrame from '../component/SearchConditonFrame.vue'
import SelectAlgorithmsRadio from '../component/SelectAlgorithmsRadio.vue'
import { StatType } from '../statType'
import KeywordOptionDialog from './KeywordOptionDialog.vue'

import { $t } from '@/boot/i18n'
import Toggle from '@/components/Toggle.vue'
import store from '@/store/index.js'
import { getDefaultCalculation } from '@/util/'

export default {
  name: 'ProSearchConditionPanel',
  components: {
    Toggle,
    SearchConditonDateRange,
    GenreSelector,
    SearchConditonFrame,
    SelectAlgorithmsRadio,
    KeywordOptionDialog
  },

  props: {
    condition: {
      type: Object,
      default: () => ({
        date_start: '',
        date_end: '',
        monthList: [],
        cid_path: ''
      })
    },
    monthOption: {
      type: Array,
      default: () => []
    },
    genreMenuData: {
      type: Array,
      default: () => []
    },
    initialGenreData: {
      type: Object,
      default: () => null
    },
    initialTagData: {
      type: Object,
      default: () => null
    },
    tab: {
      type: String,
      default: ''
    },
    categoryArr: {
      type: Array,
      default: () => []
    },
    isSimple: {
      type: Boolean,
      default: false
    }
  },
  emits: ['changeCondition'],

  setup(props, { emit }) {
    function getInitialState() {
      // 从store或localStorage中获取当前的算法值
      let currentAlgorithm = ''
      if (props.condition.market) {
        // 对于 amazon 市场，统一使用 amazontree 作为 store 键
        const market =
          props.condition.market === 'amazon'
            ? 'amazontree'
            : props.condition.market
        currentAlgorithm = store.state.example.calculation[market] || ''

        // 如果store中没有值，尝试从localStorage获取
        if (!currentAlgorithm) {
          const keyMap = {
            rakuten: 'rCalculation',
            yahoo: 'yCalculation',
            amazon: 'aCalculation',
            amazontree: 'aCalculation',
            amazonNet: 'aCalculation'
          }
          const localStorageKey = keyMap[market]
          if (localStorageKey) {
            currentAlgorithm = localStorage.getItem(localStorageKey) || ''
          }
        }
      }

      return {
        startDate: cloneDeep(props.condition.date_start),
        endDate: cloneDeep(props.condition.date_end),
        monthList: cloneDeep(props.monthOption),
        genreData: cloneDeep(props.initialGenreData),
        show_type: cloneDeep(props.condition.show_type) || 'sales',
        sort_type: 'total', // 総計で固定する
        tagData: cloneDeep(props.initialTagData),
        algorithm: currentAlgorithm,
        genreArr: cloneDeep(props.categoryArr),
        keyword: props.condition.keyword
          ? cloneDeep(props.condition.keyword)
          : {
              key: '',
              value: {
                have: '',
                all: '',
                or: '',
                not: ''
              }
            },
        showKeywordOptionDialog: false,
        keywordList: []
      }
    }

    const state = reactive(getInitialState())

    // Load keyword history
    const keywordListStr = localStorage.getItem('keyWordList')
    if (keywordListStr) {
      try {
        state.keywordList = JSON.parse(keywordListStr)
      } catch (e) {
        console.error('Failed to parse keyword history', e)
      }
    }

    watch(
      () => props.initialGenreData,
      (newGenreData) => {
        state.genreData = newGenreData
      }
    )
    watch(
      () => props.initialTagData,
      (newTagData) => {
        state.tagData = newTagData
      }
    )

    watch(
      () => props.tab,
      () => {
        handleReset()
      }
    )

    const selectedStartDate = computed({
      get: () => state.startDate,
      set: (newVal) => {
        state.startDate = newVal
      }
    })

    const selectedEndDate = computed({
      get: () => state.endDate,
      set: (newVal) => {
        state.endDate = newVal
      }
    })

    function handleSelectGenre(selectedMenu, menuArr) {
      state.genreData = selectedMenu

      const newGenreArr = menuArr.map((item) => ({
        cid_path: item.value,
        unique_key: item.uniqueKey,
        title: item.name
      }))
      newGenreArr.unshift({
        cid_path: '',
        unique_key: '',
        title: $t('$condition5')
      })

      state.genreArr = newGenreArr
    }

    function reflectAlgorithmToStore() {
      // 对于 amazon 市场，统一使用 amazontree 作为 store 键
      const market =
        props.condition.market === 'amazon'
          ? 'amazontree'
          : props.condition.market
      store.commit('example/setCalculation', {
        market,
        calculation: state.algorithm
      })
    }

    function handleSearch() {
      reflectAlgorithmToStore()
      emit('changeCondition', state)
    }

    function handleReset() {
      const initialState = getInitialState(props)
      Object.assign(state, initialState)
    }

    function handleClear() {
      state.startDate = cloneDeep(props.condition.date_start)
      state.endDate = cloneDeep(props.condition.date_end)
      state.genreData = null
      state.genreArr = [
        { cid_path: '', unique_key: '', title: $t('$condition5') }
      ]
      state.show_type = 'sales'
      state.sort_type = 'total' // 総計で固定する
      state.tagData = null
      // 使用正确的market值重置算法
      const market =
        props.condition.market === 'amazon'
          ? 'amazontree'
          : props.condition.market
      state.algorithm = getDefaultCalculation(market)
      state.keyword = {
        key: '',
        value: {
          have: '',
          all: '',
          or: '',
          not: ''
        }
      }
    }

    const showList = computed(() => {
      // 人気ショップタブ
      if (props.tab === StatType.SHOP) {
        if (props.isSimple) {
          return [
            {
              value: 'sales',
              label: $t('$trend_index10')
            },
            {
              value: 'num',
              label: $t('$trend_index11')
            },
            {
              value: 's_item_count',
              label: $t('$sku'),
              tooltip: $t('$sku_tooltip')
            }
          ]
        } else {
          return [
            {
              value: 'sales',
              label: $t('$trend_index10')
            },
            {
              value: 'num',
              label: $t('$trend_index11')
            }
          ]
        }
      }

      // 人気商品タブ
      if (props.tab === StatType.HOT_ITEM) {
        return [
          {
            value: 'sales',
            label: $t('$trend_index10')
          },
          {
            value: 'num',
            label: $t('$trend_index11')
          }
        ]
      } else {
        return []
      }
    })

    function onChangeKeyWord(obj) {
      state.keyword = obj
    }

    function handleDeleteKeywordHistory(list) {
      state.keywordList = list
    }

    const placeholderValue = computed(() => {
      // Pro版でのプレースホルダーロジック (Ent版を参考に簡略化、必要に応じて調整)
      if (props.tab === StatType.HOT_ITEM) {
        if (
          props.condition.market !== 'amazon' &&
          props.condition.market !== 'amazontree'
        ) {
          return $t('$stat_placholder_item')
        } else {
          return $t('$stat_key_placholder1')
        }
      }
      return ''
    })

    watch(
      () => props.tab,
      (newVal, oldVal) => {
        // ジャンル情勢タブ
        if (props.tab === StatType.TREND) {
          state.show_type = 'sales'
          state.sort_type = 'total' // 総計で固定する
        }
      }
    )

    function handleChangeShowType(value) {
      state.show_type = value
    }

    function handleSelectTag(tagData) {
      state.tagData = tagData
    }

    return {
      ...toRefs(state),
      selectedStartDate,
      selectedEndDate,
      handleSelectGenre,
      handleSelectTag,
      handleSearch,
      handleReset,
      showList,
      handleChangeShowType,
      handleClear,
      onChangeKeyWord,
      handleDeleteKeywordHistory,
      placeholderValue,
      StatType
    }
  }
}
</script>
<style scoped>
.search-condition-frame {
  display: flex;
  flex-wrap: wrap;
  gap: 50px;
  min-width: 0;
}

.standard-params-content {
  display: flex;
  flex-wrap: wrap;
  gap: 30px;
  min-width: 0;
}

.keyword-option-container {
  margin-bottom: 20px;
  width: 600px;
}

.label-bottom-margin {
  margin-bottom: 5px;
}

.grid-item-flex {
  align-items: center;
  display: flex;
  gap: 10px;
  justify-content: space-between;
}

.keyword-input {
  width: 100%;
}

.keyword-option-button {
  background: #f0f0f0;
  background-image: none;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  display: inline-block;
  font-size: 14px;
  font-weight: normal;
  line-height: 1.428;
  padding: 6px 12px 7px;
  text-align: center;
  touch-action: manipulation;
  vertical-align: middle;
  white-space: nowrap;
}

.search-option-warning {
  color: #616161;
  font-size: 12px;
  margin: 5px 0;
}

.bold {
  font-weight: bold;
}

.form-col-lg {
  flex: 1 1 300px;
  max-width: 100%;
  min-width: 0;
}

.form-col-md {
  flex: 1 1 200px;
  max-width: 100%;
  min-width: 0;
}

.field-wrapper {
  display: flex;
  gap: 10px;
}

.field-label {
  font-size: 12px;
  font-weight: bold;
  word-break: keep-all;
}

.blue-text {
  color: #007bff;
  cursor: pointer;
  font-size: 12px;

  &:hover {
    text-decoration: underline;
  }
}
</style>
