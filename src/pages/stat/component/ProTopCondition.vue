<template>
  <el-row>
    <el-col :span="3" style="min-width: 150px">
      <div class="select-content">
        <span class="title">{{ $t('$trend_index16') }}</span>
        <DateRange
          :vertical="true"
          v-model:startMonth="date_start"
          v-model:endMonth="date_end"
          :monthArr="monthOption"
        />
      </div>
    </el-col>
    <el-col
      :span="3"
      style="min-width: 180px"
      v-if="
        !(tab === StatType.TREND && isSimple) &&
        !(tab === StatType.TREND && isTagGroup) &&
        !(tab === StatType.SCALE && isTagGroup)
      "
    >
      <NStatSelect
        class="select-sales"
        :title="$t('$trend_index17')"
        size="2"
        v-model="show_type"
        :dataList="showList"
        Id="showListId"
      ></NStatSelect>
    </el-col>
  </el-row>
  <div class="search-btn">
    <span @click="searchData">{{ $t('$stat_search') }}</span>
  </div>
</template>
<script>
import { reactive, computed, toRefs, watch } from 'vue'

import { cloneDeep, debounce } from 'lodash'

import { StatType } from '../statType'

import { $t } from '@/boot/i18n'
import DateRange from '@/components/DateRange'
import NStatSelect from '@/components/NStatSelect.vue'

export default {
  components: { DateRange, NStatSelect },
  props: ['isSimple', 'isTagGroup', 'tab', 'condition', 'monthOption'],
  setup(props, { emit }) {
    const state = reactive({
      date_start: cloneDeep(props.condition.date_start),
      date_end: cloneDeep(props.condition.date_end),
      show_type: cloneDeep(props.condition.show_type) || 'sales',
      showList: []
    })
    state.showList = computed(() => {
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
        return [
          {
            value: 'sales',
            label: $t('$trend_table4')
          },
          {
            value: 'hot_item_num',
            label: $t('$trend_table8')
          }
        ]
      }
    })
    if (props.tab === StatType.HOT_ITEM || props.tab === StatType.SHOP) {
      state.show_type = props.condition.show_type === 'sales' ? 'sales' : 'num'
      emit('fixShowType', state.show_type)
    } else {
      if (props.isSimple) {
        state.show_type = 'sales'
      } else {
        state.show_type =
          props.condition.show_type === 'sales' ? 'sales' : 'hot_item_num'
      }

      emit('fixShowType', state.show_type)
    }
    watch(
      () => props.tab,
      (newVal, oldVal) => {
        if (props.tab === StatType.HOT_ITEM || props.tab === StatType.SHOP) {
          state.show_type =
            props.condition.show_type === 'sales' ? 'sales' : 'num'
          emit('fixShowType', state.show_type)
        } else {
          if (props.isSimple) {
            state.show_type = 'sales'
          } else {
            state.show_type =
              props.condition.show_type === 'sales' ? 'sales' : 'hot_item_num'
          }
          emit('fixShowType', state.show_type)
        }
      },
      {
        immediate: true,
        deep: true
      }
    )
    const searchData = debounce(function searchData() {
      emit('changeCondition', state)
    }, 500)
    return {
      ...toRefs(state),
      searchData,
      StatType
    }
  }
}
</script>
<style lang="scss" scoped>
.search-condition {
  align-items: flex-start;
  display: flex;
  flex-flow: column;
  height: 150px;
  justify-content: flex-start;

  .title {
    color: rgb(0 0 0 / 40%);
    display: inline-block;
    font-size: 12px;
    font-weight: 700;
    margin: 4px 0;
    text-align: center;
    width: 100%;
  }

  .keyWord {
    align-items: center;
    display: flex;
    flex-flow: row nowrap;
    height: 34px;
    justify-content: flex-start;
    margin-top: 20px;
    width: 100%;

    .el-input {
      margin-right: 30px;
      min-width: 285px;
    }
  }

  .search-key {
    background: #f0f0f0;
    background-image: none;
    border: 1px solid transparent;
    border-radius: 4px;
    cursor: pointer;
    display: inline-block;
    font-size: 14px;
    font-weight: normal;
    line-height: 1.4286;
    padding: 6px 12px 7px;
    padding: 6px 12px;
    text-align: center;
    touch-action: manipulation;
    vertical-align: middle;
    white-space: nowrap;
  }

  .select {
    border: 1px solid #ccc;
    border-radius: 4px;
    color: #555;
    font-size: 14px;
    height: auto;
    margin-bottom: 10px;
    overflow-y: scroll;
    width: 100%;

    option {
      color: #666;
      padding: 4px 10px;
      text-shadow: none;
    }
  }

  .select:focus {
    border-color: #66afe9;
    outline: none;
  }
}

.el-col {
  font-size: 12px;
  padding: 0 15px;
}

.select-content {
  text-align: center;

  .title {
    color: rgb(0 0 0 / 40%);
    font-size: 12px;
    font-weight: 700;
    margin: 4px 0;
  }
}
</style>
