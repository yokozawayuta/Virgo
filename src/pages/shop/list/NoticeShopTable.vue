<template>
  <ChartFrame>
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      &nbsp;{{ $t('$shop_search_47') }}({{ resData.notice_shop_count }}/{{
        resData.notice_shop_limit
      }})
    </template>
    <template #btns>
      <NButton
        colorType="white"
        class="btn-margin-left"
        @click.stop="showOrder"
      >
        {{ $t('$shop_list_19') }}
      </NButton>
      <NButton
        colorType="white"
        class="btn-margin-left"
        @click="hanldeDownload('xls')"
        v-if="!getAllAuthPro('CsvDownloadForbidden')"
      >
        <q-icon name="fas fa-download"></q-icon>
        XLS DL
      </NButton>
      <NButton
        colorType="white"
        class="btn-margin-left"
        @click="hanldeDownload('csv')"
        v-if="!getAllAuthPro('CsvDownloadForbidden')"
      >
        <q-icon name="fas fa-download"></q-icon>
        CSV DL
      </NButton>
      <NButton
        colorType="white"
        class="btn-margin-left btn-margin-left2"
        @click="emitDelete"
      >
        {{ $t('$shop_list_18') }}
      </NButton>
    </template>

    <template #content>
      <div class="q-pb-md">
        <NTable
          :tableName="tableName"
          :tableData="result"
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
          @current-change="clearAllCheckbox"
        />
      </div>
    </template>
  </ChartFrame>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import dayjs from 'dayjs'
import { cloneDeep } from 'lodash'
import { QTooltip } from 'quasar'

import { noticeShopList, SHOP_URL } from 'src/api/shop.js'
import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import store from 'src/store/index.js'
import { getAddDate } from 'src/util/date.js'
import { setShopSession } from 'src/util/diff.js'
import { NDownLoad } from 'src/util/download'
import { useMixPagination } from 'src/util/mixPagination.js'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NButton from 'src/components/NButton'
import NTable from 'src/components/NTable'
import ToolTip from 'src/components/Tooltip'

