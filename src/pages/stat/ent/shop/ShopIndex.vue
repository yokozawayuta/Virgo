<template>
  <ConditionFrame>
    <el-row>
      <el-col :span="3" style="min-width: 160px">
        <NStatSelect
          v-model="show_type"
          :dataList="showType"
          :size="3"
          :title="$t('$trend_index3')"
          Id="show_type"
        ></NStatSelect>
      </el-col>
      <el-col :span="3" style="min-width: 150px">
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
    <el-row v-if="finish && !loading">
      <el-col :span="4">
        <Total
          :title="
            dataShowType === 'sales'
              ? $t('$hotShop_index1')
              : $t('$hotShop_index13')
          "
          :value="
            dataShowType === 'sales'
              ? numFormat(data.summary.condition_total / 1000)
              : numFormat(data.summary.condition_total)
          "
          :msg="$t('$hotShop_index2')"
        ></Total>
      </el-col>

      <el-col :span="4">
        <template v-if="dataShowType === 'sales'">
          <Total
            :title="$t('$hotShop_index3')"
            :value="numFormat(data.summary.top_total / 1000)"
            v-if="getAllAuthEnt('HotShopDouble')"
          ></Total>
          <Total
            :title="$t('$hotShop_index9')"
            :value="numFormat(data.summary.top_total / 1000)"
            v-else
          ></Total>
        </template>
        <template v-else>
          <Total
            :title="$t('$hotShop_index14')"
            :value="numFormat(data.summary.top_total)"
            v-if="getAllAuthEnt('HotShopDouble')"
          ></Total>
          <Total
            :title="$t('$hotShop_index15')"
            :value="numFormat(data.summary.top_total)"
            v-else
          ></Total>
        </template>
      </el-col>

      <el-col :span="4">
        <Total
          :title="$t('$hotShop_index4')"
          :value="getShare(data.summary.top_share)"
        ></Total>
      </el-col>

      <el-col :span="4">
        <Total
          :title="$t('$hotShop_index5')"
          :value="numFormat(data.summary.shop_num)"
        ></Total>
      </el-col>

      <el-col :span="4">
        <Total
          :title="$t('$hotShop_index6')"
          :value="numFormat(data.summary.item_num)"
        ></Total>
      </el-col>
      <el-col :span="4">
        <Total
          :title="$t('$hotShop_index7')"
          :value="numFormat(data.summary.avg_price)"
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
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { NDownLoad } from 'src/util/download'
import { numFormat, getShare } from 'src/util/numFormat.js'

import ConditionFrame from 'src/components/ConditionFrame'
import NStatSelect from 'src/components/NStatSelect'
import ResultFrame from 'src/components/ResultFrame'

import Total from '../../component/Total'
import Table1 from './Table1'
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
  setup(props, { emit }) {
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
      sort_type: 'total'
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

      NDownLoad(params, STAT_URL.GETTRENDDATA, type)
    }

    function getAllAuthEnt(auth) {
      return store.getters['example/getAllAuthEnt'](auth)
    }
    function jumpToScale(shop) {
      emit('switchTab', shop)
    }

    return {
      sortType,
      showType,
      ...toRefs(state),
      ...toRefs(conditionState),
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
