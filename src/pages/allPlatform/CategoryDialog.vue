<template>
  <div>
    <el-dialog-v2
      :title="$t('ジャンル設定')"
      width="80%"
      :before-close="hideDialog"
      modal-class="nint-dialog delete-notice-item"
      @update:modelValue="update"
      :modelValue="modelValue"
    >
      <ConditionFrame icon="fas fa-sliders-h">
        <el-row>
          <el-col :span="3" style="min-width: 150px">
            <div class="select-content">
              <span class="title">{{ $t('$trend_index16') }}</span>
              <DateRange
                :vertical="true"
                v-model:startMonth="condition.date_start"
                v-model:endMonth="condition.date_end"
                :monthArr="monthOption"
              />
            </div>
          </el-col>
        </el-row>
      </ConditionFrame>
    </el-dialog-v2>
  </div>
</template>
<script>
import { ref, toRefs, reactive } from 'vue'

import { getMonthsInRange } from 'src/util/date.js'

import ConditionFrame from 'src/components/ConditionFrame'
import DateRange from 'src/components/DateRange'
export default {
  name: 'CategoryDialog',
  components: {
    ConditionFrame,
    DateRange
  },
  props: {
    modelValue: {}
  },
  setup(props, { emit }) {
    function update(value) {
      emit('update:modelValue', value)
    }

    const state = reactive({})

    const condition = ref({})
    function getDateRange() {
      const startDate = '2014-09'
      const endDate = '2023-11'
      state.monthOption = getMonthsInRange(startDate, endDate)
    }
    getDateRange()
    return {
      condition,
      ...toRefs(state),
      update
    }
  }
}
</script>
<style lang="scss" scoped>
.select-content {
  text-align: center;
  .title {
    color: rgba(0, 0, 0, 0.4);
    font-size: 12px;
    font-weight: 700;
    margin: 4px 0;
  }
}
</style>
