<template>
  <div>
    <ChartFrame @download="emitDownload" :collapse="true">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ getTableLabelText() }}
          <el-select
            v-if="isComparisonActive"
            v-model="selectedComparisonOption"
            placeholder=""
            class="comparison-option-select"
            @click.stop
          >
            <el-option
              v-for="comparison in getComparisonOptions()"
              :key="comparison.value"
              :label="comparison.label"
              :value="comparison.value"
            />
          </el-select>
          <el-button
            v-if="isComparisonActive"
            @click.stop="getComparisonChartData"
          >
            {{ $t('$stat_comparison_apply') }}
          </el-button>
        </div>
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
      <template #dl-info v-if="isComparisonActive">
        <span class="toolTip">
          <q-icon name="fas fa-info-circle" class="info-icon"></q-icon>
          <q-tooltip class="bg-pink text-black" max-width="300px">
            {{ $t('$download_limitation_info') }}
          </q-tooltip>
        </span>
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

export const ComparisonOption = {
  YOY: '1',
  RECENT: '2'
}
Object.freeze(ComparisonOption)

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
    fetchedComparisonOption: {
      type: String,
      default: ComparisonOption.YOY
    }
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
        brand: $t('$trend_tablep8')
      },
      previousIsComparisonActive: props.isComparisonActive,
      selectedComparisonOption: props.fetchedComparisonOption,
      getComparisonOptions
    })

    function getComparisonOptions() {
      return [
        {
          label: $t('$stat_comparison_option_yoy'),
          value: ComparisonOption.YOY
        },
        {
          label: $t('$stat_comparison_option_recent'),
          value: ComparisonOption.RECENT
        }
      ]
    }

    // isComparisonActive の監視
    watch(
      () => props.isComparisonActive,
      (newValue, oldValue) => {
        if (newValue !== oldValue) {
          state.previousIsComparisonActive = oldValue
          state.result = []
          state.tableName = []

          // isComparisonActive が false から true に更新されたら比較データを取得する
          if (!oldValue && newValue) {
            emitGetData(props.fetchedComparisonOption)
          }

          nextTick(() => {
            generateTableName()
            geneData()
          })
        }
      }
    )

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
        const comparisonDataTmp = cloneDeep(props.comparisonData.list)

        if (props.comparisonData.total_data) {
          if (props.segmentType === 'maker') {
            comparisonDataTmp.push(props.comparisonData.total_data.top_sum)
            comparisonDataTmp.push(props.comparisonData.total_data.other_sum)
          }

          comparisonDataTmp.push(props.comparisonData.total_data.condition_sum)
          comparisonDataTmp.push(props.comparisonData.total_data.category_sum)
          comparisonDataTmp.push(
            props.comparisonData.total_data.category_sum_cut
          )
        }

        const comparisonDataMap = new Map()
        if (comparisonDataTmp) {
          comparisonDataTmp.forEach((item) => {
            comparisonDataMap.set(item.title, item)
          })
        }

        dataTmp.forEach((item) => {
          const baseValue = item[props.showType]
          const baseShare = item[props.showType + '_share']

          const matched = comparisonDataMap.get(item.title)
          const hasComparisonData =
            props.comparisonData.list && props.comparisonData.list.length > 0
          const comparisonValue = matched ? matched[props.showType] : 0
          const comparisonShare = matched
            ? matched[props.showType + '_share']
            : 0

          const diffValue = baseValue - comparisonValue
          const diffValueFormatted =
            props.showType === 'sales'
              ? numFormat(diffValue / 1000)
              : numFormat(diffValue)
          const diffShare = baseShare - comparisonShare
          const diffShareFormatted = getShare(diffShare, '-')

          // Display values
          const comparisonValueDisplay = matched
            ? props.showType === 'sales'
              ? numFormat(comparisonValue / 1000)
              : numFormat(comparisonValue)
            : hasComparisonData
            ? props.showType === 'sales'
              ? numFormat(0 / 1000)
              : numFormat(0)
            : '-'
          const comparisonShareDisplay = matched
            ? getShare(comparisonShare, '-')
            : hasComparisonData
            ? getShare(0, '-')
            : '-'

          const baseData = {
            title: item.title,
            // 比較元データ
            [props.showType]:
              props.showType === 'sales'
                ? numFormat(baseValue / 1000)
                : numFormat(baseValue),
            [props.showType + '_o']: baseValue,
            [props.showType + '_share']: getShare(baseShare, '-'),
            [props.showType + '_share_o']: baseShare,
            // 比較先データ
            ['comparison_' + props.showType]: comparisonValueDisplay,
            ['comparison_' + props.showType + '_o']: comparisonValue,
            ['comparison_' + props.showType + '_share']: comparisonShareDisplay,
            ['comparison_' + props.showType + '_share_o']: comparisonShare,
            // 比較元と比較先との差分データ
            diff_value: diffValueFormatted,
            diff_value_o: diffValue,
            diff_share: diffShareFormatted,
            diff_share_o: diffShare
          }
          state.result.push(baseData)
        })

        const baseDataMap = new Map()
        dataTmp.forEach((item) => {
          baseDataMap.set(item.title, item)
        })

        if (comparisonDataTmp) {
          comparisonDataTmp.forEach((item) => {
            // 比較元に存在せず比較先にだけ存在する場合, 比較元は 0 で追加する
            if (!baseDataMap.has(item.title)) {
              const comparisonValue = item[props.showType]
              const comparisonShare = item[props.showType + '_share']
              const hasComparisonData =
                props.comparisonData.list &&
                props.comparisonData.list.length > 0

              // Display values
              const comparisonValueDisplay = hasComparisonData
                ? props.showType === 'sales'
                  ? numFormat(comparisonValue / 1000)
                  : numFormat(comparisonValue)
                : '-'
              const comparisonShareDisplay = hasComparisonData
                ? getShare(comparisonShare, '-')
                : '-'

              const comparison = {
                title: item.title,
                [props.showType]: 0,
                [props.showType + '_o']: 0,
                [props.showType + '_share']: 0,
                [props.showType + '_share_o']: 0,
                ['comparison_' + props.showType]: comparisonValueDisplay,
                ['comparison_' + props.showType + '_o']: comparisonValue,
                ['comparison_' + props.showType + '_share']:
                  comparisonShareDisplay,
                ['comparison_' + props.showType + '_share_o']: comparisonShare,
                diff_value:
                  props.showType === 'sales'
                    ? numFormat(comparisonValue / 1000)
                    : numFormat(comparisonValue),
                diff_value_o: comparisonValue,
                diff_share: getShare(comparisonShare, '-'),
                diff_share_o: comparisonShare
              }
              state.result.push(comparison)
            }
          })
        }

        // 集計行を末尾に移動させる
        const summaryTitles = [
          '指定条件累計',
          'ジャンル累計',
          'ジャンル累計(重複CUT)'
        ]
        const summaryRows = state.result.filter((item) =>
          summaryTitles.includes(item.title)
        )
        const otherRows = state.result.filter(
          (item) => !summaryTitles.includes(item.title)
        )
        state.result = [...otherRows, ...summaryRows]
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
      const specifiedDates = Array.isArray(props.data?.dates)
        ? props.data.dates
        : []
      const specifiedRangeLabel = specifiedDates.length
        ? `${$t('$scale_tablep5')}:${specifiedDates[0]}〜${
            specifiedDates[specifiedDates.length - 1]
          }`
        : $t('$scale_tablep5')

      if (props.isComparisonActive) {
        const dates = Array.isArray(props.comparisonData?.dates)
          ? props.comparisonData.dates
          : []
        const rangeLabel = dates.length
          ? `${$t('$scale_tablep6')}:${dates[0]}〜${dates[dates.length - 1]}`
          : $t('$scale_tablep6')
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
            label: specifiedRangeLabel, // 指定期間(合計)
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
            label: rangeLabel, // 比較期間(差分)
            minWidth: '60%',
            children: [
              {
                // 売上指数(千円)
                label:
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
            label: $t('$scale_tablep7'), // 売上指数の差分
            minWidth: '40%',
            align: 'right',
            render(h, row) {
              const color =
                row.diff_value_o >= 0
                  ? 'green'
                  : row.diff_value_o < 0
                  ? 'red'
                  : 'inherit'
              return (
                <div style={`font-weight:700; color: ${color}`}>
                  {row.diff_value}
                </div>
              )
            }
          },
          {
            label: $t('$scale_tablep8'), // シェアの差分
            minWidth: '40%',
            align: 'right',
            render(h, row) {
              const color =
                row.diff_share_o >= 0
                  ? 'green'
                  : row.diff_share_o < 0
                  ? 'red'
                  : 'inherit'
              return (
                <div style={`font-weight:700; color: ${color}`}>
                  {row.diff_share}
                </div>
              )
            }
          }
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
            label: specifiedRangeLabel,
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

    function getComparisonChartData() {
      emit('getData', state.selectedComparisonOption)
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
      getTableLabelText,
      getComparisonChartData
    }
  }
}
</script>
<style scoped lang="scss">
.title {
  align-items: center;
  display: flex;
}

.btn {
  margin-right: 8px;
}

.comparison-option-select {
  margin-left: 10px;
  margin-right: 3px;
}

.toolTip {
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 22px;
  margin: 0 2px;
  width: 19px;
}

.info-icon {
  color: white;
  // background-color: #116bdb;
  // border-radius: 50%;
  padding: 3px;
  font-size: 20px;
}
</style>
