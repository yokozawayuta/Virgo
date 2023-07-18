<template>
  <ConditionFrame>
    <el-row>
      <el-col :span="3" style="min-width: 160px">
        <NStatSelect
          v-model="segment_type"
          :dataList="segment"
          :size="5"
          :title="$t('$trend_index1')"
          Id="segment_type"
        ></NStatSelect>
      </el-col>
      <el-col
        :span="3"
        v-if="segment_type === 'price_segment'"
        style="min-width: 150px"
      >
        <NStatSelect
          v-model="price_segment_num"
          :dataList="priceSegment"
          :size="5"
          :title="$t('$trend_index2')"
          Id="price_segment_num"
        ></NStatSelect>
      </el-col>
      <el-col :span="3" style="min-width: 150px">
        <NStatSelect
          v-model="show_type"
          :dataList="showType"
          :size="3"
          :title="$t('$trend_index3')"
          Id="show_type"
        ></NStatSelect>
      </el-col>
      <el-col
        :span="3"
        v-if="segment_type === 'maker'"
        style="min-width: 150px"
      >
        <NStatSelect
          v-model="sort_type"
          :dataList="sortType"
          :size="3"
          :title="$t('$trend_index4')"
          Id="sort_type"
        ></NStatSelect>
      </el-col>
    </el-row>
    <div class="search-btn">
      <span @click="getData">{{ $t('$search') }}</span>
    </div>
  </ConditionFrame>
  <ResultFrame>
    <Line1
      v-if="finish && !loading"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      :key="chartKey"
      class="q-mt-md"
    ></Line1>
    <Line2
      v-if="finish && !loading"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
    ></Line2>
    <Bar1
      v-if="finish && !loading"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
    ></Bar1>
    <Table1
      v-if="finish && !loading"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
    ></Table1>
  </ResultFrame>
</template>
<script>
import { reactive, toRefs, ref, watch } from 'vue'

import { getTrendData, STAT_URL } from 'src/api/stat.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import NStatSelect from 'src/components/NStatSelect'
import ResultFrame from 'src/components/ResultFrame'

import Bar1 from './Bar1'
import Line1 from './Line1'
import Line2 from './Line2'
import Table1 from './Table1'

export default {
  name: 'TrendIndex',
  components: {
    ConditionFrame,
    ResultFrame,
    NStatSelect,
    Bar1,
    Line1,
    Line2,
    Table1
  },
  props: { condition: {} },
  setup(props) {
    function getAllAuthEnt(auth) {
      return store.getters['example/getAllAuthEnt'](auth)
    }
    const ageDisabled = ref(false)
    watch(
      [() => props.condition.date_start, () => props.condition.date_end],
      () => {
        if (![undefined, ''].includes(props.condition.date_start)) {
          const date1 = new Date(props.condition.date_start)
          const date2 = new Date('2021-02')
          if (date1 > date2) {
            ageDisabled.value = true
            return
          }
        }
        if (![undefined, ''].includes(props.condition.date_end)) {
          const date1 = new Date(props.condition.date_end)
          const date2 = new Date('2021-02')
          if (date1 > date2) {
            ageDisabled.value = true
            return
          }
        }
        ageDisabled.value = false
      },
      { immediate: true }
    )
    const segment = ref([
      {
        value: 'category',
        label: $t('$trend_index5')
      },
      {
        value: 'maker',
        label: $t('$trend_index6')
      }
    ])
    // if (props.condition.market === 'rakuten' && getAllAuthEnt('AttributeAge')) {
    //   segment.value.push({
    //     value: 'age',
    //     label: $t('$trend_index7'),
    //     disabled: computed(() => ageDisabled.value)
    //   })
    // }
    if (
      props.condition.market === 'rakuten' &&
      getAllAuthEnt('AttributeGender')
    ) {
      segment.value.push({
        value: 'gender',
        label: $t('$trend_index8')
      })
    }
    if (getAllAuthEnt('AttributePrice')) {
      segment.value.push({
        value: 'price_segment',
        label: $t('$trend_index9')
      })
    }

    const showType = [
      {
        value: 'sales',
        label: $t('$trend_index10')
      },
      {
        value: 'num',
        label: $t('$trend_index11')
      }
    ]

    const sortType = [
      {
        value: 'first_month',
        label: $t('$trend_index12')
      },
      {
        value: 'last_month',
        label: $t('$trend_index13')
      },
      {
        value: 'total',
        label: $t('$trend_index14')
      }
    ]

    const priceSegment = [
      {
        value: 2,
        label: $t('$trend_index15', { num: 2 })
      },
      {
        value: 3,
        label: $t('$trend_index15', { num: 3 })
      },
      {
        value: 4,
        label: $t('$trend_index15', { num: 4 })
      },
      {
        value: 5,
        label: $t('$trend_index15', { num: 5 })
      },
      {
        value: 6,
        label: $t('$trend_index15', { num: 6 })
      },
      {
        value: 7,
        label: $t('$trend_index15', { num: 7 })
      },
      {
        value: 8,
        label: $t('$trend_index15', { num: 8 })
      },
      {
        value: 9,
        label: $t('$trend_index15', { num: 9 })
      },
      {
        value: 10,
        label: $t('$trend_index15', { num: 10 })
      }
    ]

    const conditionState = reactive({
      segment_type: 'category',
      price_segment_num: 10,
      show_type: 'sales',
      sort_type: 'total'
    })

    const state = reactive({
      loading: false,
      finish: false,
      data: {},
      dataSegmentType: '',
      dataShowType: '',
      chartKey: 0
    })

    function getData() {
      const params = {
        ...props.condition,

        segment_type: conditionState.segment_type,
        show_type: conditionState.show_type
      }
      if (conditionState.segment_type === 'maker') {
        params.sort_type = conditionState.sort_type
      }
      if (conditionState.segment_type === 'price_segment') {
        params.price_segment_num = conditionState.price_segment_num
      }

      state.data = {}
      state.dataSegmentType = params.segment_type
      state.dataShowType = params.show_type
      state.loading = true
      state.finish = false

      getTrendData(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
            state.finish = true
            state.chartKey++
          }
        })
        .finally(() => {
          state.loading = false
        })
    }

    function handleDownload(type) {
      const params = {
        ...props.condition,
        segment_type: conditionState.segment_type,
        show_type: conditionState.show_type,
        dl_type: type
      }
      if (conditionState.segment_type === 'maker') {
        params.sort_type = conditionState.sort_type
      }
      if (conditionState.segment_type === 'price_segment') {
        params.price_segment_num = conditionState.price_segment_num
      }

      NDownLoad(params, STAT_URL.GETTRENDDATA, type)
    }

    return {
      segment,
      sortType,
      showType,
      priceSegment,
      ...toRefs(state),
      ...toRefs(conditionState),
      getData,
      handleDownload
    }
  }
}
</script>

<style scoped lang="scss">
.el-col {
  padding: 0 15px;
}
</style>
