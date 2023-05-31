<template>
  <ChartFrame>
    <template #title>
      <q-icon name="fas fa-list"></q-icon>&nbsp;追加済みショップ({{
        resData.total_num
      }}/{{ resData.notice_shop_limit }})
    </template>
    <template #btns>
      <NButton colorType="white" class="btn-margin-left" @click.stop="showOrder">
        並替
      </NButton>
      <NButton colorType="white" class="btn-margin-left" @click="hanldeDownload('xls')" v-if="getAllAuthPro('CsvDownload')">
        <q-icon name="fas fa-download"></q-icon>XLS DL
      </NButton>
      <NButton colorType="white" class="btn-margin-left" @click="hanldeDownload('csv')" v-if="getAllAuthPro('CsvDownload')">
        <q-icon name="fas fa-download"></q-icon>CSV DL
      </NButton>
      <NButton
        colorType="white"
        class="btn-margin-left btn-margin-left2"
        @click="emitDelete"
        >削除
      </NButton>
    </template>

    <template #content>
      <div class="q-pb-md">
        <NTable
          :tableName="tableName"
          :tableData="result"
          :multipleSelect="false"
          @checkSelect="handleChecked"
          :defaultSort="defaultSort"
          @changeSort="handleSort"
          :headerMethod="headerStyle"
          v-loading="loading"
          border
        ></NTable>
        <el-pagination
          background
          layout="prev, pager, next"
          :total="totalNum"
          v-model:current-page="curPage"
          :pageSize="pageSize"
          class="b-justify-end q-mt-md"
        />
      </div>
    </template>
  </ChartFrame>
