<template>
  <SearchConditonFrame @onSearch="handleSearch" @onReset="handleReset">
    <Toggle>
      <template #title>{{ $t('$standardParams') }}</template>
      <template #content>
        <div>
          <div class="grid-container-3column">
            <div class="grid-item-column-1-vertical">
              <GenreSelector
                :initialMenuData="genreMenuData"
                :selectedMenu="genreData"
                :market="market"
                :isEnt="false"
                @onSelect="handleSelectGenre"
              />
              <div class="grid-item-flex">
                <label for="tag-info">{{ $t('$tagInfo') }}</label>
                <NestedDropDownMenu :menuData="tagData" />
              </div>
              <div class="grid-item-flex-end blue-text">
                {{ $t('$deleteTag') }}
              </div>
            </div>
            <div>
              <SearchConditonDateRange
                v-model:startMonth="selectedStartDate"
                v-model:endMonth="selectedEndDate"
                :monthArr="monthList"
              />
            </div>
            <div>
              <div class="grid-item-flex" v-if="showList.length > 0">
                <label>
                  {{ $t('$salesEstimate') }}
                  <br />
                  ({{ $t('$indicator') }})
                </label>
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
    <Toggle :fullWidth="true" :isOpen="false">
      <template #title>{{ $t('$detailParams') }}</template>
      <template #content>
        <SelectAlgorithmsRadio :market="market" v-model="algorithm" />
      </template>
    </Toggle>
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
import NestedDropDownMenu from '@/components/NestedDropdownMenu/index.vue'
import Toggle from '@/components/Toggle.vue'
import store from '@/store/index.js'

export default {
  name: 'ProSearchConditionPanel',
  components: {
    Toggle,
    NestedDropDownMenu,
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
    market: {
      type: String,
      required: true
    },
    initialGenreData: {
      type: Object,
      default: () => null
    },
    tab: {
      type: String,
      default: ''
    }
  },
  emits: ['changeConditionForGenreStatus'],

  setup(props, { emit }) {
    function getInitialState() {
      return {
        startDate: cloneDeep(props.condition.date_start),
        endDate: cloneDeep(props.condition.date_end),
        monthList: cloneDeep(props.monthOption),
        genreData: cloneDeep(props.initialGenreData),
        show_type: cloneDeep(props.condition.show_type) || 'sales',
        tagData: cloneDeep(props.condition.tagData),
        algorithm: ''
      }
    }

    const state = reactive(getInitialState(props))

    watch(
      () => props.initialGenreData,
      (newGenreData) => {
        state.genreData = newGenreData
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

    const selectedTag = computed({
      get: () => state.tagData,
      set: (newVal) => {
        state.tagData = newVal
      }
    })

    function reflectAlgorithmToStore() {
      store.commit('example/setCalculation', {
        market: props.market,
        calculation: state.algorithm
      })
    }

    function handleSearch() {
      reflectAlgorithmToStore()
      emit('changeConditionForGenreStatus', state)
    }

    function handleReset() {
      const initialState = getInitialState(props)
      Object.assign(state, initialState)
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

    return {
      ...toRefs(state),
      selectedStartDate,
      selectedEndDate,
      handleSelectGenre,
      selectedTag,
      handleSearch,
      handleReset,
      showList,
      handleChangeShowType
    }
  }
}
</script>
<style scoped>
.search-condition-frame {
  padding: 20px;
}

.grid-container-3column {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.grid-item {
  text-align: center;
}

.grid-item-flex {
  display: flex;
  justify-content: flex-start;
  gap: 10px;
  align-items: center;
}

.grid-item-flex-end {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  align-items: center;
}

.grid-item-column-1 {
  grid-column: 1;
}

.blue-text {
  font-size: 12px;
  color: #007bff;
  cursor: pointer;
  &:hover {
    text-decoration: underline;
  }
}

.errorMsg1 {
  color: red;
  font-size: 12px;
  height: 12px;
  line-height: 12px;
  margin-left: 5px;
}

.grid-item-column-1-vertical {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
