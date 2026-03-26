<template>
  <div id="shop-index" />
  <ResultFrame>
    <el-row v-if="finish && !loading">
      <el-col :span="5" v-if="dataShowType !== 's_item_count'">
        <Total
          :title="
            dataShowType === 'sales'
              ? $t('$hotShop_index1')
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
        ></Total>
      </el-col>

      <el-col :span="6" v-if="dataShowType !== 's_item_count'">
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
            v-if="getAllAuth('HotShopDouble')"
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

        <template v-else>
          <Total
            :title="$t('$hotShop_index14')"
            :value="numFormat(data?.summary?.top_total)"
            v-if="getAllAuth('HotShopDouble')"
          ></Total>
          <Total
            :title="$t('$hotShop_index15')"
            :value="numFormat(data?.summary?.top_total)"
            v-else
          ></Total>
        </template>
      </el-col>

      <el-col :span="3" v-if="dataShowType !== 's_item_count'">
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

import Total from '../../component/Total'
import Table1 from './Table1'

import { getTrendData, dlGetTrendData } from '@/api/stat.js'
import ResultFrame from '@/components/ResultFrame'
import store from '@/store/index.js'
import { numFormat, getShare } from '@/util/numFormat.js'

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
      const { keyword, ...conditionParams } = props.condition
      const params = {
        ...conditionParams,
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

            // scroll
            document
              .getElementById('shop-index')
              .scrollIntoView({ behavior: 'smooth' })
          }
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
        segment_type: 'shop',
        dl_type: type
      }

      dlGetTrendData(params, type)
    }

    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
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
      getAllAuth,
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
