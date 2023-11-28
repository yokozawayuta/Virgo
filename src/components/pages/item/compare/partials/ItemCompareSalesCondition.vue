<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form label-width="120px" label-position="left" class="shop-form">
          <el-form-item :label="$t('$salesPeriod')">
            <DateRange
              v-model:startMonth="dateStart"
              v-model:endMonth="dateEnd"
              :monthArr="monthOption"
              class="q-mr-md"
              @validate="validate"
            />
            <NButton type="default" colorType="blue" @click="emitSearch()">
              {{ $t('$search') }}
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
  inject,
  nextTick,
  computed
} from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'quasar'

import store from 'src/store/index.js'
import { getMonthsInRange } from 'src/util/date.js'

import { ConditionFrame, NButton, DateRange } from 'src/components/'

import { getLocal } from 'src/pages/shop/list/compare/compare'

export default defineComponent({
  name: 'SalesCondition',
  components: {
    ConditionFrame,
    NButton,
    DateRange
  },
  provides: [],
  injects: ['dateStart', 'dateEnd'],
  props: {},
  emits: ['emitSearch', 'validate'],
  setup(_, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      dateStart: inject('dateStart'),
      dateEnd: inject('dateEnd'),
      monthOption: [],
      passValidate: true
    })

    const OtherPeriod = computed(() =>
      store.getters['example/getAllAuthPro']('OtherPeriod')
    )
    const lastMax = () => {
      if (OtherPeriod.value) {
        return 13
      } else {
        return 5
      }
    }

    const generateMonthOption = () => {
      // const now = new Date()
      // const last14Month = new Date()
      // last14Month.setMonth(last14Month.getMonth() - lastMax())
      // state.monthOption = getMonthsInRange(last14Month, now)
      // state.dateStart = state.monthOption[0]
      // state.dateEnd = state.monthOption[state.monthOption.length - 1]
      const monthRange = getLocal(state.market + 'shop-dateRange').monthRange
      state.monthOption = getMonthsInRange(monthRange.start, monthRange.end)
      state.dateStart =
        state.monthOption[
          state.monthOption.length - 1 > lastMax()
            ? state.monthOption.length - lastMax()
            : 0
        ]
      state.dateEnd = state.monthOption[state.monthOption.length - 1]
    }
    generateMonthOption()

    const emitSearch = debounce(() => {
      if (!state.passValidate) {
        return
      }
      emit('emitSearch')
    }, 500)
    emitSearch()
    const validate = () => {
      nextTick(() => {
        state.passValidate = true
        if (state.dateStart && state.dateEnd) {
          const date1 = new Date(state.dateStart)
          const date2 = new Date(state.dateEnd)
          if (Date.parse(date1) > Date.parse(date2)) {
            state.passValidate = false
          }
        }
      })
      emit('validate')
    }

    return {
      validate,
      emitSearch,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
:deep(.margin_6) {
  margin: 6px !important;
}

:deep(.el-form-item) {
  margin-bottom: 0;
}

:deep(.el-form-item__label) {
  align-items: center;
  height: 44px;
}

:deep(.errorMsg) {
  margin-left: 6px;
}

:deep(.el-input__wrapper) {
  width: 116px;
}

.errorMsg {
  color: red;
}

.errorMsg1 {
  line-height: 44px;
}
</style>
