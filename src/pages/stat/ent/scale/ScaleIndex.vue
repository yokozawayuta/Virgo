<template>
  <ConditionFrame>
    <el-row>
      <el-col :span="3">
        <NStatSelect
          v-model="segment_type"
          :dataList="segment"
          :size="5"
          :title="$t('$trend_index1')"
          Id="segment_type"
        ></NStatSelect
      ></el-col>
      <el-col :span="3" :offset="1" v-if="segment_type === 'price_segment'">
        <NStatSelect
          v-model="price_segment_num"
          :dataList="priceSegment"
          :size="5"
          :title="$t('$trend_index2')"
          Id="price_segment_num"
        ></NStatSelect
      ></el-col>
      <el-col :span="3" :offset="1">
        <NStatSelect
          v-model="show_type"
          :dataList="showType"
          :size="3"
          :title="$t('$trend_index3')"
          Id="show_type"
        ></NStatSelect
      ></el-col>
      <el-col :span="3" :offset="1" v-if="segment_type === 'maker'">
        <NStatSelect
          v-model="sort_type"
          :dataList="sortType"
          :size="3"
          :title="$t('$trend_index4')"
          Id="sort_type"
        ></NStatSelect
      ></el-col>
    </el-row>
    <div class="search-btn">
      <span @click="getData">{{ $t('$search') }}</span>
    </div>
  </ConditionFrame>
  <ResultFrame :loading="loading">
    <Bar1
      v-if="finish && !loading"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      @research ="handleResearch"
      class="q-mt-md"
    ></Bar1>
    <Pie1
      v-if="finish && !loading && dataSegmentType === 'maker'"
      :title="$t('$scale_pie1')"
      :containOther="true"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
    ></Pie1>
    <Pie1
      v-if="finish && !loading"
       :title=" dataSegmentType === 'maker' ? $t('$scale_index1'):$t('$scale_pie1')"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
    ></Pie1>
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
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import NStatSelect from 'src/components/NStatSelect'
import Bar1 from './Bar1.vue'
import Pie1 from './Pie1.vue'
import Table1 from './Table1.vue'
import { getScaleData, dlTrendDataByHref, dlTrendData } from 'src/api/stat.js'
import { reactive, toRefs, onMounted } from 'vue'
import { isSupported } from 'src/api/makerGrowth'
import { CODE } from 'src/api/code.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
const download = require('downloadjs')
export default {
  name: 'TrendIndex',
  components: {
    ConditionFrame,
    ResultFrame,
    NStatSelect,
    Bar1,
    Pie1,
    Table1
  },
  emits: ['research'],
  props: { condition: {} },
  setup(props, { emit }) {
    const segment = [
      {
        value: 'category',
        label: $t('$trend_index5')
      },
      {
        value: 'maker',
        label: $t('$trend_index6')
      },
      {
        value: 'price_segment',
        label: $t('$trend_index9')
      }
    ]
    if (props.condition.market === 'rakuten') {
      segment.splice(2, 0, {
        value: 'age',
        label: $t('$trend_index7')
      })
      segment.splice(3, 0, {
        value: 'gender',
        label: $t('$trend_index8')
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
      price_segment_num: 2,
      show_type: 'sales',
      sort_type: 'first_month'
    })

    const state = reactive({
      loading: false,
      finish: false,
      data: {},
      dataSegmentType: '',
      dataShowType: ''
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
      getScaleData(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
            state.finish = true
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

      if (!isSupported('ArrayBuffer') || !isSupported('Blob')) {
        dlTrendDataByHref(params)
      } else {
        dlTrendData(params).then((resp) => {
          try {
            let data = {}
            const res = resp.data
            const enc = new TextDecoder('utf-8')
            data = JSON.parse(enc.decode(new Uint8Array(res))) || {}
            if (data?.code) {
              if (
                data.code === CODE.DATE_NO_AUTH ||
                data.code === CODE.CID_NO_AUTH ||
                data.code === CODE.PARAMSERROR
              ) {
                store.commit('example/setError', $t('$paramsInValid'))
              } else if (data.code === CODE.DL_NO_AUTH) {
                store.commit('example/setError', data.message)
              }
              return
            }
          } catch {
            const arrayBufferView = new Uint8Array(resp.data)
            if (type === 'csv') {
              download(
                new Blob([resp.data], { type: 'text/csv;charset=utf-8' }),
                new Date().getTime() + '.csv'
              )
            } else if (type === 'xls') {
              const result = new Blob([arrayBufferView], {
                type: 'application/vnd.ms-excel;charset=utf-8'
              })
              download(result, new Date().getTime() + '.xlsx')
            }
          }
        })
      }
    }

    function handleResearch(params) {
      emit('research', params)
    }

    onMounted(() => {
      getData()
    })

    return {
      segment,
      sortType,
      showType,
      priceSegment,
      ...toRefs(state),
      ...toRefs(conditionState),
      getData,
      handleDownload,
      handleResearch
    }
  }
}
</script>

<style scoped lang="scss"></style>
