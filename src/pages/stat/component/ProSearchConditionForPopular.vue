<template>
  <Toggle>
    <template #title>{{ $t('$standardParams') }}</template>
    <template #content>
      <div>
        <div class="grid-container-3column">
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
          <div>
            <div class="grid-item-flex">
              <label>
                {{ $t('$salesEstimation') }}
                <br />
                ({{ $t('$indicator') }})
              </label>
              <Nselect :dataList="dataList" v-model="selectShowType" />
            </div>
          </div>
        </div>
      </div>
    </template>
  </Toggle>
</template>
<script>
import { reactive, toRefs, computed, onMounted, watch } from 'vue'
import { useStore } from 'vuex'

import { cloneDeep } from 'lodash'

import SearchConditonDateRange from '../component/SearchConditonDateRange.vue'

import { $t } from '@/boot/i18n'
import NestedDropDownMenu from '@/components/NestedDropdownMenu/index.vue'
import SearchableDropdownTree from '@/components/SearchableDropdownTree/index.vue'
import Toggle from '@/components/Toggle.vue'
import Nselect from '@/components/form/NSelect.vue'

export default {
  name: 'ProSearchConditionForGenreStatus',
  components: {
    Toggle,
    NestedDropDownMenu,
    SearchableDropdownTree,
    SearchConditonDateRange,
    Nselect
  },

  props: {
    condition: {
      type: Object,
      default: () => ({
        date_start: '',
        date_end: '',
        monthList: [],
        genreData: [],
        tagData: [],
        show_type: ''
      })
    },
    monthOption: {
      type: Array,
      default: () => []
    },
    tabType: {
      type: String,
      default: ''
    }
  },
  emits: ['changeConditionForPopular'],

  setup(props, { emit }) {
    const POPULAR_ITEM_TABTYPE = '5'

    const state = reactive({
      startDate: cloneDeep(props.condition.date_start),
      endDate: cloneDeep(props.condition.date_end),
      monthList: cloneDeep(props.monthOption),
      genreData: cloneDeep(props.condition.genreData),
      tagData: cloneDeep(props.condition.tagData),
      showType: cloneDeep(props.condition.show_type),
      isShowDeleteGenre: false,
      dataList: [],
      tabType: props.tabType
    })

    function generateDataList() {
      state.tabType = props.tabType
      console.log('state.tabType', state.tabType)
      if (state.tabType === POPULAR_ITEM_TABTYPE) {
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
    }

    const selectedStartDate = computed({
      get: () => state.startDate,
      set: (newVal) => {
        console.log('newVal', newVal)
        state.startDate = newVal
        emit('changeConditionForPopular', state)
      }
    })

    const selectedEndDate = computed({
      get: () => state.endDate,
      set: (newVal) => {
        state.endDate = newVal
        emit('changeConditionForPopular', state)
      }
    })

    const selectedGenre = computed({
      get: () => state.genreData,
      set: (newVal) => {
        state.genreData = newVal
        emit('changeConditionForPopular', state)
      }
    })

    const selectedTag = computed({
      get: () => state.tagData,
      set: (newVal) => {
        state.tagData = newVal
        emit('changeConditionForPopular', state)
      }
    })

    const selectShowType = computed({
      get: () => state.showType,
      set: (newVal) => {
        state.showType = newVal
        console.log('state.showType', state.showType)
        emit('changeConditionForPopular', state)
      }
    })

    onMounted(() => {
      state.dataList = generateDataList()
    })

    watch(
      () => props.tabType,
      (newVal, oldVal) => {
        state.dataList = generateDataList()
      }
    )

    const langStore = useStore()

    watch(
      () => langStore.state.lang.language,
      () => {
        state.dataList = generateDataList()
      }
    )

    return {
      ...toRefs(state),
      selectedStartDate,
      selectedEndDate,
      selectedGenre,
      selectedTag,
      selectShowType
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
