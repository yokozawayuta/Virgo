<template>
  <div>
    <NTable :tableName="tableName" :tableData="result" border>
      <template #empty>
        <div style="color: #000">
          {{ $t('$scale_table9') }}
        </div>
      </template>
    </NTable>
  </div>
</template>
<script>
import { reactive, toRefs, nextTick, watch } from 'vue'

import { QIcon } from 'quasar'

import { $t } from 'src/boot/i18n'
import { numFormat } from 'src/util/numFormat.js'

import NTable from 'src/components/NTable'
export default {
  name: 'HotMakerTable',
  components: {
    NTable
  },
  props: {
    data: {
      default: {}
    },
    showType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: []
    })

    const geneData = function () {
      state.result = []
      props.data.list.forEach((item) => {
        const row = {}

        row.rank = item.rank
        row.title = item.title

        row.maker_title = item.maker_title
        row.jan = item.jan
        row[props.showType] =
          props.showType === 'sales'
            ? isNaN(item[props.showType])
              ? item[props.showType]
              : item[props.showType] / 1000
            : item[props.showType]
        row.avg_price = item.avg_price
        row['compare_' + props.showType] =
          props.showType === 'sales'
            ? isNaN(item['compare_' + props.showType])
              ? item['compare_' + props.showType]
              : item['compare_' + props.showType] / 1000
            : item['compare_' + props.showType]
        row.compare_avg_price = item.compare_avg_price

        row.compare_rank =
          item.compare_rank === 'new' ? $t('$stat_new') : item.compare_rank

        row.compare = item.compare === 'keep' ? 'right' : item.compare
        state.result.push(row)
      })
    }
    nextTick(() => {
      state.tableName = [
        {
          label: $t('$trend_index4'),
          prop: 'rank',
          width: 60
        },
        {
          label: $t('$stat_item_title'),
          prop: 'title',
          width: 'auto',
          minWidth: 400
        },
        { label: $t('$stat_maker'), prop: 'maker_title', width: 200 },
        {
          label: $t('$stat_JAN'),
          prop: 'jan',
          width: 180
        }
      ]
      const date = props.data.date
      const compareDate = props.data.compare_date

      state.tableName.push(
        {
          label: compareDate,
          width: 400,

          children: [
            {
              label:
                props.showType === 'sales'
                  ? $t('$hotShop_table23')
                  : $t('$hotShop_table24'),
              width: 140,
              fitColumn: true,
              render(h, row) {
                return numFormat(row['compare_' + props.showType])
              }
            },
            {
              label: $t('$stat_avg_price'),
              width: 140,
              fitColumn: true,
              render(h, row) {
                return numFormat(row.compare_avg_price)
              }
            }
          ]
        },
        {
          label: date,
          width: 400,

          children: [
            {
              label:
                props.showType === 'sales'
                  ? $t('$hotShop_table23')
                  : $t('$hotShop_table24'),
              width: 140,
              fitColumn: true,
              render(h, row) {
                return numFormat(row[props.showType])
              }
            },
            {
              label: $t('$stat_avg_price'),
              width: 140,
              fitColumn: true,
              render(h, row) {
                return numFormat(row.avg_price)
              }
            }
          ]
        }
      )
      state.tableName.push({
        label: $t('$trend_table9'),
        width: 80,
        render(h, row) {
          return (
            <div>
              <span
                class={row.compare}
                style="margin-left: 10px; white-space: nowrap; font-size:14px; font-weight:700"
              >
                <QIcon name={'fas fa-arrow-' + row.compare}></QIcon>(
                {row.compare_rank})
              </span>
            </div>
          )
        }
      })
      geneData()
    })

    watch(
      () => props.data,
      () => {
        geneData()
      }
    )

    return {
      ...toRefs(state)
    }
  }
}
</script>
