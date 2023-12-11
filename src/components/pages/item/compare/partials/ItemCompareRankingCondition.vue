<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form class="form" label-position="right" label-width="120px">
          <el-form-item :label="$t('$rankPeriod')">
            <NSelect
              v-model="month"
              :dataList="monthOption"
              class="select-Width1 q-mr-md"
              @change="getMonthDateRange(month)"
            ></NSelect>
            <NButton
              id=""
              type="default"
              class=""
              colorType="blue"
              @click="emitSearch()"
            >
              {{ $t('$search') }}
            </NButton>
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
  </ConditionFrame>
</template>
<script>
import { defineComponent, reactive, toRefs, watch, inject } from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'quasar'

import { getMonthsInRange } from 'src/util/date.js'

import { ConditionFrame, NButton } from 'src/components/'
import NSelect from 'src/components/form/NSelect'

import { getLocal } from 'src/pages/shop/list/compare/compare'
export default defineComponent({
  name: 'RankingCondition',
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
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      month: inject('month'),
      dayStart: inject('dayStart'),
      dayEnd: inject('dayEnd'),
      monthOption: []
    })

    // const OtherPeriod = computed(() =>
    //   store.getters['example/getAllAuthPro']('OtherPeriod')
    // )
    // const lastMax = () => {
    //   if (OtherPeriod.value) {
    //     return 13
    //   } else {
    //     return 5
    //   }
    // }

    const generateMonthOption = () => {
      // const now = new Date()
      // const last14Month = new Date()
      // last14Month.setMonth(last14Month.getMonth() - lastMax())
      // const range = getMonthsInRange(last14Month, now)
      // state.monthOption = range.map((item) => {
      //   return {
      //     label: item,
      //     value: item
      //   }
      // })
      const monthRange = getLocal(state.market + 'shop-dateRange').monthRange
      state.monthOption = getMonthsInRange(monthRange.start, monthRange.end)
      state.monthOption = state.monthOption.map((item) => {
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
      const today = new Date()
      const oneDay = 24 * 60 * 60 * 1000
      const timeZone = 9 * 60 * 60 * 1000
      const twoDaysAgo = new Date(today.getTime() - 2 * oneDay + timeZone)
      const startStr = startDate.toISOString().substr(0, 10)
      const endStr = endDate.toISOString().substr(0, 10)
      const twoDaysAgoStr = twoDaysAgo.toISOString().substr(0, 10)
      state.dayStart = startStr
      if (endStr.split('-')[1] === twoDaysAgoStr.split('-')[1]) {
        state.dayEnd = twoDaysAgoStr
      } else {
        state.dayEnd = endStr
      }
    }

    const init = () => {
      const date = new Date()
      const yearMonth =
        date.getFullYear() + '-' + ('0' + (date.getMonth() + 1)).slice(-2)
      state.month = yearMonth
      getMonthDateRange(yearMonth)
      emit('emitSearch', false)
    }
    init()

    const emitSearch = debounce(() => {
      emit('emitSearch', true)
    }, 500)

    watch(
      () => state.month,
      () => {
        if (state.month) {
          getMonthDateRange(state.month)
        }
      }
    )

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
  align-items: center;
  color: #000;
  font-weight: bold;
  height: 44px;
  justify-content: flex-start;
  padding-left: 10px;
}

:deep(.el-form-item) {
  margin-bottom: 0;
}
</style>
