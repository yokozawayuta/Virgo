<template>
  <SearchConditonFrame @onSearch="handleSearch" @onReset="handleReset">
    <Toggle>
      <template #title>{{ $t('$standardParams') }}</template>
      <template #content>
        <div>
          <div class="grid-container-2column">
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
          </div>
        </div>
      </template>
    </Toggle>
    <div>【TODO: アルゴリズム選択コンポーネントをここに挿入】</div>
  </SearchConditonFrame>
</template>
<script>
import { reactive, toRefs, computed, watch } from 'vue'

import { cloneDeep } from 'lodash'

import GenreSelector from '../component/GenreSelector.vue'
import SearchConditonDateRange from '../component/SearchConditonDateRange.vue'
import SearchConditonFrame from '../component/SearchConditonFrame.vue'

import { $t } from '@/boot/i18n'
import NestedDropDownMenu from '@/components/NestedDropdownMenu/index.vue'
import Toggle from '@/components/Toggle.vue'

export default {
  name: 'ProSearchConditionForGenreStatus',
  components: {
    Toggle,
    NestedDropDownMenu,
    SearchConditonDateRange,
    GenreSelector,
    SearchConditonFrame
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
        tagData: cloneDeep(props.condition.tagData)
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

    function handleSearch() {
      emit('changeConditionForGenreStatus', state)
    }

    function handleReset() {
      const initialState = getInitialState(props)
      Object.assign(state, initialState)
    }

    return {
      ...toRefs(state),
      selectedStartDate,
      selectedEndDate,
      handleSelectGenre,
      selectedTag,
      handleSearch,
      handleReset
    }
  }
}
</script>
<style scoped>
.search-condition-frame {
  padding: 20px;
}

.grid-container-2column {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.grid-item {
  text-align: center;
}

.grid-item-flex {
  display: flex;
  justify-content: space-between;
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
