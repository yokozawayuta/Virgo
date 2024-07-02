<template>
  <div>
    <NTable
      :tableName="tableName"
      :tableData="result"
      border
      :cancelSticky="true"
      style="height: 530px"
    >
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

import NTable from 'src/components/NTable'
export default {
  name: 'HotMakerTable',
  components: {
    NTable
  },
  props: {
    data: {
      default: []
    }
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: []
    })

    const geneData = function () {
      state.result = []
      props.data.compare_data.maker_data.forEach((item, index) => {
        const n = props.data.data.maker_data[index]
        const row = {}
        row.rank = item.rank
        row.maker_title_n = n.maker_title
        row.maker_title = item.maker_title
        row.compare_rank =
          item.compare_rank === 'new' ? $t('$stat_new') : item.compare_rank
        row.compare_rank_n =
          n.compare_rank === 'new' ? $t('$stat_new') : n.compare_rank
        row.compare_rank = item.compare_rank
        row.compare_n = n.compare === 'keep' ? 'right' : n.compare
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
        }
      ]
      const date = props.data.data.date
      const compareDate = props.data.compare_data.date

      state.tableName.push(
        {
          label: compareDate,
          width: 400,

          children: [
            {
              label: $t('$stat_maker'),
              prop: 'maker_title',
              width: 200
            },
            {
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
            }
          ]
        },
        {
          label: date,
          width: 400,

          children: [
            {
              label: $t('$stat_maker'),
              prop: 'maker_title_n',
              width: 200
            },
            {
              label: $t('$trend_table9'),
              width: 80,
              render(h, row) {
                return (
                  <div>
                    <span
                      class={row.compare_n}
                      style="margin-left: 10px; white-space: nowrap; font-size:14px; font-weight:700"
                    >
                      <QIcon name={'fas fa-arrow-' + row.compare_n}></QIcon>(
                      {row.compare_rank_n})
                    </span>
                  </div>
                )
              }
            }
          ]
        }
      )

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
