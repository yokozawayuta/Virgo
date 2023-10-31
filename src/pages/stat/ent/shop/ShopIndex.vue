<template>
  <ResultFrame>
    <el-row v-if="finish && !loading">
      <el-col :span="5">
        <Total
          :title="
            dataShowType === 'sales'
              ? $t('$hotShop_index1')
              : dataShowType === 's_item_count'
              ? $t('$sku_condition_total')
              : $t('$hotShop_index13')
          "
          :value="
            dataShowType === 'sales'
              ? numFormat(
                  isNaN(data?.summary?.condition_total / 1000)
                    ? '-'
                    : data?.summary?.condition_total / 1000
                )
              : numFormat(data?.summary?.condition_total)
          "
          :msg="$t('$hotShop_index2')"
        ></Total>
      </el-col>

      <el-col :span="6">
        <template v-if="dataShowType === 'sales'">
          <Total
            :title="$t('$hotShop_index3')"
            :value="
              numFormat(
                isNaN(data?.summary?.top_total / 1000)
                  ? '-'
                  : data?.summary?.top_total / 1000
              )
            "
            v-if="getAllAuthEnt('HotShopDouble')"
          ></Total>
          <Total
            :title="$t('$hotShop_index9')"
            :value="
              numFormat(
                isNaN(data?.summary?.top_total / 1000)
                  ? '-'
                  : data?.summary?.top_total / 1000
              )
            "
            v-else
          ></Total>
        </template>
        <template v-else-if="dataShowType === 's_item_count'">
          <Total
            :title="$t('$sku_category_top200')"
            :value="numFormat(data?.summary?.top_total)"
            v-if="getAllAuthEnt('HotShopDouble')"
          ></Total>
          <Total
            :title="$t('$sku_category_top100')"
            :value="numFormat(data?.summary?.top_total)"
            v-else
          ></Total>
        </template>
        <template v-else>
          <Total
            :title="$t('$hotShop_index14')"
            :value="numFormat(data?.summary?.top_total)"
            v-if="getAllAuthEnt('HotShopDouble')"
          ></Total>
          <Total
            :title="$t('$hotShop_index15')"
            :value="numFormat(data?.summary?.top_total)"
            v-else
          ></Total>
        </template>
      </el-col>

      <el-col :span="3">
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

      <el-col :span="3">
        <Total
          :title="$t('$hotShop_index5')"
          :value="numFormat(data?.summary?.shop_num)"
        ></Total>
      </el-col>

      <el-col :span="4">
        <Total
          :title="$t('$hotShop_index7')"
          :value="numFormat(data?.summary?.avg_price)"
        ></Total>
      </el-col>
    </el-row>

    <Table1
      v-if="finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
      @switchTab="jumpToScale"
      @refresh="getData"
    ></Table1>
  </ResultFrame>
</template>
<script>
import { reactive, toRefs } from 'vue'

import { getTrendData, STAT_URL } from 'src/api/stat.js'
import store from 'src/store/index.js'
import { NDownLoad } from 'src/util/download'
import { numFormat, getShare } from 'src/util/numFormat.js'

import ResultFrame from 'src/components/ResultFrame'

import Total from '../../component/Total'
import Table1 from './Table1'
export default {
  name: 'TrendIndex',
  components: {
    ResultFrame,
    Table1,
    Total
  },
  props: { condition: {} },
  setup(props, { emit }) {
    const state = reactive({
      loading: false,
      finish: false,
      data: {},
      dataShowType: ''
    })

    function getData() {
      const params = {
        ...props.condition,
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
          state.finish = true
          state.loading = false
        })
    }

    function handleDownload(type) {
      const params = {
        ...props.condition,
        segment_type: 'shop',
        dl_type: type
      }

      NDownLoad(params, STAT_URL.GETTRENDDATA, type)
    }

    function getAllAuthEnt(auth) {
      return store.getters['example/getAllAuthEnt'](auth)
    }
    function jumpToScale(shop) {
      emit('switchTab', shop)
    }

    return {
      ...toRefs(state),
      getData,
      handleDownload,
      numFormat,
      getShare,
      getAllAuthEnt,
      jumpToScale
    }
  }
}
</script>

<style scoped lang="scss">
.el-col {
  padding: 0 15px;
}
</style>
