<template>
  <SearchConditonFrame @onSearch="handleSearch" @onReset="handleClear">
    <div class="search-condition-frame">
      <div class="standard-params">
        <Toggle>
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
</template>
<script>
import { reactive, toRefs, computed, watch } from 'vue'

import { cloneDeep } from 'lodash'

import GenreSelector from '../component/GenreSelector.vue'
import SearchConditonDateRange from '../component/SearchConditonDateRange.vue'
import SearchConditonFrame from '../component/SearchConditonFrame.vue'
import SelectAlgorithmsRadio from '../component/SelectAlgorithmsRadio.vue'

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
    SelectAlgorithmsRadio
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
        const market = props.condition.market === 'amazon' ? 'amazontree' : props.condition.market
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
        tagData: cloneDeep(props.initialTagData),
        algorithm: currentAlgorithm,
        genreArr: cloneDeep(props.categoryArr)
      }
    }

    const state = reactive(getInitialState())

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
      const market = props.condition.market === 'amazon' ? 'amazontree' : props.condition.market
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
      state.tagData = null
      // 使用正确的market值重置算法
      const market = props.condition.market === 'amazon' ? 'amazontree' : props.condition.market
      state.algorithm = getDefaultCalculation(market)
    }

    const showList = computed(() => {
      // 人気ショップタブ
      if (props.tab === '4') {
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
      if (props.tab === '5') {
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

    watch(
      () => props.tab,
      (newVal, oldVal) => {
        // ジャンル情勢タブ
        if (props.tab === '2') {
          state.show_type = 'sales'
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
      handleClear
    }
  }
}
</script>
<style scoped>
.search-condition-frame {
  display: flex;
  gap: 50px;
}

.standard-params-content {
  display: flex;
  gap: 30px;
}

.form-col-lg {
  width: 300px;
}

.form-col-md {
  width: 200px;
}

.field-wrapper {
  display: flex;
  gap: 10px;
}

.field-label {
  word-break: keep-all;
  font-size: 12px;
  font-weight: bold;
}

.blue-text {
  font-size: 12px;
  color: #007bff;
  cursor: pointer;
  &:hover {
    text-decoration: underline;
  }
}
</style>
