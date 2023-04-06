<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title> <q-icon name="fas fa-list"></q-icon>リスト </template>

      <template #content>
        <NTable :tableName="tableName" :tableData="result"></NTable>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import { reactive, toRefs } from 'vue'
import { numFormat, getShare } from 'src/util/numFormat.js'
import { cloneDeep } from 'lodash'
// import { $t } from 'src/boot/i18n'
export default {
  name: 'Table1',
  components: {
    ChartFrame,
    NTable
  },
  props: {
    data: {},
    showType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: [{
        label: props.showType === 'sales' ? 'ジャンル内階層規模 [売上指数（千円）]' : 'ジャンル内階層規模 [商品ランク入り数]',
        children: [
          {
            label: 'ジャンル名',
            width: 'auto',
            prop: 'title',
            render(h, row) {
              return <div style="font-weight:700">{row.title}</div>
            }

          },
          {
            label: '',
            width: 400,
            headerRender() {
              if (props.showType === 'sales') {
                return (<div>売上指数（千円）<Tooltip msg="楽天のランキング順位、レビュー数、価格、トレンドから算出した過去の売上推定値です"></Tooltip></div>)
              } else {
                return (<div>商品ランク入り数<Tooltip msg="指定された期間内に楽天市場で該当ジャンルの商品がランキング入りした回数を確認することができます。"></Tooltip></div>)
              }
            },
            align: 'right',
            prop: props.showType
          },
          {
            label: '',
            width: 400,
            headerRender() {
              return (<div>シェア<Tooltip msg="指定された期間内に楽天市場で該当ジャンルが占めるシェアを確認することができます。"></Tooltip></div>)
            },
            align: 'right',
            prop: props.showType + '_share'
          }]
      }
      ]
    })

    function geneData() {
      const dataTmp = cloneDeep(props.data.list)
      dataTmp.forEach((item, index) => {
        const dataObj = {
          title: item.title,
          [props.showType]: numFormat(item[props.showType] / 1000, 2),
          [props.showType + '_share']: getShare(item[props.showType + '_share'], '-')
        }
        state.result.push(dataObj)
      })
    }

    geneData()
    function emitDownload(type) {
      emit('download', type)
    }

    return {
      ...toRefs(state),
      emitDownload
    }
  }
}
</script>
