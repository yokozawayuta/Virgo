<template>
  <ConditionFrame>
    <el-form
      label-position="left"
      :model="ruleForm"
      :rules="rules"
      ref="formRef"
    >
      <el-form-item :label="$t('$report')">
        <el-radio-group v-model="condition.reportType">
          <el-radio :label="1">{{ $t('$monthly') }}</el-radio>
          <el-radio :label="2">{{ $t('$daily') }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <template v-if="condition.reportType == 1">
        <el-form-item :label="$t('$selectPeriod')" prop="month">
          <DateRange
            :needError="false"
            v-model:startMonth="condition.startMonth"
            v-model:endMonth="condition.endMonth"
            @update:startMonth="updateStartMonth"
            @update:endMonth="updateEndMonth"
            :monthArr="condition.monthOption"
          ></DateRange>
        </el-form-item>
      </template>
      <template v-else>
        <el-form-item :label="$t('$selectPeriod')" prop="day">
          <NDatePicker
            v-model="condition.startDate"
            @change="updateStartDate"
          ></NDatePicker>
          <span class="margin_6">〜</span>
          <NDatePicker
            v-model="condition.endDate"
            @change="updateEndDate"
          ></NDatePicker>
        </el-form-item>
      </template>
      <el-row :gutter="10" class="btn-wrapper">
        <el-col :span="24">
          <NButton
            id=""
            type="default"
            class=""
            colorType="blue"
            @click="submitForm('ruleForm')"
          >
            {{ $t('$search') }}
          </NButton>
        </el-col>
      </el-row>
    </el-form>
  </ConditionFrame>
</template>

<script>
import { computed, defineComponent, reactive, toRefs } from 'vue'

import { debounce } from 'lodash'

import { $t } from 'src/boot/i18n'
import { dateIsSameOrBefore } from 'src/util'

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
    const condition = computed(() => props.conditionState)
    const state = reactive({
      ruleForm: {
        startMonth: '',
        endMonth: '',
        startDate: '',
        endDate: ''
      },
      formRef: null
    })
    const geneValidatePass = (type) => {
      const validatePass = (rule, value, callback) => {
        if (condition.value.reportType === 1 && type === 'month') {
          if (
            condition.value.startMonth &&
            condition.value.endMonth &&
            dateIsSameOrBefore(
              condition.value.startMonth,
              condition.value.endMonth
            )
          ) {
            callback()
          } else {
            callback(new Error($t('$errorMsg')))
          }
        }
        if (condition.value.reportType !== 1 && type === 'day') {
          if (
            condition.value.startDate &&
            condition.value.endDate &&
            dateIsSameOrBefore(
              condition.value.startDate,
              condition.value.endDate
            )
          ) {
            callback()
          } else {
            callback(new Error($t('$errorMsg')))
          }
        }
      }
      return validatePass
    }
    const rules = reactive({
      day: [{ validator: geneValidatePass('day'), trigger: 'blur' }],
      month: [{ validator: geneValidatePass('month'), trigger: 'blur' }]
    })

    const updateStartMonth = (month) => {
      state.formRef.validateField('month')
      emit('update-start-month', month)
    }

    const updateEndMonth = (month) => {
      state.formRef.validateField('month')
      emit('update-end-month', month)
    }

    const updateStartDate = (date) => {
      state.formRef.validateField('day')
      emit('update-start-date', date)
    }

    const updateEndDate = (date) => {
      state.formRef.validateField('day')
      emit('update-end-date', date)
    }

    const updateReportType = (type) => {
      emit('update-report-type', type)
    }
    const submitForm = debounce(async () => {
      if (state.formRef) {
        try {
          await state.formRef.validate()
          emit('get-result')
        } catch (error) {}
      }
    }, 500)
    return {
      updateStartDate,
      updateStartMonth,
      updateEndDate,
      updateEndMonth,
      updateReportType,
      submitForm,
      condition,
      rules,
      ...toRefs(state)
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
