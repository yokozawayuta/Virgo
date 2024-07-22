<template>
  <div class="frame-title">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-row>
        <el-col :span="3" style="min-width: 150px">
          <NStatSelect
            :title="$t('$trend_index1')"
            v-model="condition.segment_type"
            :size="4"
            :dataList="segmentTypeList"
            Id="segmentType"
          ></NStatSelect>
        </el-col>
        <el-col :span="4" style="min-width: 150px" v-if="searchTypeShow">
          <NStatSelect
            :title="$t('$showType')"
            v-model="condition.search_type"
            :size="4"
            :dataList="searchTypeList"
            Id="searchType"
          ></NStatSelect>
        </el-col>
        <el-col :span="3" style="min-width: 150px">
          <NStatSelect
            :title="$t('$trend_index17')"
            v-model="condition.show_type"
            :size="4"
            :dataList="showTypeList"
            Id="showType"
          ></NStatSelect>
        </el-col>
      </el-row>
      <el-row class="b-justify-center">
        <div class="search-btn" @click="emitSearch">
          <div class="btn">
            <span>{{ $t('$stat_search') }}</span>
          </div>
        </div>
      </el-row>
    </ConditionFrame>
  </div>
</template>
<script>
import { computed, watch, ref } from 'vue'

import { $t } from 'src/boot/i18n'

import ConditionFrame from 'src/components/ConditionFrame'
import NStatSelect from 'src/components/NStatSelect'
export default {
  name: 'TopCondition',
  components: { NStatSelect, ConditionFrame },
  props: {
    modelValue: {}
  },

  setup(props, { emit }) {
    const condition = computed({
      get: () => props.modelValue,
      set: (newVal) => {
        emit('update:modelValue', newVal)
      }
    })

    condition.value.show_type = 'sales'
    condition.value.segment_type = 'market'
    delete condition.value.search_type
    const segmentTypeList = [
      {
        value: 'market',
        label: $t('$segmentType_market')
      },
      {
        value: 'category',
        label: $t('$trend_index5')
      },
      {
        value: 'maker',
        label: $t('$trend_index6')
      }
    ]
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

    const searchTypeList = [
      {
        value: 'maker',
        label: $t('$searchType_jan')
      },
      {
        value: 'market',
        label: $t('$searchType_market')
      }
    ]

    const searchTypeShow = ref(false)

    watch(
      () => condition.value.segment_type,
      () => {
        if (condition.value.segment_type === 'maker') {
          searchTypeShow.value = true
          condition.value.search_type = 'maker'
        } else {
          searchTypeShow.value = false
          delete condition.value.search_type
        }
      }
    )

    function emitSearch() {
      emit('search')
    }
    return {
      condition,
      segmentTypeList,
      showTypeList,
      searchTypeList,
      searchTypeShow,
      emitSearch
    }
  }
}
</script>

<style lang="scss" scoped>
.el-col {
  font-size: 12px;
  padding: 0 15px;
}
</style>
