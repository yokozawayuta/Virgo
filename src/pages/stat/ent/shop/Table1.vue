<template>
  <div>
    <ChartFrame @download="emitDownload" :collapse="true">
      <template #title> <q-icon name="fas fa-list"></q-icon> {{$t('$hotShop_table1')}} </template>
      <template #content>
        <NTable :tableName="tableName" :tableData="result" class="mtable">
           <template #empty>
            <div style="color: #000">
              {{$t('$scale_table9')}}
            </div>
          </template>
        </NTable>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import { reactive, toRefs, nextTick } from 'vue'
import { numFormat, getShare } from 'src/util/numFormat.js'
import { QIcon } from 'quasar'
import { cloneDeep } from 'lodash'
import NButton from 'src/components/NButton'
import { $t } from 'src/boot/i18n'
export default {
  name: 'Table1',
  components: {
    ChartFrame,
    NTable
  },
  props: {
    data: {},
    showType: {
      default: 'sales'
    }
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: []
    })

    const geneDate = []
    const tableName1 = [
      {
        label: $t('$hotShop_table2'),
        width: 100,
        fixed: true,
        prop: 'index'
      },
      {
        label: $t('$hotShop_table3'),
        width: 'auto',
        minWidth: 300,
        fixed: true,
        prop: 'shop_title',
        render(h, row) {
          if (row.shop_title) {
            return (
            <div>
              <div><a href={row.shop_url}> {row.shop_title} </a></div>
              <div style="display: flex;justify-content: center;">
              <NButton colorType="white" style="margin-right:3px">
                <QIcon name="fas fa-chart-bar"></QIcon>{$t('$hotShop_table4')}
              </NButton>
              <NButton colorType="white">{$t('$hotShop_table5')}</NButton>
               </div>
            </div>)
          } else {
            return <div> {row.title}</div>
          }
        }
      },
      {
        label: $t('$hotShop_table6'),
        width: 150,
        prop: 'region',
        render(h, row) {
          if (row.region) {
            return <div> {row.region}</div>
          } else {
            return (
            <div>
              <div>{$t('$hotShop_table7')}</div>
              <div style="border-top:1px solid #eee">{$t('$hotShop_table8')}</div>
            </div>
            )
          }
        }
      }
    ]
    const tableName2 = []

    function geneData() {
      const dataTmp = cloneDeep(props.data.list)
      if (dataTmp.length === 0) {
        return
      }
      dataTmp.push(props.data.total_data.top_sum)
      dataTmp.push(props.data.total_data.condition_sum)
      dataTmp.push(props.data.total_data.category_sum)
      dataTmp.push(props.data.total_data.category_sum_cut)
      let xAxisHasGened = false
      dataTmp.forEach((item, index) => {
        const trendObj = {
          title: item.title,
          index: item.index
        }

        if (item.info) {
          trendObj.shop_title = item.info.shop_title
          trendObj.shop_url = item.info.shop_url
          trendObj.region = item.info.region
        }
        const trend = item.trend
        trend.forEach((trendData, date) => {
          trendObj[trendData.date + '_' + props.showType] =
            props.showType === 'sales'
              ? numFormat(trendData[props.showType] / 1000)
              : numFormat(trendData[props.showType])
          trendObj[trendData.date + '_' + props.showType + '_share'] = getShare(trendData[props.showType + '_' + 'share'], '-')

          if (!xAxisHasGened) {
            geneDate.push(trendData.date)
          }
        })

        xAxisHasGened = true

        const total = item.total
        trendObj['total' + '_' + props.showType] =
          props.showType === 'sales'
            ? numFormat(total[props.showType] / 1000)
            : numFormat(total[props.showType])
        trendObj['total' + '_' + props.showType + '_share'] = getShare(total[props.showType + '_' + 'share'], '-')
        state.result.push(trendObj)
      })
    }

    function geneHeader() {
      const label =
        props.showType === 'sales' ? $t('$hotShop_table9') : $t('$hotShop_table10')
      geneDate.forEach((date) => {
        const header = {
          label: date,
          width: 150,
          fitColumn: true,
          render(h, row) {
            return (
              <div>
                <div> {row[date + '_' + props.showType]}</div>
                <div style="border-top:1px solid #eee; min-width: 150px"> {row[date + '_' + props.showType + '_share']}</div>
              </div>
            )
          }
        }
        tableName2.push(header)
      })

      tableName2.push({
        label: $t('$hotShop_table11'),
        width: 150,
        fitColumn: true,
        render(h, row) {
          return (
            <div>
              <div> {row['total_' + props.showType]}</div>
              <div style="border-top:1px solid #eee; min-width: 150px"> {row['total_' + props.showType + '_share']}</div>
            </div>
          )
        }
      })
      const tableName2Tmp = [{ label, children: tableName2 }]

      state.tableName = [...tableName1, ...tableName2Tmp]
    }

    nextTick(() => {
      geneData()
      geneHeader()
    })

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

<style scoped lang="scss">
  .mtable{
  max-height: 870px;
  overflow-y: auto;
}
</style>
