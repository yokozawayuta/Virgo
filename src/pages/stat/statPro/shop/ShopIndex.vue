<template>
  <div id="shop-index" />
  <ResultFrame>
    <el-row v-if="finish && !loading">
      <el-col :span="6" v-if="!isSimple">
        <Total
          :title="
            dataShowType === 'sales'
              ? $t('$hotShop_index8')
              : dataShowType === 's_item_count'
              ? $t('$sku_category_total')
              : $t('$hotShop_index16')
          "
          :value="
            dataShowType === 'sales'
              ? numFormat(
                  isNaN(data?.summary?.category_total / 1000)
                    ? '-'
                    : data?.summary?.category_total / 1000
                )
              : numFormat(data?.summary?.category_total)
          "
        ></Total>
      </el-col>

      <el-col :span="6">
        <Total
          :title="
            dataShowType === 'sales'
              ? $t('$hotShop_index9')
              : dataShowType === 's_item_count'
              ? $t('$sku_category_top100')
              : $t('$hotShop_index12')
          "
          :value="
            dataShowType === 'sales'
              ? numFormat(
                  isNaN(data?.summary?.top_total / 1000)
                    ? '-'
                    : data?.summary?.top_total / 1000
                )
              : numFormat(data?.summary?.top_total)
          "
        ></Total>
      </el-col>

      <el-col :span="6" v-if="!isSimple">
        <Total
          :title="$t('$hotShop_index4')"
          :value="
            getShare(
              isNaN(data?.summary?.top_share / 1)
                ? '-'
                : data?.summary?.top_share / 1
            )
          "
        ></Total>
      </el-col>

      <el-col :span="6">
        <Total
          :title="isSimple ? $t('$hotShop_index10') : $t('$hotShop_index11')"
          :value="numFormat(data?.summary?.avg_price)"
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

import Total from '../../component/Total'
import Table2 from './Table2'

import { getScaleData, dlGetScaleData } from '@/api/stat.js'
import ResultFrame from '@/components/ResultFrame'
import { numFormat, getShare } from '@/util/numFormat.js'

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
      const { keyword, ...conditionParams } = props.condition
      const params = {
        ...conditionParams,
        show_type: props.condition.show_type,
        segment_type: 'shop'
      }

      state.data = {}

      state.dataShowType = params.show_type
      state.loading = true
      state.finish = false
      getScaleData(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
            state.finish = true
          }
          // scroll
          document
            .getElementById('shop-index')
            .scrollIntoView({ behavior: 'smooth' })
        })
        .finally(() => {
          state.finish = true
          state.loading = false
        })
    }

    function handleDownload(type) {
      const { keyword, ...conditionParams } = props.condition
      const params = {
        ...conditionParams,
        show_type: props.condition.show_type,
        segment_type: 'shop',
        dl_type: type
      }
      dlGetScaleData(params, type)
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
  color: rgb(0 0 0 / 40%);
  display: flex;
  font-size: 12px;
  font-weight: 700;
  justify-content: center;
  margin-bottom: 0;
}

.el-col {
  padding: 0 15px;
}
</style>
