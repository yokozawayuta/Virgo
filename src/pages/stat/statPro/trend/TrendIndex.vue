<template>
  <div id="trend-index" />
  <ResultFrame>
    <Line3
      v-if="isSimple && finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="
        (type) => {
          handleDownload(type, 'type_a')
        }
      "
      class="q-mt-md"
    ></Line3>
    <Line4
      v-if="!isSimple && finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="
        (type) => {
          handleDownload(type, 'type_a')
        }
      "
      class="q-mt-md"
    ></Line4>
    <Pie
      v-if="finish && !loading && showPieAndTable"
      :data="data"
      :showType="dataShowType"
      @download="
        (type) => {
          handleDownload(type, 'type_b')
        }
      "
      class="q-mt-md"
    ></Pie>
    <Table2
      v-if="finish && !loading && !hideTable"
      :data="data"
      :showType="dataShowType"
      @download="
        (type) => {
          handleDownload(type, 'type_b')
        }
      "
      :isSimple="isSimple"
      class="q-mt-md"
    ></Table2>
  </ResultFrame>
</template>
<script>
import { reactive, toRefs, computed } from 'vue'

import { getTrendData, STAT_URL, _handleParams } from '@/api/stat.js'
import ResultFrame from '@/components/ResultFrame'
import Line3 from '@/components/pages/stat/trend/Line3'
import Line4 from '@/components/pages/stat/trend/Line4'
import Pie from '@/components/pages/stat/trend/Pie'
import Table2 from '@/components/pages/stat/trend/Table2'
import { NDownLoad } from '@/util/download'

export default {
  name: 'TrendIndex',
  components: {
    ResultFrame,
    Line3,
    Line4,
    Table2,
    Pie
  },
  props: { condition: {}, isSimple: {} },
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
        show_type: props.condition.show_type
      }
      state.data = {}
      state.dataShowType =
        props.condition.show_type === 'hot_item_num' ? 'num' : 'sales'
      state.loading = true
      state.finish = false
      getTrendData(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
            state.finish = true
          }
          // scroll
          document
            .getElementById('trend-index')
            .scrollIntoView({ behavior: 'smooth' })
        })
        .finally(() => {
          state.loading = false
        })
    }

    function handleDownload(type, dlShowType) {
      const { keyword, ...conditionParams } = props.condition
      let params = {
        ...conditionParams,
        show_type: props.condition.show_type,
        dl_type: type
      }
      if (props.isSimple) {
        params.dl_show_type = dlShowType
      }
      params = _handleParams(params)
      NDownLoad(params, STAT_URL.GETTRENDDATA, type)
    }

    const showPieAndTable = computed(
      () => (props.condition.cid_path + '').split('@').length - 1 > 2
    )

    const hideTable = computed(() => {
      if (
        (props.condition.cid_path + '').split('@').length - 1 <= 2 &&
        props.isSimple
      ) {
        return true
      } else {
        return false
      }
    })
    return {
      ...toRefs(state),
      getData,
      handleDownload,
      showPieAndTable,
      hideTable
    }
  }
}
</script>

<style scoped lang="scss"></style>
