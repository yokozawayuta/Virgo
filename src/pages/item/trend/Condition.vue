<template>
  <ConditionFrame>
    <el-form label-position="left">
      <el-form-item label="レポート">
        <el-radio-group v-model="condition.reportType">
          <el-radio :label=1>月次</el-radio>
          <el-radio :label=2>日次</el-radio>
        </el-radio-group>
      </el-form-item>
      <template v-if="condition.reportType == 1">
        <el-form-item label="期間選択">
          <DateRange
            v-model:startMonth="condition.startMonth"
            v-model:endMonth="condition.endMonth"
            @update:startMonth="updateStartMonth"
            @update:endMonth="updateEndMonth"
            :monthArr="monthOptions"
          ></DateRange>
        </el-form-item>
      </template>
      <template v-else>
        <el-form-item label="日時">
          <NDatePicker v-model="condition.startDate" @change="updateStartDate"></NDatePicker>
           &nbsp;~&nbsp;
          <NDatePicker v-model="condition.endDate" @change="updateDate"></NDatePicker>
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
import { computed, defineComponent, onMounted, ref } from 'vue'
import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import DateRange from 'src/components/DateRange.vue'
import NDatePicker from 'src/components/form/NDatePicker.vue'
import { getDateRange as getDateRangeApi } from 'src/api/stat.js'
import { getMonthsInRange } from 'src/util/date.js'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NButton,
    DateRange,
    NDatePicker
  },
  props: {
    conditionState: {}
  },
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

    // 初期の選択肢はなし
    // 通信後選択内容を埋める
    const monthOptions = ref([])
    const getMonthOptions = async () => {
      try {
        const { data } = await getDateRangeApi({
          market: 'rakuten'
        })
        const { code } = data
        if (code !== 20000) {
          // FIXME: error処理をかく
        }
        const { startMonth, endMonth } = data.data
        const startMonthDate = new Date(startMonth)
        const endMonthDate = new Date(endMonth)
        monthOptions.value = getMonthsInRange(startMonthDate, endMonthDate)
      } catch (e) {
        // FIXME: error処理をかく
      }
    }

    // なぜonMountedに通信を書くのか？
    // 初期表示時を軽くしたいという意図
    onMounted(() => {
      getMonthOptions()
    })

    // FIXME: まずは仮で取得
    // 最終的にはindex.vueで取得の予定
    // 月の範囲を取得

    return {
      monthOptions,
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
</style>
