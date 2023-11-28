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
        <el-col :span="4" style="min-width: 150px" v-if="groupTypeShow">
          <NStatSelect
            :title="$t('$showType')"
            v-model="condition.group_type"
            :size="4"
            :dataList="groupTypeList"
            Id="groupType"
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
    condition.value.segment_type = 'all_platform'

    const segmentTypeList = [
      {
        value: 'all_platform',
        label: $t('$プラットフォーム')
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

    const groupTypeList = [
      {
        value: 'all',
        label: $t('$すべて')
      },
      {
        value: 'market',
        label: $t('$プラットフォーム別')
      }
    ]

    const groupTypeShow = ref(false)

    watch(
      () => condition,
      () => {
        if (condition.value.segment_type === 'maker') {
          groupTypeShow.value = true
          condition.value.group_type = 'all'
        } else {
          groupTypeShow.value = false
          delete condition.value.group_type
        }
      },
      {
        deep: true
      }
    )

    function emitSearch() {
      emit('search')
    }
    return {
      condition,
      segmentTypeList,
      showTypeList,
      groupTypeList,
      groupTypeShow,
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