</template>
<script>
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import ToolTip from 'src/components/Tooltip'
import { noticeShopList, SHOP_URL } from 'src/api/shop.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { numFormat } from 'src/util/numFormat.js'
import NButton from 'src/components/NButton'
import { colorExplosive } from '../commonJs/colorExplosive.js'
import { NDownLoad } from 'src/util/download'
import { reactive, toRefs, watch } from 'vue'
import Chart from './Chart'
import { useRoute } from 'vue-router'
import { cloneDeep } from 'lodash'
import { QTooltip } from 'quasar'
import router from 'src/router/index.js'
import store from 'src/store/index.js'
export default {
  name: 'NoticeShopTable',
  components: {
    ChartFrame,
    NTable,
    NButton
  },
  props: {
    condition: {}
  },
  emit: ['order', 'delete', 'addToCompare'],
  setup(props, { emit }) {
    const route = useRoute()
    const conditionState = reactive({
      market: props.condition.market,
      shop_title: props.condition.shop_title,
      platform_shop_code: props.condition.platform_shop_code,
      sort_type: 'order',
      order_type: 'desc'
    })

    const state = reactive({
      defaultSort: { prop: '', order: '' },
      headerStyle: null,
      isOrderStatus: false,
      checked: [],
      market: route.query?.Cpage || 'rakuten',
      tableName: []
    })

    const tableNameList = [
      {
        label: 'ショップ名',
        width: 'auto',
        minWidth: 300,
        render(h, row) {
          let paypay = ''
          if (row.is_paypay * 1) {
            paypay = (
              <span>
                <span class="badge" style="background-color:#F0AD4E">
                  P
                </span>
                <QTooltip class="bg-pink text-black" max-width="300px">
                  PayPayモールに出店している店舗です。
                </QTooltip>
              </span>
            )
          }
          return h(
            <div style="width: 100%; display: flex; align-items: center; white-space: break-spaces;">
              <div style="display: block;width: 80%;">
                {paypay}
                <a href={row.shop_url} target="_blank">{row.shop_title}</a>
              </div>
              <NButton
                colorType="orange"
                style="float:right"
                onClick={(e) => addToCompare(e, row)}
              >
                比较
              </NButton>
            </div>
          )
        }
      },
      {
        prop: 'main_category_title',
        width: 100,
        fitColumn: true,
        label: '',
        children: [],
        headerRender() {
          return (
            <div>
              <span>ジャンル</span>
              <ToolTip msg="ショップで取扱われている主な商品のジャンルです。"></ToolTip>
            </div>
          )
        }
      },
      {
        width: 100,
        headerRender() {
          let msg = ''
          if (state.market === 'rakuten') {
            msg =
              '上昇指数は、前月の1日から楽天の最新更新日までの期間に、売上指数が急激に上がった日の数値が確認できます。'
          } else if (state.market === 'yahoo') {
            msg =
              '上昇指数は、前月の1日からYahooの最新更新日までの期間に、売上指数が急激に上がった日の数値が確認できます。'
          }

          return (
            <div>
              <span>上昇</span>
              <br />
              <span>指数</span>
              <ToolTip msg={msg}></ToolTip>
            </div>
          )
        },
        render(h, row) {
          return (
            <div class={colorExplosive(row.explosive_index)}>{row.explosive_index}</div>
          )
        }
      },
      { label: '上昇時間', prop: 'explosive_date', width: 100 },
      {
        label: '商品数',
        prop: 'item_num',
        width: 100,
        fitColumn: true,
        sortable: state.market === 'amazon' ? 'custom' : false
      },
      {
        prop: 'hot_item_num',
        width: 100,
        fitColumn: true,
        sortable: state.market === 'amazon' ? 'custom' : false,
        headerRender() {
          return (
            <span>
              <span>ランク入り</span>
              <br />
              <span>商品数</span>
            </span>
          )
        }
      },
      {
        label: '直近売上指数（千円）',
        children: [
          {
            label: '7日',
            children: [
              {
                prop: 'last_7_sales',
                width: 100,
                fitColumn: true,
                sortable: 'custom',
                headerRender() {
                  let msg = ''
                  if (state.market === 'rakuten') {
                    msg =
                      '楽天のランキング順位、レビュー数、価格、トレンドから算出した過去７日間の売上推定値です'
                  } else if (state.market === 'yahoo') {
                    msg =
                      'Yahooのランキング順位、レビュー数、価格、トレンドから算出した過去7日間の売上推定値です'
                  } else if (state.market === 'amazon') {
                    msg =
                      'Amazonのランキング順位、レビュー数、価格、トレンドから算出した過去7日間の売上推定値です'
                  }
                  return (
                    <span>
                      <span>売上</span>
                      <ToolTip msg={msg}></ToolTip>
                    </span>
                  )
                }
              }
            ],
            width: 100
          },
          {
            label: '14日',
            children: [
              {
                prop: 'last_14_sales',
                width: 100,
                fitColumn: true,
                sortable: 'custom',
                headerRender() {
                  let msg = ''
                  if (state.market === 'rakuten') {
                    msg =
                      '楽天のランキング順位、レビュー数、価格、トレンドから算出した過去14日間の売上推定値です'
                  } else if (state.market === 'yahoo') {
                    msg =
                      'Yahooのランキング順位、レビュー数、価格、トレンドから算出した過去14日間の売上推定値です'
                  } else if (state.market === 'amazon') {
                    msg =
                      'Amazonのランキング順位、レビュー数、価格、トレンドから算出した過去14日間の売上推定値です'
                  }
                  return (
                    <span>
                      <span>売上</span>
                      <ToolTip msg={msg}></ToolTip>
                    </span>
                  )
                }
              }
            ],
            width: 100
          },
          {
            label: '30日',
            children: [
              {
                prop: 'last_30_sales',
                width: 100,
                fitColumn: true,
                sortable: 'custom',
                headerRender() {
                  let msg = ''
                  if (state.market === 'rakuten') {
                    msg =
                      '楽天のランキング順位、レビュー数、価格、トレンドから算出した過去30日間の売上推定値です'
                  } else if (state.market === 'yahoo') {
                    msg =
                      'Yahooのランキング順位、レビュー数、価格、トレンドから算出した過去30日間の売上推定値です'
                  } else if (state.market === 'amazon') {
                    msg =
                      'Amazonのランキング順位、レビュー数、価格、トレンドから算出した過去30日間の売上推定値です'
                  }
                  return (
                    <span>
                      <span>売上</span>
                      <ToolTip msg={msg}></ToolTip>
                    </span>
                  )
                }
              }
            ],
            width: 100
          }
        ],
        width: 300
      },
      { label: '追加時間', prop: 'notice_date', width: 100, sortable: 'custom' },
      {
        width: 200,
        headerRender() {
          return (
            <div>
              <span>最近10日</span>
              <br />
              <span>売上情勢</span>
            </div>
          )
        },
        render(h, row) {
          return (
            <div>
              {' '}
              <Chart data={row.trend} key={row}></Chart>
            </div>
          )
        }
      },
      {
        label: '操作',
        width: 100,
        render(h, row) {
          return (
            <div style="display: flex;justify-content: center;">
              <NButton colorType="white" onClick={(e) => jumpToDetail(e, row)}>
                詳細
              </NButton>
            </div>
          )
        }
      },
      { width: 100, type: 'selection', selectable }
    ]

    function getTableName() {
      state.tableName = cloneDeep(tableNameList)
      if (state.market === 'yahoo') {
        state.tableName.splice(3, 1)
      } else if (state.market === 'amazon') {
        state.tableName.splice(1, 3)
      }
    }
    getTableName()

    function format(result) {
      result.forEach((item) => {
        item.item_num = numFormat(item.item_num)
        item.hot_item_num = numFormat(item.hot_item_num)
        item.last_7_sales = numFormat((item.last_7_sales * 1) / 1000)

        item.last_14_sales = numFormat((item.last_14_sales * 1) / 1000)

        item.last_30_sales = numFormat((item.last_30_sales * 1) / 1000)
      })
      return result
    }
    function resultFunc(result) {
      result = format(result)
      return result
    }

    const {
      loading,
      result,
      queryData,
      curPage,
      pageSize,
      totalNum,
      resData
    } = useMixPagination({
      step: 10,
      apiFunc: noticeShopList,
      params: conditionState,
      resultFunc
    })

    function hanldeDownload(type) {
      const params = {
        ...conditionState,
        dl_type: type
      }
      NDownLoad(params, SHOP_URL.NOTICESHOPLIST, type)
    }

    function handleChecked(result) {
      state.checked = result
    }

    function showOrder() {
      state.isOrderStatus = !state.isOrderStatus
      if (state.isOrderStatus) {
        state.tableName.unshift({
          label: 'ショップ名',
          width: 50,
          render(h, row) {
            return (
              <div>
                <div
                  onClick={() => emitOrder(row.platform_shop_code, 'top')}
                  style="background-image:url(button-group2.png); background-position: -178px -149px; width: 15px; height: 15px; cursor: pointer; display:inline-block"
                ></div>
                <div
                  onClick={() => emitOrder(row.platform_shop_code, 'up')}
                  style="background-image:url(button-group2.png); background-position: -200px -149px; width: 15px; height: 15px; cursor: pointer; display:inline-block"
                ></div>
                <br />
                <div
                  onClick={() => emitOrder(row.platform_shop_code, 'bottom')}
                  style="background-image:url(button-group2.png); background-position: -178px -173px; width: 15px; height: 15px; cursor: pointer; display:inline-block"
                ></div>
                <div
                  onClick={() => emitOrder(row.platform_shop_code, 'down')}
                  style="background-image:url(button-group2.png); background-position: -200px -173px; width: 15px; height: 15px; cursor: pointer; display:inline-block"
                ></div>
              </div>
            )
          }
        })
        state.headerStyle = function ({ row, rowIndex, columnIndex }) {
          if (rowIndex === 0) {
            row[0].colSpan = 2
            row[1].colSpan = 0
            if (columnIndex === 1) {
              return { display: 'none' }
            }
          }
        }
      } else {
        state.tableName.shift()
        state.headerStyle = null
      }
    }

    function emitOrder(shopCode, actionType) {
      emit('order', { platform_shop_code: shopCode, action_type: actionType, curPage })
    }

    function emitDelete() {
      const shopIds = state.checked.map((i) => i.platform_shop_code)
      emit('delete', shopIds)
    }

    function handleSort({ prop, order }) {
      state.defaultSort.prop = prop
      state.defaultSort.order = order
      if (!order) {
        return
      }
      conditionState.sort_type = state.defaultSort.prop
      conditionState.order_type =
        state.defaultSort.order === 'descending' ? 'desc' : 'asc'
      queryData(1, true)
    }

    function jumpToDetail(e, row) {
      router.push({ name: 'itemList', query: { platform_shop_code: encodeURIComponent(row.platform_shop_code), Cpage: state.market } })
      e.stopPropagation()
      // todo
    }

    function addToCompare(e, row) {
      emit('addToCompare', row)
    }

    watch(
      () => props.condition,
      (newval) => {
        conditionState.market = newval.market
        conditionState.shop_title = newval.shop_title
        conditionState.platform_shop_code = newval.platform_shop_code
      },
      {
        deep: true
      }
    )

    function selectable(row) {
      if (row.shop_deletable) {
        return true
      } else {
        return false
      }
    }

    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }
    return {
      ...toRefs(state),
      resData,
      result,
      loading,
      curPage,
      pageSize,
      totalNum,
      hanldeDownload,
      emitDelete,
      showOrder,
      handleChecked,
      handleSort,
      addToCompare,
      queryData,
      getAllAuthPro
    }
  }
}
</script>

<style scoped lang="scss">
@import url(./list.scss);
</style>
