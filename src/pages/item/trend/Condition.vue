<template>
  <ConditionFrame>
    <el-form label-position="left">
      <el-form-item label="レポート">
        <el-radio-group v-model="reportType">
          <el-radio :label=1>月次</el-radio>
          <el-radio :label=2>日次</el-radio>
        </el-radio-group>
      </el-form-item>
      <template v-if="reportType == 1">
        <el-form-item label="期間選択">
          <DateRange
            v-model:startMonth="startMonth"
            v-model:endMonth="endMonth"
            @update:endMonth="updateMonth"
            :monthArr="monthOptions"
          ></DateRange>
        </el-form-item>
      </template>
      <template v-else>
        <el-form-item label="日時">
          <NDatePicker v-model="startDate" @change="updateDate(startDate)"></NDatePicker>
           &nbsp;~&nbsp;
          <NDatePicker v-model="endDate" @change="updateDate(startDate)"></NDatePicker>
        </el-form-item>
      </template>
      <el-row :gutter="10" class="btn-wrapper">
        <el-col :span="24">
          <NButton
            id=""
            type="default"
            class=""
            colorType="blue"
          >
            {{ $t('$search') }}
          </NButton>
        </el-col>
      </el-row>
    </el-form>
  </ConditionFrame>
</template>

<script>
import { defineComponent, inject, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import DateRange from 'src/components/DateRange.vue'
import NDatePicker from 'src/components/form/NDatePicker.vue'
import { getDateRange as getDateRangeApi } from 'src/api/stat.js'
// import { getMonthsInRange } from 'src/util/date.js'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NButton,
    DateRange,
    NDatePicker
  },
  setup() {
    const route = useRoute()
    // trend/index.vueで作成したprovideを参照
    const reportType = ref(inject('reportType'))
    const market = route.query?.Cpage
    console.log(market)

    const updateDate = (dateValue) => {
      console.log(dateValue)
    }

    const updateMonth = (startMonth) => {
      console.log(startMonth)
    }

    // 月選択の初期値
    // 通信後埋める
    const monthOptions = ref([])

    onMounted(() => {
      const monthOptions = async () => {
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
          console.log(startMonthDate, endMonthDate)
          // monthOptions = ref(getMonthsInRange(startMonthDate, endMonthDate))
        } catch (e) {
          console.log(e)
        }
      }
      monthOptions()
    })

    // FIXME: 初期値はまだ仮
    const startDate = ref('2023-05-11')
    const endDate = ref('2023-05-30')
    const startMonth = ref('2023-04')
    const endMonth = ref('2023-05')

    // FIXME: まずは仮で取得
    // 最終的にはindex.vueで取得の予定
    // 月の範囲を取得

    return {
      reportType,
      startDate,
      endDate,
      startMonth,
      endMonth,
      monthOptions,
      updateDate,
      updateMonth
    }
  }
})
</script>
<style scoped lang="scss">
</style>
