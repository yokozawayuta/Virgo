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
import { reactive, toRefs, nextTick, watch } from 'vue'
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
    comparisonData: {},
    segmentType: {},
    showType: {
      default: 'sales'
    },
    showDlall: {
      default: false
    },
    isComparisonActive: {
      type: Boolean,
      default: false
    },
    fetchedComparisonOption: {},
  },
  emits: ['download', 'getData'],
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
      },
      previousIsComparisonActive: props.isComparisonActive
    })

    // isComparisonActive の監視
    watch(() => props.isComparisonActive, (newValue, oldValue) => {
      if (newValue !== oldValue) {
        state.previousIsComparisonActive = oldValue
        state.result = []
        state.tableName = []

        // isComparisonActive が false から true に更新されたら比較データを取得する
        if (newValue && !oldValue) {
          emitGetData(props.fetchedComparisonOption)
        }

        nextTick(() => {
          generateTableName()
          geneData()
        })
      }
    })

    function geneData() {
      state.result = []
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

      // 「比較する」にチェックが入っている場合. 比較元と比較先テーブル用のデータを構築する
      if (props.isComparisonActive) {
        const comparisonDataTmp = cloneDeep(props.comparisonData.list || [])

        if (props.comparisonData.total_data) {
          if (props.segmentType === 'maker') {
            comparisonDataTmp.push(props.comparisonData.total_data.top_sum)
            comparisonDataTmp.push(props.comparisonData.total_data.other_sum)
          }

          comparisonDataTmp.push(props.comparisonData.total_data.condition_sum)
          comparisonDataTmp.push(props.comparisonData.total_data.category_sum)
          comparisonDataTmp.push(props.comparisonData.total_data.category_sum_cut)
        }

        const comparisonDataMap = {}
        comparisonDataTmp.forEach(item => {
          comparisonDataMap[item.title] = item
        })

        dataTmp.forEach((item, index) => {
          const comparisonItem = comparisonDataMap[item.title] || {}

          const diffValue = item[props.showType] - comparisonItem[props.showType] || 0;
          const diffValueFormatted = props.showType === 'sales' ? numFormat(diffValue / 1000) : numFormat(diffValue);
          const diffShare = item[props.showType + '_share'] - comparisonItem[props.showType + '_share'] || 0
          const diffShareFormatted = getShare(diffShare, '-')

          const dataObj = {
            title: item.title,
            // 比較元データ
            [props.showType]: props.showType === 'sales' ? numFormat(item[props.showType] / 1000) : numFormat(item[props.showType]),
            [props.showType + '_o']: item[props.showType],
            [props.showType + '_share']: getShare(item[props.showType + '_share'], '-'),
            [props.showType + '_share_o']: item[props.showType + '_share'],
            // 比較先データ
            ['comparison_' + props.showType]: props.showType === 'sales' ? numFormat(comparisonItem[props.showType] / 1000) : numFormat(comparisonItem[props.showType]),
            ['comparison_' + props.showType + '_o']: comparisonItem['comparison_' + props.showType],
            ['comparison_' + props.showType + '_share']: getShare(comparisonItem[props.showType + '_share'], '-'),
            ['comparison_' + props.showType + '_share_o']: comparisonItem[props.showType + '_share'],
            // 比較元と比較先との差分データ
            'diff_value': diffValueFormatted,
            // 'diff_value_o': diffValue,
            'diff_share': diffShareFormatted,
            // 'diff_share_o': diffShare
          }
          state.result.push(dataObj)
        });
        console.log(state.result);
      } else {
        // 「比較する」にチェックが入っていない場合. 比較元テーブル用のデータを構築する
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
    }

    // テーブルを生成する
    function generateTableName() {
      if (props.isComparisonActive) {
        // 比較先テーブル
        state.tableName = [
          {
            label: '',
            prop: 'title',
            minWidth: '40%',
            render(h, row) {
              return <div style="font-weight:700">{row.title}</div>
            }
          },
          {
            label: $t('$scale_tablep6'), // 比較期間(差分)
            minWidth: '60%',
            children: [
              {
                label: // 売上指数(千円)
                  props.showType === 'sales'
                    ? $t('$trend_table4')
                    : props.showType === 's_item_count'
                      ? $t('$sku') + '(' + $t('$sku_unit') + ')'
                      : $t('$trend_table5'),
                minWidth: '30%',
                align: 'right',
                fitColumn: true,
                prop: 'comparison_' + props.showType
              },
              {
                label: $t('$trend_table3'), // シェア
                minWidth: '30%',
                align: 'right',
                fitColumn: true,
                prop: 'comparison_' + props.showType + '_share'
              }
            ]
          },
          {
            label: $t('$scale_tablep5'), // 指定期間(合計)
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
          },
          {
            label: $t('$scale_tablep7'), // 売上指数の差分
            minWidth: '40%',
            render(h, row) {
              return <div style="font-weight:700">{row.diff_value}</div>
            }
          },
          {
            label: $t('$scale_tablep8'), // シェアの差分
            minWidth: '40%',
            render(h, row) {
              return <div style="font-weight:700">{row.diff_share}</div>
            }
          },
        ]
      } else {
        // 比較元テーブル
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
      }
    }

    nextTick(() => {
      generateTableName()
      geneData()
    })

    function emitDownload(type) {
      emit('download', type)
    }

    function emitGetData(comparisonOption) {
      emit('getData', comparisonOption)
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
      emitGetData,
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
