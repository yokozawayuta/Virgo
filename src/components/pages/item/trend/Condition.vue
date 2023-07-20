<template>
  <ConditionFrame>
    <el-form label-position="left">
      <el-form-item :label="$t('$report')">
        <el-radio-group v-model="condition.reportType">
          <el-radio :label="1">{{ $t('$monthly') }}</el-radio>
          <el-radio :label="2">{{ $t('$daily') }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <template v-if="condition.reportType == 1">
        <el-form-item :label="$t('$selectPeriod')">
          <DateRange
            v-model:startMonth="condition.startMonth"
            v-model:endMonth="condition.endMonth"
            @update:startMonth="updateStartMonth"
            @update:endMonth="updateEndMonth"
            :monthArr="condition.monthOption"
          ></DateRange>
        </el-form-item>
      </template>
      <template v-else>
        <!-- <el-form-item :label="$t('$logDate')"> -->
        <el-form-item :label="$t('$selectPeriod')">
          <NDatePicker
            v-model="condition.startDate"
            @change="updateStartDate"
          ></NDatePicker>
          <span class="margin_6">〜</span>
          <NDatePicker
            v-model="condition.endDate"
            @change="updateEndDate"
          ></NDatePicker>
          <div class="errorMsg errorMsg1 q-ml-md" v-if="!passValidate">
            {{ $t('$errorMsg') }}
          </div>
        </el-form-item>
      </template>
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
import NDatePicker from 'src/components/form/NDatePicker.vue'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NButton,
    DateRange,
    NDatePicker
  },
  props: {
    conditionState: {},
    passValidate: {}
  },
  emits: [
    'updateStartMonth',
    'updateEndMonth',
    'updateStartDate',
    'updateEndDate',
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

    const updateStartDate = (date) => {
      emit('update-start-date', date)
    }

    const updateEndDate = (date) => {
      emit('update-end-date', date)
    }

    const updateReportType = (type) => {
      emit('update-report-type', type)
    }

    const getResult = () => {
      emit('get-result')
    }

    return {
      updateStartDate,
      updateStartMonth,
      updateEndDate,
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
