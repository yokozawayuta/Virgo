<template>
  <div class="frame-title">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-row>
        <el-col :span="4" style="min-width: 150px">
          <NStatSelect
            :title="$t('$表示形式')"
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

        <el-col :span="8" style="min-width: 200px">
          <div class="select-content">
            <span class="title">{{ $t('$关键字检索') }}</span>
            <el-input
              v-model="condition.keyword"
              :placeholder="$t('$stat_placholder_jan')"
            ></el-input>
          </div>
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
import { computed } from 'vue'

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
    condition.value.group_type = 'all'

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

    function emitSearch() {
      emit('search')
    }
    return {
      condition,
      showTypeList,
      groupTypeList,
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

.select-content {
  .title {
    display: flex;
    color: rgba(0, 0, 0, 0.4);
    font-size: 12px;
    font-weight: 700;
    margin: 4px 0;
    margin-bottom: 20px;
    justify-content: center;
  }
}
</style>
