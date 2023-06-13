<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form class="form" label-position="right" label-width="120px">
          <el-form-item :label="$t('$rankPeriod')">
            <NSelect
              v-model="date"
              :dataList="monthOption"
              class="select-Width1 q-mr-md"
              @change="getMonthDateRange(date)"
            ></NSelect>
            <NButton
              id=""
              type="default"
              class=""
              colorType="blue"
              @click="emitSearch()"
            >
              {{ $t('$searchItem') }}
            </NButton>
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
  </ConditionFrame>
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  ref,
  watch,
  onMounted,
  inject
} from 'vue'
import { useRoute } from 'vue-router'

import { getMonthsInRange } from 'src/util/date.js'

import { ConditionFrame, NButton } from 'src/components/'
import NSelect from 'src/components/form/NSelect'

export default defineComponent({
  name: '',
  components: {
    ConditionFrame,
    NButton,
    NSelect
  },
  provides: [],
  props: {},
  emits: ['emitSearch'],
  setup(_, { emit }) {
    const route = useRoute()
    const test = ref()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      date: inject('date'),
      dateList: [],
      dateStart: inject('dateStart'),
      dateEnd: inject('dateEnd'),
      monthOption: []
    })

    const generateMonthOption = () => {
      const now = new Date()
      const last12Month = new Date()
      last12Month.setMonth(last12Month.getMonth() - 11)
      const range = getMonthsInRange(last12Month, now)
      state.monthOption = range.map((item) => {
        return {
          label: item,
          value: item
        }
      })
    }
    generateMonthOption()

    const getMonthDateRange = (yyyymm) => {
      const [year, month] = yyyymm.split('-')
      const startDate = new Date(year, month - 1, 2)
      const endDate = new Date(year, month, 1)
      const startStr = startDate.toISOString().substr(0, 10)
      const endStr = endDate.toISOString().substr(0, 10)
      state.dateStart = startStr
      state.dateEnd = endStr
    }

    const emitSearch = () => {
      emit('emitSearch')
    }

    watch(
      () => test,
      () => {}
    )

    onMounted(() => {
      //
    })
    return {
      getMonthDateRange,
      emitSearch,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped>
:deep(.el-form label) {
  color: #000;
  font-weight: bold;
  justify-content: flex-start;
}
</style>