import { colorExplosive } from '../commonJs/colorExplosive.js'
import Chart from './Chart'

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
    onMounted(() => {
      window.onresize = () => {
        return (() => {
          state.screenWidth =
            window.innerWidth / 1218 ||
            document.documentElement.clientWidth / 1218 ||
            document.body.clientWidth / 1218
        })()
      }
    })
    const state = reactive({
      defaultSort: { prop: '', order: '' },
      headerStyle: null,
      isOrderStatus: false,
      checked: [],
      market: route.query?.Cpage || 'rakuten',
      tableName: [],
      screenWidth: window.innerWidth / 1218,
      tableNameList: []
    })
    function formatterTableName() {
      state.tableNameList = [
        {
          label: $t('$shop_list_20'),
          minWidth: 100,
          render(h, row) {
            let paypay = ''
            if (row.is_paypay * 1) {
              paypay = (
                <span>
                  <span class="badge" style="background-color:#F0AD4E">
                    P
                  </span>
                  <QTooltip class="bg-pink text-black" max-width="300px">
                    {$t('$shop_list_43')}
                  </QTooltip>
                </span>
              )
            }
            return h(
              <div style="width: 100%; display: flex; align-items: center; white-space: break-spaces;">
                <div style="display: block;width: 80%;">
                  {paypay}
                  <a
                    class="shop-hover-underline"
                    href={row.shop_url}
                    target="_blank"
                    v-html={row.shop_title}
                  ></a>
                </div>
                <NButton
                  colorType="orange"
                  style="float:right"
                  onClick={(e) => addToCompare(e, row)}
                >
                  {$t('$shop_list_44')}
                </NButton>
              </div>
            )
          }
        },
        {
          prop: 'main_category_title',
          minWidth: 70,
          label: '',
          children: [],
          headerRender() {
            return (
              <div>
                <span>{$t('$shop_search_26')}</span>
                <ToolTip msg={$t('$shop_list_45')}></ToolTip>
              </div>
            )
          }
        },
        {
          width: 50 * (state.screenWidth > 1 ? state.screenWidth + 0.2 : 1),
          fitColumn: true,
          align: 'right',
          headerRender() {
            let msg = ''
            if (state.market === 'rakuten') {
              msg = $t('$shop_list_46')
            } else if (state.market === 'yahoo') {
              msg = $t('$shop_list_47')
            }

            return (
              <div>
                <span>{$t('$shop_list_48')}</span>
                <br />
                <span>{$t('$shop_list_49')}</span>
                <ToolTip msg={msg}></ToolTip>
              </div>
            )
          },
          render(h, row) {
            return (
              <div class={colorExplosive(row.explosive_index)}>
                {row.explosive_index}
              </div>
            )
          }
        },
        {
          label: $t('$shop_list_50'),
          prop: 'explosive_date',
          width:
            50 * (state.screenWidth > 1 ? state.screenWidth + 0.7 : 1) > 100
              ? 100
              : 50 * (state.screenWidth > 1 ? state.screenWidth + 0.2 : 1)
        },
        {
          label: $t('$shop_list_51'),
          prop: 'item_num',
          align: 'right',
          minWidth: 70 * state.screenWidth,
          fitColumn: true,
          sortable: state.market === 'amazon' ? 'custom' : false
        },
        {
          prop: 'hot_item_num',
          minWidth: 70 * state.screenWidth,
          fitColumn: true,
          align: 'right',
          sortable: state.market === 'amazon' ? 'custom' : false,
          headerRender() {
            return (
              <span>
                <span>{$t('$shop_list_52')}</span>
                <br />
                <span>{$t('$shop_list_51')}</span>
              </span>
            )
          }
        },
        {
          label: $t('$shop_list_53'),
          children: [
            {
              label: $t('$shop_list_54'),
              children: [
                {
                  prop: 'last_7_sales',
                  minWidth: 70 * state.screenWidth,
                  fitColumn: true,
                  align: 'right',
                  sortable: 'custom',
                  headerRender() {
                    let msg = ''
                    if (state.market === 'rakuten') {
                      msg = $t('$shop_list_55', { value: 7 })
                    } else if (state.market === 'yahoo') {
                      msg = $t('$shop_list_56', { value: 7 })
                    } else if (state.market === 'amazon') {
                      msg = $t('$shop_list_57', { value: 7 })
                    }
                    return (
                      <span>
                        <span>{$t('$shop_list_58')}</span>
                        <ToolTip msg={msg}></ToolTip>
                      </span>
                    )
                  }
                }
              ]
            },
            {
              label: $t('$shop_list_59'),
              children: [
                {
                  prop: 'last_14_sales',
                  minWidth: 70 * state.screenWidth,
                  align: 'right',
                  fitColumn: true,
                  sortable: 'custom',
                  headerRender() {
                    let msg = ''
                    if (state.market === 'rakuten') {
                      msg = $t('$shop_list_55', { value: 14 })
                    } else if (state.market === 'yahoo') {
                      msg = $t('$shop_list_56', { value: 14 })
                    } else if (state.market === 'amazon') {
                      msg = $t('$shop_list_57', { value: 14 })
                    }
                    return (
                      <span>
                        <span>{$t('$shop_list_58')}</span>
                        <ToolTip msg={msg}></ToolTip>
                      </span>
                    )
                  }
                }
              ]
            },
            {
              label: $t('$shop_list_60'),
              children: [
                {
                  prop: 'last_30_sales',
                  minWidth: 70 * state.screenWidth,
                  align: 'right',
                  fitColumn: true,
                  sortable: 'custom',
                  headerRender() {
                    let msg = ''
                    if (state.market === 'rakuten') {
                      msg = $t('$shop_list_55', { value: 30 })
                    } else if (state.market === 'yahoo') {
                      msg = $t('$shop_list_56', { value: 30 })
                    } else if (state.market === 'amazon') {
                      msg = $t('$shop_list_57', { value: 30 })
                    }
                    return (
                      <span>
                        <span>{$t('$shop_list_58')}</span>
                        <ToolTip msg={msg}></ToolTip>
                      </span>
                    )
                  }
                }
              ]
            }
          ]
        },
        {
          label: $t('$shop_list_61'),
          prop: 'notice_date',
          width:
            50 * (state.screenWidth > 1 ? state.screenWidth + 0.3 : 1) > 100
              ? 100
              : 50 * (state.screenWidth + 0.3),
          sortable: 'custom'
        },
        {
          width: 190,
          headerRender() {
            return (
              <div>
                <span>{$t('$shop_list_62')}</span>
                <br />
                <span>{$t('$shop_list_63')}</span>
              </div>
            )
          },
          render(h, row) {
            return (
              <div>
                <Chart data={row.trend} key={row}></Chart>
              </div>
            )
          }
        },
        {
          label: $t('$shop_list_41'),
          width: 80,
          render(h, row) {
            return (
              <div style="display: flex;justify-content: center;">
                <NButton
                  colorType="white"
                  onClick={(e) => jumpToDetail(e, row)}
                >
                  {$t('$shop_list_42')}
                </NButton>
              </div>
            )
          }
        },

        // selector Checkbox
        {
          headerRender(h) {
            const vnode = h('div', [
              h('input', {
                type: 'checkbox',
                onChange(event) {
                  selectAllCheckBox(event.srcElement.checked)
                },
                class: 'all-check',
                style:
                  'margin-right: 4px; vertical-align: -0.06em; transform: scale(1.4);'
              }),
              h('span', $t('$choose'))
            ])
            return vnode
          },
          label: $t('$choose'),
          width: 70 * state.screenWidth,
          render(h, scope) {
            if (selectable(scope)) {
              const vnode = h('input', {
                type: 'checkbox',
                onChange(event) {
                  selectEachCheckBox(
                    scope.platform_shop_code,
                    event.srcElement.checked
                  )
                },
                class: 'each-check',
                style: 'transform: scale(1.4);'
              })
              return vnode
            } else {
              return (
                <div>
                  <input type="checkbox" disabled={true} />
                  <ToolTip
                    msg={
                      dayjs(
                        getAddDate(new Date(scope.notice_date), 'month', +1)
                      ).format('YYYY-MM-DD') + 'より変更可'
                    }
                  ></ToolTip>
                </div>
              )
            }
          }
        }
      ]
    }

    function moveCol() {
      return {
        label: '',
        width: 50,
        render(h, row) {
          const top = (
            <div
              onClick={() => emitOrder(row.platform_shop_code, 'top')}
              style="background-image:url(button-group2.png); background-position: -178px -149px; width: 15px; height: 15px; cursor: pointer; display:inline-block"
            ></div>
          )
          const up = (
            <div
              onClick={() => emitOrder(row.platform_shop_code, 'up')}
              style="background-image:url(button-group2.png); background-position: -200px -149px; width: 15px; height: 15px; cursor: pointer; display:inline-block"
            ></div>
          )

          const bottom = (
            <div
              onClick={() => emitOrder(row.platform_shop_code, 'bottom')}
              style="background-image:url(button-group2.png); background-position: -178px -173px; width: 15px; height: 15px; cursor: pointer; display:inline-block"
            ></div>
          )

          const down = (
            <div
              onClick={() => emitOrder(row.platform_shop_code, 'down')}
              style="background-image:url(button-group2.png); background-position: -200px -173px; width: 15px; height: 15px; cursor: pointer; display:inline-block"
            ></div>
          )

          if (row.index === 1) {
            return (
              <div>
                {bottom}
                {down}
              </div>
            )
          } else if (row.index === totalNum.value * 1) {
            return (
              <div>
                {top}
                {up}
              </div>
            )
          } else {
            return (
              <div>
                {top}
                {up}
                <br />
                {bottom}
                {down}
              </div>
            )
          }
        }
      }
    }
    function getTableName() {
      formatterTableName()
      state.tableName = cloneDeep(state.tableNameList)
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

    const { loading, result, queryData, curPage, pageSize, totalNum, resData } =
      useMixPagination({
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

    function showOrder() {
      state.isOrderStatus = !state.isOrderStatus
      if (state.isOrderStatus) {
        state.tableName.unshift(moveCol())
        state.headerStyle = function ({ row, rowIndex, columnIndex }) {
          if (rowIndex === 0) {
            if (columnIndex === 0) {
              return { borderRight: '0px !important' }
            }
          }
        }
      } else {
        state.tableName.shift()
        state.headerStyle = null
      }
    }

    function emitOrder(shopCode, actionType) {
      emit('order', {
        platform_shop_code: shopCode,
        action_type: actionType,
        curPage: curPage.value
      })
    }

    function emitDelete() {
      const shopIds = state.checked
      state.checked = []
      clearAllCheckbox()
      emit('delete', shopIds, 'shop')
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
      setShopSession(row.platform_shop_code, row.shop_title)
      router.push({
        name: 'itemList',
        query: {
          platform_shop_code: encodeURIComponent(row.platform_shop_code),
          Cpage: state.market
        }
      })
      e.stopPropagation()
      // todo
    }

    function addToCompare(e, row) {
      emit('addToCompare', row)
    }

    function setMixParams(params) {
      Object.keys(params).forEach((key) => {
        conditionState[key] = params[key]
      })
    }

    function selectable(row) {
      if (row.shop_deletable) {
        return true
      } else {
        return false
      }
    }

    const selectAllCheckBox = (checked) => {
      if (checked) {
        checkAllCheckbox()
      } else {
        clearAllCheckbox()
      }
    }
    const selectEachCheckBox = (id, checked) => {
      if (checked) {
        checkCheckbox(id)
      } else {
        clearCheckbox(id)
      }
    }
    const checkAllCheckbox = () => {
      state.checked = []

      for (const element of result.value) {
        state.checked.push(element?.platform_shop_code)
      }
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = true
      }
    }
    const clearAllCheckbox = () => {
      state.checked = []
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = false
      }
      const el2 = document.getElementsByClassName('all-check')
      for (const element2 of el2) {
        element2.checked = false
      }
    }
    const checkCheckbox = (id) => {
      state.checked.push(id)
    }
    const clearCheckbox = (id) => {
      const index = state.checked.indexOf(id)
      state.checked.splice(index, 1)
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
      handleSort,
      addToCompare,
      queryData,
      getAllAuthPro,
      setMixParams,
      clearAllCheckbox
    }
  }
}
</script>

<style scoped lang="scss">
@import url('./list.scss');
</style>
