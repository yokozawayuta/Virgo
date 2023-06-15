<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-form label-width="120px" label-position="left" class="shop-form">
          <el-form-item :label="$t('$salesPeriod')">
            <DateRange
              v-model:startMonth="dateStart"
              v-model:endMonth="dateEnd"
              :monthArr="monthOption"
            />
          </el-form-item>
          <div class="b-flex">
            <NButton
              id=""
              type="default"
              class=""
              colorType="blue"
              @click="emitSearch()"
            >
              {{ $t('$searchItem') }}
            </NButton>
          </div>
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
  watch,
  onMounted,
  inject
} from 'vue'
import { useRoute } from 'vue-router'

import { getMonthsInRange } from 'src/util/date.js'

import { ConditionFrame, NButton, DateRange } from 'src/components/'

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
  emits: ['emitSearch'],
  setup(_, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      dateStart: inject('dateStart'),
      dateEnd: inject('dateEnd'),
      monthOption: []
    })

    const generateMonthOption = () => {
      const now = new Date()
      const last14Month = new Date()
      last14Month.setMonth(last14Month.getMonth() - 13)
      state.monthOption = getMonthsInRange(last14Month, now)
      state.dateStart = state.monthOption[0]
      state.dateEnd = state.monthOption[state.monthOption.length - 1]
    }
    generateMonthOption()

    const emitSearch = () => {
      emit('emitSearch')
    }

    watch(
      () => state.dateStart,
      () => {}
    )

    onMounted(() => {
      //
    })

    return {
      emitSearch,
      ...toRefs(state)
    }
  }
})
</script>
