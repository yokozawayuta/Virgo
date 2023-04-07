<template>
  <ConditionFrame>
    <el-row>
      <el-col :span="3">
        <NStatSelect
          v-model="show_type"
          :dataList="showType"
          :size="3"
          :title="$t('$trend_index3')"
          Id="show_type"
        ></NStatSelect
      ></el-col>
      <el-col :span="3" :offset="1">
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
    <el-row  v-if="finish && !loading">
      <el-col :span="4">
        <Total
          :title="$t('$hotShop_index1')"
          :value="data.summary.condition_total"
          :msg="$t('$hotShop_index2')"
        ></Total>
      </el-col>

      <el-col :span="4">
        <Total :title="$t('$hotShop_index3')" :value="data.summary.top_total"></Total>
      </el-col>

      <el-col :span="4">
        <Total :title="$t('$hotShop_index4')" :value="data.summary.top_share"></Total>
      </el-col>

      <el-col :span="4">
        <Total :title="$t('$hotShop_index5')" :value="data.summary.shop_num"></Total>
      </el-col>

      <el-col :span="4">
        <Total :title="$t('$hotShop_index6')" :value="data.summary.item_num"></Total>
      </el-col>
      <el-col :span="4">
        <Total :title="$t('$hotShop_index7')" :value="data.summary.avg_price"></Total>
      </el-col>
    </el-row>

    <Table1
      v-if="finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
    ></Table1>
  </ResultFrame>
</template>
<script>
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import NStatSelect from 'src/components/NStatSelect'
import Table1 from './Table1'
import { getTrendData, dlTrendDataByHref, dlTrendData } from 'src/api/stat.js'
import { reactive, toRefs, onMounted } from 'vue'
import { isSupported } from 'src/api/makerGrowth'
import { CODE } from 'src/api/code.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import Total from '../../component/Total'
const download = require('downloadjs')
export default {
  name: 'TrendIndex',
  components: {
    ConditionFrame,
    ResultFrame,
    NStatSelect,
    Table1,
    Total
  },
  props: { condition: {} },
  setup(props) {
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

    const conditionState = reactive({
      show_type: 'sales',
      sort_type: 'first_month'
    })

    const state = reactive({
      loading: false,
      finish: false,
      data: {},
      dataShowType: ''
    })

    function getData() {
      const params = {
        ...props.condition,

        show_type: conditionState.show_type,
        sort_type: conditionState.sort_type,
        segment_type: 'shop'
      }

      state.data = {}

      state.dataShowType = params.show_type
      state.loading = true
      state.finish = false
      getTrendData(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
            state.finish = true
          }
        })
        .finally(() => {
          console.log(1)
          state.loading = false
        })
    }

    function handleDownload(type) {
      const params = {
        ...props.condition,
        show_type: conditionState.show_type,
        sort_type: conditionState.sort_type,
        segment_type: 'shop',
        dl_type: type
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

    onMounted(() => {
      getData()
    })

    return {
      sortType,
      showType,
      ...toRefs(state),
      ...toRefs(conditionState),
      getData,
      handleDownload
    }
  }
}
</script>

<style scoped lang="scss"></style>
