<template>
  <ResultFrame>
    <ChartFrame>
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        {{ $t('$amountItem') }}( n / n )
      </template>
      <template #btns>
        <div v-if="getAllAuthPro('CsvDownload')" class="margin-right20">
          <span @click.stop="showDialog = true" class="compare-item">
            {{ $t('$wayOfCompareItems') }}
          </span>
          <NormalBtn
            class="btn margin-right20"
            label="XLS DL"
            iconLeft="fas fa-download"
            @click.stop="getData('download', 'xls')"
          ></NormalBtn>
          <NormalBtn
            class="btn"
            label="CSV DL"
            iconLeft="fas fa-download"
            @click.stop="getData('download', 'csv')"
          ></NormalBtn>
          <span>削除</span>
        </div>
      </template>
      <template #content>
        <div class="table-content" v-loading="loading">
          <NTable
            :tableName="tableName"
            :tableData="tableData"
            :multipleSelect="true"
            border
            stripe
          ></NTable>
        </div>
        <div class="pagination-content">
          <el-pagination
            background
            layout="prev, pager, next"
            :total="totalNum2"
            v-model:current-page="curPage"
            :pageSize="pageSize"
            class="b-justify-end q-mt-md"
          />
        </div>
      </template>
    </ChartFrame>
    <div class="q-mt-md b-flex b-justify-end">
      <el-form class="form" label-position="right" label-width="120px">
        <el-form-item :label="$t('$destinationFolder')">
          <NSelect
            v-model="track_type"
            :dataList="typeList"
            class="select-Width1"
          ></NSelect>
          <NButton colorType="white" @click="test">
            {{ $t('$change') }}
          </NButton>
        </el-form-item>
      </el-form>
    </div>
  </ResultFrame>
</template>
<script>
import { defineComponent, reactive, toRefs, computed } from 'vue'
import { useRouter } from 'vue-router'
import { getItemList } from 'src/api/item'
import { useMixPagination } from 'src/util/mixPagination.js'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable.vue'
import ToolTip from 'src/components/Tooltip'
import NSelect from 'src/components/form/NSelect.vue'
import NButton from 'src/components/NButton'
import NormalBtn from 'src/components/NormalBtn'
import store from 'src/store/index.js'
import { $t } from 'src/boot/i18n'
import Tooltip from 'src/components/Tooltip.vue'
import AddBtnVue from '../component/addBtn.vue'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { numFormat } from 'src/util/numFormat'

