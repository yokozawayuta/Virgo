<template>
  <Toggle>
    <template #title>{{ $t('$standardParams') }}</template>
    <template #content>
      <div class="standard-params-content">
        <div class="form-col">
          <GenreSelector
            :initialMenuData="genreMenuData"
            :selectedMenu="genreData"
            :selectedTagMenu="tagData"
            :market="condition.market"
            :isEnt="false"
            @onSelect="handleSelectGenre"
            @onSelectTag="handleSelectTag"
          />
        </div>
        <div class="form-col">
          <SearchConditonDateRange
            v-model:startMonth="selectedStartDate"
            v-model:endMonth="selectedEndDate"
            :monthArr="monthList"
            @onChange="handleChangeDate"
          />
        </div>
        <div class="form-col">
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
</template>
<script>
import { reactive, toRefs, computed, watch } from 'vue'

import { cloneDeep } from 'lodash'

import GenreSelector from '../component/GenreSelector.vue'
import SearchConditonDateRange from '../component/SearchConditonDateRange.vue'

import { $t } from '@/boot/i18n'
import Toggle from '@/components/Toggle.vue'

export default {
  name: 'EntSearchConditionBasic',
  components: {
    Toggle,
    SearchConditonDateRange,
    GenreSelector
  },

  props: {
    condition: {
      type: Object,
      default: () => ({})
    },
    monthList: {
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
    }
  },
  emits: ['onChangeBasicState'],

  setup(props, { emit }) {
    function getInitialState() {
      return {
        startDate: cloneDeep(props.condition.date_start),
        endDate: cloneDeep(props.condition.date_end),
        monthList: cloneDeep(props.monthOption),
        genreData: cloneDeep(props.initialGenreData),
        show_type: cloneDeep(props.condition.show_type) || 'sales',
        tagData: cloneDeep(props.initialTagData)
      }
    }

    const state = reactive(getInitialState(props))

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
      console.log('handleSelectGenre', selectedMenu, menuArr)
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
      emit('onChangeBasicState', state)
    }

    const showList = computed(() => {
      if ([1, 2, 4, 7].includes(Number(props.tab))) {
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
    })

    watch(
      () => props.genreMenuData,
      (newVal, oldVal) => {
        console.log('genreMenuData', newVal)
      }
    )

    function handleChangeShowType(value) {
      state.show_type = value
      emit('onChangeBasicState', state)
    }

    function handleSelectTag(tagData) {
      state.tagData = tagData
      emit('onChangeBasicState', state)
    }

    function handleChangeDate() {
      emit('onChangeBasicState', state)
    }

    return {
      ...toRefs(state),
      selectedStartDate,
      selectedEndDate,
      handleSelectGenre,
      handleSelectTag,
      showList,
      handleChangeShowType,
      handleChangeDate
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
  gap: 10px;
}

.form-col {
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
