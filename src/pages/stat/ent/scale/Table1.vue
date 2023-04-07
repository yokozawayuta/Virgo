<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <q-icon name="fas fa-list"></q-icon>{{$t('$scale_table1')}}
      </template>

      <template #content>
        <NTable :tableName="tableName" :tableData="result" border  :header-cell-style="{ background: '#f5f7fa' }"  @changeSort="handleSort" :defaultSort="defaultSort" v-if="finish"></NTable>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import { reactive, toRefs, nextTick } from 'vue'
import { numFormat, getShare } from 'src/util/numFormat.js'
import { cloneDeep } from 'lodash'
import { $t } from 'src/boot/i18n'
export default {
  name: 'Table1',
  components: {
    ChartFrame,
    NTable
  },
  props: {
    data: {},
    segmentType: {},
    showType: {
      default: 'sales'
    }
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: [{
        label: '',
        width: 'auto',
        prop: 'title',
        render(h, row) {
          return <div style="font-weight:700">{row.title}</div>
        }
      },
      {
        label: props.showType === 'sales' ? $t('$trend_table4') : $t('$trend_table5'),
        width: 400,
        align: 'right',
        prop: props.showType,
        sortable: 'custom'
      },
      {
        label: $t('$trend_table3'),
        width: 400,
        align: 'right',
        prop: props.showType + '_share',
        sortable: 'custom'
      }],
      finish: true,
      defaultSort: { prop: '', order: '' }
    })

    function geneData() {
      const dataTmp = cloneDeep(props.data.list)
      if (props.segmentType === 'maker') {
        dataTmp.push(props.data.total_data.top_sum)
        dataTmp.push(props.data.total_data.other_sum)
      }

      dataTmp.push(props.data.total_data.category_sum)
      dataTmp.push(props.data.total_data.category_sum_cut)
      dataTmp.forEach((item, index) => {
        const dataObj = {
          title: item.title,
          [props.showType]: props.showType === 'sales' ? numFormat(item[props.showType] / 1000, 2) : numFormat(item[props.showType], 2),
          [props.showType + '_o']: item[props.showType],
          [props.showType + '_share']: getShare(item[props.showType + '_share'], '-'),
          [props.showType + '_share_o']: item[props.showType + '_share']
        }
        state.result.push(dataObj)
      })
    }
    function handleSort({ prop, order }) {
      state.defaultSort.prop = prop
      state.defaultSort.order = order
      state.finish = false
      const propo = prop + '_o'
      function compareFunc(a, b) {
        if (a[propo] === null || a[propo] === '-') {
          return order === 'ascending' ? 1 : -1
        } if (b[propo] === null || b[propo] === '-') {
          return order === 'ascending' ? -1 : 1
        }
        if (a[propo] > b[propo]) {
          return order === 'ascending' ? -1 : 1
        } else if (b[propo] > a[propo]) {
          return order === 'ascending' ? 1 : -1
        } else {
          return 0
        }
      }
      state.result.sort(compareFunc)
      nextTick(() => { state.finish = true })
    }
    geneData()
    function emitDownload(type) {
      emit('download', type)
    }

    return {
      ...toRefs(state),
      emitDownload,
      handleSort
    }
  }
}
</script>
