<template>
  <ConditionFrame>
    <el-form
      label-position="left"
      :model="ruleForm"
      :rules="rules"
      ref="formRef"
    >
      <el-form-item :label="$t('$selectPeriod')" prop="date">
        <DateRange
          :needError="false"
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
    const condition = computed(() => props.conditionState)
    const state = reactive({
      ruleForm: {
        startMonth: '',
        endMonth: ''
      },
      formRef: null
    })
    const geneValidatePass = (type) => {
      const validatePass = (rule, value, callback) => {
        if (type === 'date') {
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
      }
      return validatePass
    }
    const rules = reactive({
      date: [{ validator: geneValidatePass('date'), trigger: 'blur' }]
    })
    const updateStartMonth = (month) => {
      state.formRef.validateField('date')
      emit('update-start-month', month)
    }

    const updateEndMonth = (month) => {
      state.formRef.validateField('date')
      emit('update-end-month', month)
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
      updateStartMonth,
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
