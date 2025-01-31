<template>
  <Toggle>
    <template #title>{{ $t('$standardParams') }}</template>
    <template #content>
      <div>
        <div class="grid-container-2column">
          <div class="grid-item-column-1-vertical">
            <div class="grid-item-flex">
              <label for="genre">{{ $t('$stat_category') }}</label>
              <NestedDropDownMenu :menuData="genreData" />
            </div>
            <div class="grid-item">
              <SearchableDropdownTree :menuData="tagData" />
            </div>
            <div class="grid-item-flex-end">
              <el-switch size="small" v-model="isShowDeleteGenre" />
              <div>{{ $t('$deleteGenre') }}</div>
            </div>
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
</template>
<script>
import { reactive, toRefs, computed } from 'vue'

import { cloneDeep } from 'lodash'

import SearchConditonDateRange from '../component/SearchConditonDateRange.vue'

import NestedDropDownMenu from '@/components/NestedDropdownMenu/index.vue'
import SearchableDropdownTree from '@/components/SearchableDropdownTree/index.vue'
import Toggle from '@/components/Toggle.vue'

export default {
  name: 'ProSearchConditionForGenreStatus',
  components: {
    Toggle,
    NestedDropDownMenu,
    SearchableDropdownTree,
    SearchConditonDateRange
  },

  props: {
    condition: {
      type: Object,
      default: () => ({
        date_start: '',
        date_end: '',
        monthList: [],
        genreData: [],
        tagData: []
      })
    },
    monthOption: {
      type: Array,
      default: () => []
    }
  },
  emits: ['changeConditionForGenreStatus'],

  setup(props, { emit }) {
    const state = reactive({
      startDate: cloneDeep(props.condition.date_start),
      endDate: cloneDeep(props.condition.date_end),
      monthList: cloneDeep(props.monthOption),
      genreData: cloneDeep(props.condition.genreData),
      tagData: cloneDeep(props.condition.tagData),
      isShowDeleteGenre: false
    })

    const selectedStartDate = computed({
      get: () => state.startDate,
      set: (newVal) => {
        state.startDate = newVal
        emit('changeConditionForGenreStatus', state)
      }
    })

    const selectedEndDate = computed({
      get: () => state.endDate,
      set: (newVal) => {
        state.endDate = newVal
        emit('changeConditionForGenreStatus', state)
      }
    })

    const selectedGenre = computed({
      get: () => state.genreData,
      set: (newVal) => {
        state.genreData = newVal
        emit('chanchangeConditionForGenreStatusgeCondition', state)
      }
    })

    const selectedTag = computed({
      get: () => state.tagData,
      set: (newVal) => {
        state.tagData = newVal
        emit('changeConditionForGenreStatus', state)
      }
    })

    return {
      ...toRefs(state),
      selectedStartDate,
      selectedEndDate,
      selectedGenre,
      selectedTag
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
