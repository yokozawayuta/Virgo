<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ getTableLabelText() }}
      </template>
      <template #content>
        <NTable :tableName="tableName" :tableData="result">
          <template #empty>
            <div style="color: #000">
              {{ $t('$scale_table9') }}
            </div>
          </template>
        </NTable>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, nextTick } from 'vue'
import { useRoute } from 'vue-router'

import { cloneDeep } from 'lodash'
import { QIcon } from 'quasar'

import AddShopDialogVue from '../../component/addShopDialog.vue'

import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import NButton from '@/components/NButton'
import NTable from '@/components/NTable'
import Tooltip from '@/components/Tooltip'
import store from '@/store/index.js'
import { isAmazonSelfShop } from '@/util'
import { formatHeaderLabel } from '@/util/date'
import { numFormat, getShare } from '@/util/numFormat.js'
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
  emits: ['download', 'switchTab'],
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      result: [],
      market: route.query?.Cpage || 'rakuten',
      tableName: []
    })

    const geneDate = []
    const tableName1 = [
      {
        label: $t('$hotShop_table2'),
        width: 100,
        fitColumn: true,
        fixed: true,
        prop: 'index'
      },
      {
        label: $t('$hotShop_table3'),
        minWidth: 300,
        fixed: true,
        prop: 'shop_title',
        render(h, row) {
          if (row.shop_title) {
            let noticeIcon = ''
            let noticeBtn = ''
            if (isAmazonSelfShop(row.platform_shop_code)) {
              noticeBtn = <div></div>
            } else {
              if (row.shop_noticed) {
                noticeIcon = (
                  <div style="text-align: right;">
                    <div
                      class="icon-collect outline-icon  star-icon animation collected td-right-icon"
                      style="display: inline-block; height: 23px;width: 23px;"
                    >
                      <span class="icon-tip-span">ショップ分析登録済</span>
                    </div>
                  </div>
                )
              } else {
                if (row.shop_noticeable) {
                  noticeBtn = (
                    <AddShopDialogVue
                      label={$t('$hotShop_table5')}
                      iconLeft="fas fa-plus-circle"
                      checked={[row]}
                      onAddSuccess={() => emitRefresh()}
                    ></AddShopDialogVue>
                  )
                } else {
                  noticeBtn = (
                    <div class="b-flex b-align-center b-justify-center">
                      <AddShopDialogVue
                        iconLeft="fas fa-plus-circle"
                        label={$t('$hotShop_table5')}
                        disabled={true}
                        checked={[
                          { platform_shop_code: row.platform_shop_code }
                        ]}
                        key={row.platform_shop_code}
                      ></AddShopDialogVue>
                      <Tooltip msg="ご契約が必要です。お問い合わせください。"></Tooltip>
                    </div>
                  )
                }
              }
            }

            return (
              <div>
                {noticeIcon}
                <div>
                  <a
                    href={row.shop_url}
                    class="shop-hover-underline"
                    target="_blank"
                    v-html={row.shop_title}
                  ></a>
                </div>
                <div style="display: flex;justify-content: center; align-items: center;">
                  <NButton
                    colorType="white"
                    style="margin-right:3px"
                    onClick={() => jumpToScale(row)}
                  >
                    <QIcon name="fas fa-chart-bar"></QIcon>
                    {$t('$hotShop_table4')}
                  </NButton>
                  {noticeBtn}
                </div>
              </div>
            )
          } else {
            return <div> {row.title}</div>
          }
        }
      },
      {
        label: $t('$hotShop_table6'),
        minWidth: 150,
        prop: 'region',
        fixed: true,
        render(h, row) {
          if (Object.prototype.hasOwnProperty.call(row, 'region')) {
            return <div> {row.region}</div>
          } else {
            return (
              <div>
                <div>
                  {$t('$hotShop_table7')}{' '}
                  {props.showType === 'sales'
                    ? $t('$stat_sales_price')
                    : props.showType === 's_item_count'
                    ? $t('$sku') + '(' + $t('$sku_unit') + ')'
                    : $t('$hotShop_table15')}
                </div>
                <div style="border-top:1px solid #eee">
                  {$t('$hotShop_table8')}
                </div>
              </div>
            )
          }
        }
      }
    ]
    const tableName2 = []

    function geneData() {
      const dataTmp = cloneDeep(props.data.list)
      if (!dataTmp || dataTmp.length === 0) {
        return
      }
      if (props.data.total_data) {
        dataTmp.push(props.data.total_data.top_sum)
        dataTmp.push(props.data.total_data.condition_sum)
        dataTmp.push(props.data.total_data.category_sum)
        dataTmp.push(props.data.total_data.category_sum_cut)
      }

      let xAxisHasGened = false
      dataTmp.forEach((item, index) => {
        const trendObj = {
          title: item.title,
          index: item.index
        }

        if (item.info) {
          trendObj.unique_shop_code = item.info.unique_shop_code
          trendObj.shop_title = item.info.shop_title
          trendObj.shop_url = item.info.shop_url
          trendObj.region = item.info.region
          trendObj.shop_noticed = item.info.shop_noticed
          trendObj.shop_noticeable = item.info.shop_noticeable
          trendObj.platform_shop_code = item.info.platform_shop_code
        }
        const trend = item.trend
        trend.forEach((trendData, date) => {
          trendObj[trendData.date + '_' + props.showType] =
            props.showType === 'sales'
              ? numFormat(trendData[props.showType] / 1000)
              : numFormat(trendData[props.showType])
          trendObj[trendData.date + '_' + props.showType + '_share'] = getShare(
            trendData[props.showType + '_' + 'share'],
            '-'
          )
          if (!xAxisHasGened) {
            const date = String(trendData.date) // "202519" など
            const dateLabel = formatHeaderLabel(date)
            geneDate.push({ date, dateLabel })
          }
        })

        xAxisHasGened = true

        const total = item.total
        trendObj['total' + '_' + props.showType] =
          props.showType === 'sales'
            ? numFormat(total[props.showType] / 1000)
            : numFormat(total[props.showType])
        trendObj['total' + '_' + props.showType + '_share'] = getShare(
          total[props.showType + '_' + 'share'],
          '-'
        )
        state.result.push(trendObj)
      })
    }

    function geneHeader() {
      let label
      if (getAllAuth('StatEntRateVisible')) {
        label =
          props.showType === 'sales'
            ? $t('$hotShop_table9')
            : props.showType === 's_item_count'
            ? $t('$sku_table1')
            : $t('$hotShop_table10')
      } else {
        label =
          props.showType === 'sales'
            ? $t('$hotShop_table23')
            : props.showType === 's_item_count'
            ? $t('$sku') + '(' + $t('$sku_unit') + ')'
            : $t('$hotShop_table24')
      }

      geneDate.forEach(({ date, dateLabel }) => {
        const header = {
          label: dateLabel,
          width: 150,
          align: 'right',
          fitColumn: true,
          render(h, row) {
            let shareRow = ''
            if (getAllAuth('StatEntRateVisible')) {
              shareRow = (
                <div style="border-top:1px solid #eee; width: 138px">
                  {' '}
                  {row[date + '_' + props.showType + '_share']}
                </div>
              )
            }
            return (
              <div>
                <div> {row[date + '_' + props.showType]}</div>
                {shareRow}
              </div>
            )
          }
        }
        tableName2.push(header)
      })

      if (props.showType !== 's_item_count') {
        tableName2.push({
          label: $t('$hotShop_table11'),
          width: 150,
          align: 'right',
          fitColumn: true,
          render(h, row) {
            let shareRow = ''
            if (getAllAuth('StatEntRateVisible')) {
              shareRow = (
                <div style="border-top:1px solid #eee; min-width: 138px">
                  {row['total_' + props.showType + '_share']}
                </div>
              )
            }
            return (
              <div>
                <div> {row['total_' + props.showType]}</div>
                {shareRow}
              </div>
            )
          }
        })
      }

      const tableName2Tmp = [{ label, children: tableName2, align: 'left' }]

      state.tableName = [...tableName1, ...tableName2Tmp]
    }

    nextTick(() => {
      geneData()
      geneHeader()
    })

    function emitDownload(type) {
      emit('download', type)
    }

    function jumpToScale(shop) {
      emit('switchTab', shop)
    }

    function emitRefresh() {
      emit('refresh')
    }

    function getTableLabelText() {
      let p1 = ''
      if (props.showType === 'sales') {
        p1 = $t('$hotShop_table26')
      } else if (props.showType === 's_item_count') {
        p1 = $t('$sku_order')
      } else {
        p1 = $t('$hotShop_table27')
      }
      return $t('$hotShop_table1') + p1
    }
    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }
    return {
      ...toRefs(state),
      emitDownload,
      emitRefresh,
      getTableLabelText
    }
  }
}
</script>

<style scoped lang="scss">
@import url('./collectIcon.scss');

:deep(.q-btn) {
  border-radius: 5px;
  margin-right: 5px;
}
</style>
