<template>
  <div class="month-condition">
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
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { defineComponent, reactive } from 'vue'

import { DateRange, NButton } from 'src/components'

export default defineComponent({
  components: {
    DateRange,
    NButton
  },
  emits: ['get-result-month'],
  props: {
    monthlyConditionState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const condition = reactive(props.monthlyConditionState)

    const getResult = () => {
      emit('get-result-month', 'month')
    }

    const updateStartMonth = (date) => {
      condition.startDate = date
    }

    const updateEndMonth = (date) => {
      condition.endDate = date
    }

    return {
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
  // width: 100%;
  background-color: #fafafa;
  border: solid 1px #eee;
  border-radius: 4px;
  box-shadow: 0 0 4px rgb(0 0 0 / 8%) inset;
  margin-bottom: 10px;
  margin-top: 10px;
  padding: 15px;
}
</style>
