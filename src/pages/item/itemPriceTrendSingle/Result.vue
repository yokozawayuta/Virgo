<template>
  <ResultFrame>
    <DailyChart :isLoading="isLoading" :resultState="resultState" />
  </ResultFrame>
  <div class="month-condition">
    <el-row>
      <el-col :span="24">
        <el-form label-position="left">
          <el-form-item :label="$t('$selectPeriod')">
            <DateRange />
          </el-form-item>
          <NButton
            id=""
            type="default"
            class=""
            colorType="blue"
            @click="getResult"
          >
            {{ $t('$search') }}
          </NButton>
        </el-form>
      </el-col>
    </el-row>
    <el-row :gutter="10" class="btn-wrapper">
      <el-col :span="24"></el-col>
    </el-row>
  </div>
  <MonthlyChart :isLoading="isLoading" :resultState="resultState" />
</template>

<script>
import { defineComponent } from 'vue'

import { DateRange, NButton } from 'src/components'

import ResultFrame from 'src/components/ResultFrame.vue'

import DailyChart from './DailyChart.vue'
import MonthlyChart from './MonthlyChart.vue'

export default defineComponent({
  components: {
    ResultFrame,
    DailyChart,
    NButton,
    DateRange,
    MonthlyChart
  },
  props: {
    isLoading: {
      type: Boolean,
      require: true
    },
    resultState: {
      require: true
    }
  },
  setup(props, { emits }) {}
})
</script>

<style lang="scss" scoped>
.month-condition {
  // width: 100%;
  padding: 15px;
  background-color: #fafafa;
  box-shadow: 0 0 4px rgb(0 0 0 / 8%) inset;
  border: solid 1px #eee;
  border-radius: 4px;
  margin-top: 10px;
  margin-bottom: 10px;
}
</style>
