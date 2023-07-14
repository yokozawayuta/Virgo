<template>
  <ResultFrame>
    <el-row v-if="finish && !loading">
      <el-col :span="6" v-if="!isSimple">
        <Total
          :title="
            dataShowType === 'sales'
              ? $t('$hotShop_index8')
              : $t('$hotShop_index16')
          "
          :value="
            dataShowType === 'sales'
              ? numFormat(data.summary.category_total / 1000)
              : numFormat(data.summary.category_total)
          "
        ></Total>
      </el-col>

      <el-col :span="6">
        <Total
          :title="
            dataShowType === 'sales'
              ? $t('$hotShop_index9')
              : $t('$hotShop_index12')
          "
          :value="
            dataShowType === 'sales'
              ? numFormat(data.summary.top_total / 1000)
              : numFormat(data.summary.top_total)
          "
        ></Total>
      </el-col>

      <el-col :span="6" v-if="!isSimple">
        <Total
          :title="$t('$hotShop_index4')"
          :value="getShare(data.summary.top_share)"
        ></Total>
      </el-col>

      <el-col :span="6">
        <Total
          :title="isSimple ? $t('$hotShop_index10') : $t('$hotShop_index11')"
          :value="numFormat(data.summary.avg_price)"
        ></Total>
      </el-col>
    </el-row>

    <Table2
      v-if="finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
      :isTag="isTag"
      :isSimple="isSimple"
      :market="condition.market"
      @refresh="getData"
    ></Table2>
  </ResultFrame>
</template>
<script>
import { reactive, toRefs } from 'vue'

import { getTrendData, STAT_URL } from 'src/api/stat.js'
import { NDownLoad } from 'src/util/download'
import { numFormat, getShare } from 'src/util/numFormat.js'

import ResultFrame from 'src/components/ResultFrame'

import Total from '../../component/Total'
import Table2 from './Table2'
export default {
  name: 'TrendIndex',
  components: {
    ResultFrame,
    Table2,
    Total
  },
  props: { condition: {}, isTag: {}, isSimple: {} },
  setup(props) {
    const state = reactive({
      loading: false,
      finish: false,
      conditionFinish: false,
      data: {},
      dataShowType: ''
    })

    function getData() {
      const params = {
        ...props.condition,
        show_type: props.condition.show_type,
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
          state.loading = false
        })
    }

    function handleDownload(type) {
      const params = {
        ...props.condition,
        show_type: props.condition.show_type,
        segment_type: 'shop',
        dl_type: type
      }
      NDownLoad(params, STAT_URL.GETTRENDDATA, type)
    }
    return {
      ...toRefs(state),
      getData,
      handleDownload,
      getShare,
      numFormat
    }
  }
}
</script>
<style scoped lang="scss">
.dateRange {
  display: flex;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;

  margin-bottom: 0px;
  color: rgba(0, 0, 0, 0.4);
}
.el-col {
  padding: 0 15px;
}
</style>
