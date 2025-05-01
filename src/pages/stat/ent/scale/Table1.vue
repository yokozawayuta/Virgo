<template>
  <div>
    <ChartFrame @download="emitDownload" :collapse="true">
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ getTableLabelText() }}
      </template>

      <template #content>
        <NTable
          :tableName="tableName"
          :tableData="result"
          border
          :header-cell-style="{ background: '#f5f7fa' }"
        >
          <template #empty>
            <div style="color: #000">
              {{ $t('$scale_table9') }}
            </div>
          </template>
        </NTable>
      </template>
      <template
        #btns
        v-if="$store.getters['example/getAllAuth']('Download') && showDlall"
      >
        <NButton
          colorType="white"
          class="btn"
          @click.stop="emitDownload('xls_all')"
          v-if="getAllAuth('Download')"
        >
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS ALL
        </NButton>

        <NButton
          colorType="white"
          class="btn"
          @click.stop="emitDownload('xls')"
        >
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS DL
        </NButton>

        <NButton
          colorType="white"
          class="btn"
          @click.stop="emitDownload('csv')"
        >
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          CSV DL
        </NButton>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, nextTick } from 'vue'
import { useStore } from 'vuex'

import { cloneDeep } from 'lodash'

import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import NButton from '@/components/NButton'
import NTable from '@/components/NTable'
import { numFormat, getShare } from '@/util/numFormat.js'

export default {
  name: 'Table1',
  components: {
    ChartFrame,
    NTable,
    NButton
  },
  props: {
    data: {},
    segmentType: {},
    showType: {
      default: 'sales'
    },
    showDlall: {
      default: false
    }
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: [],
      segmentTypeMap: {
        category: $t('$trend_tablep4'),
        maker: $t('$trend_tablep5'),
        gender: $t('$trend_tablep6'),
        price_segment: $t('$trend_tablep7'),
        brand: $t('$trend_tablep8'),
      }
    })

    function geneData() {
      const dataTmp = cloneDeep(props.data.list || [])

      if (props.data.total_data) {
        if (props.segmentType === 'maker') {
          dataTmp.push(props.data.total_data.top_sum)
          dataTmp.push(props.data.total_data.other_sum)
        }

        dataTmp.push(props.data.total_data.condition_sum)
        dataTmp.push(props.data.total_data.category_sum)
        dataTmp.push(props.data.total_data.category_sum_cut)
      }

      dataTmp.forEach((item, index) => {
        const dataObj = {
          title: item.title,
          [props.showType]:
            props.showType === 'sales'
              ? numFormat(item[props.showType] / 1000)
              : numFormat(item[props.showType]),
          [props.showType + '_o']: item[props.showType],
          [props.showType + '_share']: getShare(
            item[props.showType + '_share'],
            '-'
          ),
          [props.showType + '_share_o']: item[props.showType + '_share']
        }
        state.result.push(dataObj)
      })
    }
    nextTick(() => {
      state.tableName = [
        {
          label: $t('$trend_table7'),
          prop: 'title',
          minWidth: '40%',
          render(h, row) {
            return <div style="font-weight:700">{row.title}</div>
          }
        },
        {
          label: $t('$scale_tablep5'),
          minWidth: '60%',
          children: [
            {
              label:
                props.showType === 'sales'
                  ? $t('$trend_table4')
                  : props.showType === 's_item_count'
                  ? $t('$sku') + '(' + $t('$sku_unit') + ')'
                  : $t('$trend_table5'),
              minWidth: '30%',
              align: 'right',
              fitColumn: true,
              prop: props.showType
            },
            {
              label: $t('$trend_table3'),
              minWidth: '30%',
              align: 'right',
              fitColumn: true,
              prop: props.showType + '_share'
            }
          ]
        }
      ]
      geneData()
    })

    function emitDownload(type) {
      emit('download', type)
    }

    const store = useStore()
    const getAllAuth = (auth) => {
      return store.getters['example/getAllAuth'](auth)
    }

    function getTableLabelText() {
      let p1 = ''
      if (props.showType === 'sales') {
        p1 = $t('$scale_tablep2')
      } else if (props.showType === 's_item_count') {
        p1 = $t('$sku')
      } else {
        p1 = $t('$scale_tablep3')
      }
      return state.segmentTypeMap[props.segmentType] + p1 + $t('$scale_tablep1')
    }
    return {
      ...toRefs(state),
      emitDownload,
      getAllAuth,
      getTableLabelText
    }
  }
}
</script>
<style scoped lang="scss">
.btn {
  margin-right: 8px;
}
</style>
