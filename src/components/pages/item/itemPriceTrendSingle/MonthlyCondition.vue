<template>
  <div class="month-condition q-mt-md q-mb-md">
    <el-row>
      <el-col :span="24">
        <el-form label-position="left">
          <el-form-item :label="$t('$selectPeriod')">
            <DateRange
              v-model:startMonth="condition.startDate"
              v-model:endMonth="condition.endDate"
              @update:startMonth="updateStartMonth"
              @update:endMonth="updateEndMonth"
              :monthArr="condition.options"
            />
            <NButton
              id=""
              type="default"
              class="q-ml-xs"
              colorType="blue"
              @click="getResult"
            >
              {{ $t('$search') }}
            </NButton>
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { defineComponent, reactive, nextTick } from 'vue'

import { DateRange, NButton } from 'src/components'

export default defineComponent({
  components: {
    DateRange,
    NButton
  },
  emits: ['get-result'],
  props: {
    monthlyConditionState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const condition = reactive(props.monthlyConditionState)

    const state = reactive({
      passValidate: true
    })

    const getResult = () => {
      if (!state.passValidate) {
        return
      }
      emit('get-result', 'month')
    }

    const updateStartMonth = (date) => {
      condition.startDate = date
      validate()
    }

    const updateEndMonth = (date) => {
      condition.endDate = date
      validate()
    }

    const validate = () => {
      nextTick(() => {
        state.passValidate = true
        if (condition.startDate && condition.endDate) {
          const date1 = new Date(condition.startDate)
          const date2 = new Date(condition.endDate)
          if (Date.parse(date1) > Date.parse(date2)) {
            state.passValidate = false
          }
        }
      })
    }

    return {
      validate,
      condition,
      getResult,
      updateStartMonth,
      updateEndMonth
    }
  }
})
</script>

<style lang="scss" scoped>
.month-condition {
  background-color: #fafafa;
  border: solid 1px #eee;
  border-radius: 4px;
  box-shadow: 0 0 4px rgb(0 0 0 / 8%) inset;
  padding: 15px;
}

:deep(.el-form-item) {
  margin-bottom: 0;
}

:deep(.el-form-item__label) {
  color: black;
  font-weight: bold;
  height: 44px;
  line-height: 44px;
}

:deep(.el-input__wrapper) {
  width: 116px;
}
</style>