export default defineComponent({
  name: 'trackItemList',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NSelect,
    NButton,
    NormalBtn
  },
  setup() {
    const route = useRouter()
    const state = reactive({
      track_type: route.currentRoute.value.query?.type || 'しょきち',
      typeList: [{ label: 'あいうえお', value: '1' }],
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tableName: [
        // image
        {
          width: 80,
          fixed: true,
          render(h, scope) {
            const img = scope.item_image ? scope.item_image : ''
            const url = getSmallImg(state.market, img)
            return h('img', {
              src: url,
              style: 'width:60px; height:auto;vertical-align:middle;'
            })
          }
        },
        // itemTitle
        {
          label: $t('$itemName'),
          minWidth: 375,
          fixed: true,
          render(h, scope) {
            const trimmed =
              scope?.item_title?.length > 100
                ? scope?.item_title?.substring(0, 100) + '...'
                : scope.item_title
            return h(
              'a',
              {
                href: scope.item_url,
                target: '_blank',
                title: trimmed
              },
              trimmed
            )
          }
        },
        // genre
        {
          label: $t('$category'),
          width: 210,
          prop: 'index',
          render(h, scope) {
            const html = () => {
              if (scope.category) {
                return Object.keys(scope?.category)?.map((item, index) =>
                  h('span', { key: index }, [
                    index > 0 ? h('span', { class: 'red' }, ' » ') : '',
                    h(
                      'span',
                      {
                        class: 'table-title',
                        onClick: () => goToPath('', item)
                      },
                      scope?.category[item]
                    )
                  ])
                )
              } else {
                return ''
              }
            }
            return h('div', { class: 'table-category' }, [h(html)])
          }
        },
        // shop name
        {
          label: $t('$shopName'),
          width: 100,
          render(h, scope) {
            return h('div', {}, [
              h(
                'a',
                { target: '_blank', href: scope.shop_url },
                scope.shop_title
              )
            ])
          }
        },
        // price
        {
          label:
            route.currentRoute.value.query?.Cpage === 'amazon'
              ? $t('$price3')
              : $t('$price2'),
          width: 60,
          sortable: 'custom',
          render(h, scope) {
            return numFormat(scope.price)
          }
        },
        // fee
        {
          label: $t('$freePostage'),
          width: 45,
          render(h, scope) {
            return h('div', {}, [
              h(
                'span',
                {
                  class:
                    scope.free_postage === '込' ? 'postage-red' : 'postage-blue'
                },
                scope.free_postage === '込'
                  ? $t('$isFreePostage')
                  : $t('$notFreePostage')
              )
            ])
          }
        },
        // stock
        {
          label: $t('$inventory'),
          width: 45,
          render(h, scope) {
            return h('div', {}, [
              h(
                'span',
                {
                  class:
                    scope.has_inventory === true
                      ? 'postage-green'
                      : 'postage-red'
                },
                scope.has_inventory === true
                  ? $t('$isInventory')
                  : $t('$notInventory')
              )
            ])
          }
        },
        // point
        {
          label: $t('$point'),
          width: 45,
          sortable: 'custom',
          render(h, scope) {
            return h('div', {}, [
              h(
                'span',
                {},
                scope.point !== '' ? scope.point + $t('$pointUnit') : ''
              )
            ])
          }
        },
        // sales
        {
          label: $t('$lastSaleAll'),
          prop: 'last_total',
          sortable: 'custom',
          minWidth: 400,
          children: [
            // 1week
            {
              label: $t('$7days'),
              width: 80,
              sortable: 'custom',
              children: [
                {
                  headerRender(h, scope) {
                    const m7 = () => {
                      switch (state.market) {
                        case 'rakuten':
                          return $t('$salesDescription7daysRakuten')
                        case 'yahoo':
                          return $t('$salesDescription7daysYahoo')
                        default:
                          return $t('$salesDescription7daysAmazon')
                      }
                    }
                    return (
                      'span',
                      {},
                      [
                        h('span', {}, $t('$sales')),
                        h(Tooltip, {
                          msg: m7()
                        })
                      ]
                    )
                  },
                  label: $t('$sales'),
                  sortable: 'custom',
                  width: 90,
                  fitColumn: true,
                  render(h, scope) {
                    return numFormat(scope.last_7_sales)
                  }
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_7_num',
                  sortable: 'custom',
                  width: 65,
                  fitColumn: true
                }
              ]
            },
            // 2week
            {
              label: $t('$14days'),
              width: 80,
              sortable: 'custom',
              children: [
                {
                  headerRender(h, scope) {
                    const m14 = () => {
                      switch (state.market) {
                        case 'rakuten':
                          return $t('$salesDescription14daysRakuten')
                        case 'yahoo':
                          return $t('$salesDescription14daysYahoo')
                        default:
                          return $t('$salesDescription14daysAmazon')
                      }
                    }
                    return (
                      'span',
                      {},
                      [
                        h('span', {}, $t('$sales')),
                        h(ToolTip, {
                          msg: m14()
                        })
                      ]
                    )
                  },
                  label: $t('$sales'),
                  width: 90,
                  sortable: 'custom',
                  fitColumn: true,
                  render(h, scope) {
                    return numFormat(scope.last_14_sales)
                  }
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_14_num',
                  width: 65,
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            },
            // 1month
            {
              label: $t('$30days'),
              width: 80,
              sortable: 'custom',
              children: [
                {
                  headerRender(h, scope) {
                    const m30 = () => {
                      switch (state.market) {
                        case 'rakuten':
                          return $t('$salesDescription30daysRakuten')
                        case 'yahoo':
                          return $t('$salesDescription30daysYahoo')
                        default:
                          return $t('$salesDescription30daysAmazon')
                      }
                    }
                    return h('span', {}, [
                      h('span', {}, $t('$sales')),
                      h(ToolTip, {
                        msg: m30()
                      })
                    ])
                  },
                  label: $t('$sales'),
                  width: 90,
                  sortable: 'custom',
                  fitColumn: true,
                  render(h, scope) {
                    return numFormat(scope.last_30_sales)
                  }
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_30_num',
                  width: 65,
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            }
          ],
          width: 360
        },
        // review
        {
          label: $t('$reviewNum2'),
          width: 60,
          prop: 'review_num',
          sortable: 'custom'
        },
        // rating
        {
          label: $t('$evaluation'),
          width: 45,
          prop: 'review_rate',
          sortable: 'custom'
        },
        // date
        {
          label: $t('$addTime'),
          width: 90,
          prop: 'notice_date',
          sortable: 'custom'
        },
        // switch
        {
          label: $t('$track'),
          width: 90,
          prop: 'index',
          fixed: 'right',
          render(h, scope) {
            return h('div', {}, [
              h(AddBtnVue, {
                value: scope.status?.price_track,
                unique_item_code: scope.unique_item_code,
                type: $t('$priceOmit')
              }),
              h(AddBtnVue, {
                value: scope.status?.title_track,
                unique_item_code: scope.unique_item_code,
                type: $t('$nameOmit')
              })
            ])
          }
        },
        // operation
        {
          label: $t('$operate'),
          width: 70,
          fixed: 'right',
          render(h, scope) {
            return h(
              'span',
              {
                class: 'shop-operate',
                onClick: () => {
                  goToPath('detail', scope.unique_item_code)
                }
              },
              $t('$shop_operate')
            )
          }
        }
      ]
    })
    const params = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      catalog_id: 0,
      track_type: route.currentRoute.value.query?.catalog || 'price',
      sort_type: 'last_30_sales',
      order_type: 'desc',
      page: 1,
      page_size: 20
    })
    const test = () => {
      console.log('test')
    }
    // 未完成
    const getData = (type, info) => {}
    const formatter = (data) => {
      data.forEach((item, index) => {
        item.status.price_track = item.status.price_track
          ? $t('$open')
          : $t('$close')
        item.status.title_track = item.status.title_track
          ? $t('$open')
          : $t('$close')
      })
      return data
    }
    const {
      loading,
      curPage,
      pageSize,
      result: tableData,
      totalNum,
      resData,
      queryData
    } = useMixPagination({
      step: 10,
      apiFunc: getItemList,
      params,
      resultFunc: formatter
    })

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }
    const goToPath = (type, code) => {
      route.push({ name: 'shopList', query: { market: state.market } }) // detail button
    }
    const totalNum2 = computed(() => {
      return totalNum * 1
    })
    return {
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      totalNum2,
      resData,
      queryData,
      test,
      getData,
      getAllAuthPro,
      ToolTip,
      ...toRefs(params),
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped>
:deep(.el-form-item__label) {
  font-weight: bold;
}
:deep(.el-table th.el-table__cell) {
  padding: 4px 0;
}
:deep(.el-pagination) {
  margin-top: 0px;
  padding-top: 8px;
  padding-bottom: 8px;
}
:deep(.el-form-item) {
  margin-bottom: 0;
}
</style>
