<template>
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
            :isEnt="true"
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
            @onChange="handleChangePanelCondition"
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
          <div class="field-wrapper-center" v-if="['1', '2'].includes(tab)">
            <label class="field-label">{{ $t('$trend_index1') }}</label>
            <NSelect
              v-model="segment_type"
              :dataList="segmentList"
              @change="handleChangePanelCondition"
            ></NSelect>
          </div>
          <div class="field-wrapper-center" v-else-if="tab === '7'">
            <label class="field-label">{{ $t('$trend_index1') }}</label>
            <NSelect
              v-model="group_type"
              :dataList="groupList"
              @change="handleChangePanelCondition"
            ></NSelect>
          </div>
        </div>
      </div>
    </template>
  </Toggle>
</template>
<script>
import { reactive, toRefs, computed, watch, onMounted } from 'vue'

import { cloneDeep } from 'lodash'

import GenreSelector from '../component/GenreSelector.vue'
import SearchConditonDateRange from '../component/SearchConditonDateRange.vue'

import { $t } from '@/boot/i18n'
import Toggle from '@/components/Toggle.vue'
import NSelect from '@/components/form/NSelect'

export default {
  name: 'EntSearchConditionBasic',
  components: {
    Toggle,
    SearchConditonDateRange,
    GenreSelector,
    NSelect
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
    const state = reactive(getInitialState(props))
    function getInitialState() {
      return {
        date_start: cloneDeep(props.condition.date_start),
        date_end: cloneDeep(props.condition.date_end),
        monthList: cloneDeep(props.monthOption),
        genreData: cloneDeep(props.initialGenreData),
        show_type: cloneDeep(props.condition.show_type) || 'sales',
        tagData: cloneDeep(props.initialTagData),
        segment_type: cloneDeep(props.condition.segment_type) || 'category',
        group_type: cloneDeep(props.condition.group_type) || 'maker'
      }
    }

    const segmentList = computed(() => [
      { value: 'category', label: $t('$trend_index5') },
      { value: 'maker', label: $t('$trend_index6') },
      { value: 'brand', label: $t('$trend_index18') },
      { value: 'gender', label: $t('$trend_index8') },
      { value: 'price_segment', label: $t('$trend_index9') }
    ])

    const groupList = computed(() => [
      { value: 'maker', label: $t('$condition10') },
      { value: 'brand', label: $t('$condition3') }
    ])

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
      get: () => state.date_start,
      set: (newVal) => {
        state.date_start = newVal
      }
    })

    const selectedEndDate = computed({
      get: () => state.date_end,
      set: (newVal) => {
        state.date_end = newVal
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

    function handleChangeShowType(value) {
      state.show_type = value
      emit('onChangeBasicState', state)
    }

    function handleSelectTag(tagData) {
      state.tagData = tagData
      emit('onChangeBasicState', state)
    }

    function handleChangePanelCondition() {
      emit('onChangeBasicState', state)
    }

    onMounted(() => {
      handleChangePanelCondition()
    })

    // 保存条件が適応された際に、stateを更新する
    watch(
      () => props.condition,
      () => {
        state.date_start = props.condition.date_start
        state.date_end = props.condition.date_end
        state.show_type = props.condition.show_type
        state.segment_type = props.condition.segment_type
        state.group_type = props.condition.group_type
      }
    )

    return {
      ...toRefs(state),
      segmentList,
      groupList,
      selectedStartDate,
      selectedEndDate,
      handleSelectGenre,
      handleSelectTag,
      showList,
      handleChangeShowType,
      handleChangePanelCondition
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
.field-wrapper-center {
  display: flex;
  gap: 10px;
  align-items: center;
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
