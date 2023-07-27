<template>
  <ConditionFrame>
    <el-form label-position="left">
      <el-form-item :label="$t('$selectPeriod')">
        <DateRange
          v-model:startMonth="condition.startMonth"
          v-model:endMonth="condition.endMonth"
          @update:startMonth="updateStartMonth"
          @update:endMonth="updateEndMonth"
          :monthArr="condition.monthOption"
        ></DateRange>
      </el-form-item>
      <el-form-item :label="$t('$report')">
        <el-radio-group v-model="condition.reportType">
          <el-radio :label="1">{{ $t('$shop_detail_35') }}</el-radio>
          <el-radio :label="2">{{ $t('$trend_table6') }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-row :gutter="10" class="btn-wrapper">
        <el-col :span="24">
          <NButton
            id=""
            type="default"
            class=""
            colorType="blue"
            @click="getResult"
          >
            {{ $t('$search') }}
          </NButton>
        </el-col>
      </el-row>
    </el-form>
  </ConditionFrame>
</template>

<script>
import { computed, defineComponent } from 'vue'

import ConditionFrame from 'src/components/ConditionFrame'
import DateRange from 'src/components/DateRange.vue'
import NButton from 'src/components/NButton'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NButton,
    DateRange
  },
  props: {
    conditionState: {},
    passValidate: {}
  },
  emits: [
    'updateStartMonth',
    'updateEndMonth',
    'updateReportType',
    'getResult'
  ],
  setup(props, { emit }) {
    // 検索条件に必要な項目
    // 親のindex.vueから引き継ぐ
    const condition = computed(() => props.conditionState)

    const updateStartMonth = (month) => {
      emit('update-start-month', month)
    }

    const updateEndMonth = (month) => {
      emit('update-end-month', month)
    }

    const updateReportType = (type) => {
      emit('update-report-type', type)
    }

    const getResult = () => {
      emit('get-result')
    }

    return {
      updateStartMonth,
      updateEndMonth,
      updateReportType,
      getResult,
      condition
    }
  }
})
</script>
<style scoped lang="scss">
:deep(.el-form-item) {
  margin-bottom: 10px;
}

:deep(.el-form-item__label) {
  color: #333;
  font-weight: bold;
  height: 44px;
  line-height: 44px;
}

:deep(.margin_6) {
  margin: 6px !important;
}

:deep(.el-input__wrapper) {
  width: 116px;
}

.errorMsg {
  color: red;
}

.errorMsg1 {
  height: 44px;
  line-height: 22px;
}
</style>
