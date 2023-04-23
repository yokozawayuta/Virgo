<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <q-icon name="fas fa-list"></q-icon> {{$t('$hotShop_table12')}}
      </template>
      <template #content>
        <NTable
          :tableName="tableName"
          :tableData="result"
          :header-cell-style="{ background: '#f5f7fa' }"
          border
        >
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
import { cloneDeep } from 'lodash'
import Tooltip from 'src/components/Tooltip'
import { ElCheckbox } from 'element-plus'
import { $t } from 'src/boot/i18n'
export default {
  name: 'Table1',
  components: {
    ChartFrame,
    NTable
  },
  props: {
    data: {},
    isSimple: {},
    isTag: {},
    market: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: [],
      checkList: []
    })

    function geneData() {
      const dataTmp = cloneDeep(props.data.list)
      if (dataTmp.length === 0) {
        return
      }
      dataTmp.forEach((item, index) => {
        const trendObj = {
          title: item.title,
          index: item.index,
          shop_title: item.info.shop_title,
          shop_url: item.info.shop_url,
          region: item.info.region,

          price: numFormat(item.total.price),
          sales: numFormat(item.total.sales / 1000),
          num: numFormat(item.total.num),
          sales_share: getShare(item.total.sales_share, '-'),
          num_share: getShare(item.total.num_share, '-'),
          hot_item_num: numFormat(item.hot_item_num),
          shop_noticeable: item.info.shop_noticeable,
          shop_noticed: item.info.shop_noticed,
          checked: false
        }

        state.result.push(trendObj)
      })
    }

    nextTick(() => {
      state.tableName = [
        {
          label: props.isSimple ? $t('$hotShop_table2') : $t('$hotShop_table13'),
          width: 100,
          prop: 'index'
        },
        {
          label: $t('$hotShop_table3'),
          width: 'auto',
          minWidth: 300,
          prop: 'shop',
          render(h, row) {
            return <a href={row.shop_url}>{row.shop_title}</a>
          }
        },
        {
          label: $t('$hotShop_table6'),
          width: 100,
          prop: 'region'
        },
        {
          label: $t('$trend_index9'),
          width: 100,
          fitColumn: true,
          prop: 'price'
        },
        {
          label: $t('$hotShop_table14'),
          width: 150,
          fitColumn: true,
          prop: 'sales'
        },
        {
          label: $t('$hotShop_table15'),
          width: 100,
          fitColumn: true,
          prop: 'num'
        },
        {
          label: $t('$hotShop_table16'),
          width: 100,
          fitColumn: true,
          prop: 'sales_share'
        },
        {
          label: $t('$hotShop_table17'),
          width: 150,
          fitColumn: true,
          prop: 'num_share'
        },
        {
          width: 200,
          headerRender() {
            return <ElCheckbox onChange={handleAll}>{$t('$hotShop_table19')}</ElCheckbox>
          },
          render(h, row) {
            if (row.shop_noticed) {
              return (<a href={'shop/list/' + row.shop_id}>{$t('$hotShop_table20')}</a>)
            } else if (row.shop_noticeable) {
              return (<ElCheckbox onChange={() => handleSingle(row.shop_id)}>{$t('$hotShop_table21')}</ElCheckbox>)
            } else {
              return (
              <div style="display:flex;align-items: center;justify-content: center;">
                <ElCheckbox disabled>{$t('$hotShop_table21')}</ElCheckbox>
                <Tooltip msg={$t('$hotShop_table22')}></Tooltip>
              </div>
              )
            }
          }
        }
      ]

      if (!props.isTag && props.market !== 'amazontree') {
        state.tableName.splice(8, 0, {
          label: $t('$hotShop_table18'),
          width: 150,
          fitColumn: true,
          prop: 'hot_item_num'
        })
      }
      geneData()
    })

    function handleAll(value) {
      state.checkList = []
      state.result.forEach((item) => {
        if (item.allow) {
          item.checked = value
          if (value) {
            state.checkList.push(item.shop_id)
          }
        }
      })
    }

    function handleSingle(shopId) {
      const index = state.checkList.indexOf(shopId)
      if (index > -1) {
        state.checkList.splice(index, 1)
      } else {
        state.checkList.push(shopId)
      }
    }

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
