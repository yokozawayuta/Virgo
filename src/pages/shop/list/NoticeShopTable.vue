<template>
  <ChartFrame>
    <template #title>
      <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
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
        <q-icon name="fas fa-sort"></q-icon>
        {{ $t('$shop_list_19') }}
      </NButton>
      <NButton
        colorType="white"
        class="btn-margin-left"
        @click="handleDownload('xls')"
        v-if="getAllAuth('Download')"
      >
        <q-icon name="fas fa-download"></q-icon>
        XLS DL
      </NButton>
      <NButton
        colorType="white"
        class="btn-margin-left"
        @click="handleDownload('csv')"
        v-if="getAllAuth('Download')"
      >
        <q-icon name="fas fa-download"></q-icon>
        CSV DL
      </NButton>
      <NButton
        colorType="white"
        class="btn-margin-left btn-margin-left2"
        @click="emitDelete"
      >
        <q-icon name="fas fa-minus-circle"></q-icon>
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
          v-loading2="loading"
          border
        >
          <template #empty>
            <div style="color: #000">
              {{ $t('$shop_not_added') }}
            </div>
          </template>
        </NTable>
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
import { reactive, toRefs, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'

import dayjs from 'dayjs'
import { cloneDeep } from 'lodash'
import { QTooltip } from 'quasar'

import { colorExplosive } from '../commonJs/colorExplosive.js'
import Chart from './Chart'

import { noticeShopList, SHOP_URL } from '@/api/shop.js'
import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import NButton from '@/components/NButton'
import NTable from '@/components/NTable'
import ToolTip from '@/components/Tooltip'
import router from '@/router/index.js'
import store from '@/store/index.js'
import { setShopSession } from '@/util/diff.js'
import { NDownLoad } from '@/util/download'
import { useMixPagination } from '@/util/mixPagination.js'
import { numFormat } from '@/util/numFormat.js'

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
      tableName: [],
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
              paypay = h('span', [
                h(
                  'span',
                  {
                    class: 'badge',
                    style: 'background-color:#F0AD4E'
                  },
                  'P'
                ),
                h(
                  QTooltip,
                  {
                    class: 'bg-pink text-black',
                    maxWidth: '300px'
                  },
                  $t('$shop_list_43')
                )
              ])
            }
            return h(
              'div',
              {
                style:
                  'width: 100%; display: flex; align-items: center; white-space: break-spaces;'
              },
              [
                h(
                  'div',
                  {
                    style: 'display: block;width: 80%;'
                  },
                  [
                    paypay,
                    h(
                      'a',
                      {
                        class: 'shop-hover-underline',
                        href: row.shop_url,
                        target: '_blank'
                      },
                      row.shop_title
                    )
                  ]
                ),
                h(
                  NButton,
                  {
                    colorType: 'orange',
                    style: 'float:right',
                    onClick: (e) => addToCompare(e, row)
                  },
                  $t('$shop_list_44')
                )
              ]
            )
          }
        },
        // ジャンル
        {
          prop: 'main_category_title',
          minWidth: 70,
          label: '',
          children: [],
          headerRender(h) {
            return h('div', [
              h('span', $t('$shop_search_26')),
              h(ToolTip, { msg: $t('$shop_list_45') })
            ])
          }
        },
        // 上昇指数
        {
          minWidth: 50,
          fitColumn: true,
          align: 'right',
          headerRender(h) {
            let msg = ''
            if (state.market === 'rakuten') {
              msg = $t('$shop_list_46')
            } else if (state.market === 'yahoo') {
              msg = $t('$shop_list_47')
            }

            return h('div', [
              h('span', $t('$shop_list_48')),
              h('br'),
              h('span', $t('$shop_list_49')),
              h(ToolTip, { msg })
            ])
          },
          render(h, row) {
            return h(
              'div',
              {
                class: colorExplosive(row.explosive_index)
              },
              row.explosive_index
            )
          }
        },
        // 上昇時間
        {
          label: $t('$shop_list_50'),
          prop: 'explosive_date',
          width: 100
        },
        // 商品数
        {
          label: $t('$shop_list_51'),
          prop: 'item_num',
          align: 'right',
          minWidth: 70,
          fitColumn: true,
          sortable: state.market === 'amazon' ? 'custom' : false
        },
        // ランク入り商品数
        {
          prop: 'hot_item_num',
          minWidth: 90,
          fitColumn: true,
          align: 'right',
          sortable: state.market === 'amazon' ? 'custom' : false,
          headerRender(h) {
            return h('span', { class: 'render-header-right' }, [
              h('span', {}, $t('$shop_list_52')),
              h('span', {}, $t('$shop_list_51'))
            ])
          }
        },
        // 直近売上指数
        {
          label: $t('$shop_list_53'),
          children: [
            {
              label: $t('$shop_list_54'),
              children: [
                {
                  prop: 'last_7_sales',
                  minWidth: 70,
                  fitColumn: true,
                  align: 'right',
                  sortable: 'custom',
                  headerRender(h) {
                    let msg = ''
                    if (state.market === 'rakuten') {
                      msg = $t('$shop_list_55', { value: 7 })
                    } else if (state.market === 'yahoo') {
                      msg = $t('$shop_list_56', { value: 7 })
                    } else if (state.market === 'amazon') {
                      msg = $t('$shop_list_57', { value: 7 })
                    }
                    return h('span', {}, [
                      h('span', {}, $t('$shop_list_58')),
                      h(ToolTip, { msg })
                    ])
                  }
                }
              ]
            },
            {
              label: $t('$shop_list_59'),
              children: [
                {
                  prop: 'last_14_sales',
                  minWidth: 70,
                  align: 'right',
                  fitColumn: true,
                  sortable: 'custom',
                  headerRender(h) {
                    let msg = ''
                    if (state.market === 'rakuten') {
                      msg = $t('$shop_list_55', { value: 14 })
                    } else if (state.market === 'yahoo') {
                      msg = $t('$shop_list_56', { value: 14 })
                    } else if (state.market === 'amazon') {
                      msg = $t('$shop_list_57', { value: 14 })
                    }
                    return h('span', {}, [
                      h('span', {}, $t('$shop_list_58')),
                      h(ToolTip, { msg })
                    ])
                  }
                }
              ]
            },
            {
              label: $t('$shop_list_60'),
              children: [
                {
                  prop: 'last_30_sales',
                  minWidth: 70,
                  align: 'right',
                  fitColumn: true,
                  sortable: 'custom',
                  headerRender(h) {
                    let msg = ''
                    if (state.market === 'rakuten') {
                      msg = $t('$shop_list_55', { value: 30 })
                    } else if (state.market === 'yahoo') {
                      msg = $t('$shop_list_56', { value: 30 })
                    } else if (state.market === 'amazon') {
                      msg = $t('$shop_list_57', { value: 30 })
                    }
                    return h('span', {}, [
                      h('span', {}, $t('$shop_list_58')),
                      h(ToolTip, { msg })
                    ])
                  }
                }
              ]
            }
          ]
        },
        // 追跡時間
        {
          label: $t('$shop_list_61'),
          prop: 'notice_date',
          width: 100,
          sortable: 'custom'
        },
        // 最近10日売上情勢
        {
          width: 190,
          headerRender(h) {
            return h('div', [
              h('span', $t('$shop_list_62')),
              h('br'),
              h('span', $t('$shop_list_63'))
            ])
          },
          render(h, row) {
            return h('div', [
              h(Chart, {
                key: row,
                data: row.trend
              })
            ])
          }
        },
        // 操作
        {
          label: $t('$shop_list_41'),
          width: 80,
          render(h, row) {
            return h(
              'div',
              {
                style: 'display: flex;justify-content: center;'
              },
              [
                h(
                  NButton,
                  {
                    colorType: 'white',
                    onClick: (e) => jumpToDetail(e, row)
                  },
                  $t('$shop_list_42')
                )
              ]
            )
          }
        },
        // selector Checkbox
        {
          headerRender(h) {
            return h('div', [
              h('input', {
                onChange: (e) => {
                  selectAllCheckBox(e.target.checked)
                },
                id: 'checkAll',
                type: 'checkbox',
                class: 'all-check',
                style:
                  'margin-right: 4px; vertical-align: -0.06em; transform: scale(1.4);'
              }),
              h('label', { for: 'checkAll' }, $t('$choose'))
            ])
          },
          label: $t('$choose'),
          width: 70,
          render(h, scope) {
            if (selectable(scope)) {
              return h('input', {
                type: 'checkbox',
                class: 'each-check',
                style: 'transform: scale(1.4);',
                onChange: (e) => {
                  selectEachCheckBox(scope.platform_shop_code, e.target.checked)
                }
              })
            } else {
              return h('div', [
                h('input', {
                  type: 'checkbox',
                  disabled: true
                }),
                h(ToolTip, {
                  msg: messageFor31days(scope.notice_date)
                })
              ])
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
          const top = h('div', {
            onClick: () => emitOrder(row.platform_shop_code, 'top'),
            style: {
              backgroundImage: 'url(button-group2.png)',
              backgroundPosition: '-178px -149px',
              width: '15px',
              height: '15px',
              cursor: 'pointer',
              display: 'inline-block'
            }
          })

          const up = h('div', {
            onClick: () => emitOrder(row.platform_shop_code, 'up'),
            style: {
              backgroundImage: 'url(button-group2.png)',
              backgroundPosition: '-200px -149px',
              width: '15px',
              height: '15px',
              cursor: 'pointer',
              display: 'inline-block'
            }
          })

          const bottom = h('div', {
            onClick: () => emitOrder(row.platform_shop_code, 'bottom'),
            style: {
              backgroundImage: 'url(button-group2.png)',
              backgroundPosition: '-178px -173px',
              width: '15px',
              height: '15px',
              cursor: 'pointer',
              display: 'inline-block'
            }
          })

          const down = h('div', {
            onClick: () => emitOrder(row.platform_shop_code, 'down'),
            style: {
              backgroundImage: 'url(button-group2.png)',
              backgroundPosition: '-200px -173px',
              width: '15px',
              height: '15px',
              cursor: 'pointer',
              display: 'inline-block'
            }
          })

          if (row.index === 1) {
            return h('div', [bottom, down])
          } else if (row.index === totalNum.value * 1) {
            return h('div', [top, up])
          } else {
            return h('div', [top, up, h('br'), bottom, down])
          }
        }
      }
    }
    function messageFor31days(date) {
      return dayjs(new Date(date).getTime() + 31 * 3600 * 24 * 1000).format(
        'YYYY-MM-DD' + 'より変更可'
      )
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

    function handleDownload(type) {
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
      clearAllCheckbox()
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
      clearAllCheckbox()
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
        const el2 = document.getElementsByClassName('all-check')
        for (const element2 of el2) {
          element2.checked = false
        }
        clearCheckbox(id)
      }
    }
    const checkAllCheckbox = () => {
      state.checked = []

      for (const element of result.value) {
        if (element.shop_deletable * 1 > 0) {
          state.checked.push(element?.platform_shop_code)
        }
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
      let count = 0
      result.value.forEach((item) => {
        if (item.shop_deletable * 1 > 0) {
          count++
        }
      })
      if (state.checked.length === count) {
        const el2 = document.getElementsByClassName('all-check')
        for (const element2 of el2) {
          element2.checked = true
        }
      }
    }
    const clearCheckbox = (id) => {
      const index = state.checked.indexOf(id)
      state.checked.splice(index, 1)
    }

    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }

    const langstore = useStore()
    //  Watchlanguage change
    watch(
      () => langstore.state.lang.language,
      (newVal) => {
        getTableName()
      }
    )

    return {
      ...toRefs(state),
      resData,
      result,
      loading,
      curPage,
      pageSize,
      totalNum,
      handleDownload,
      emitDelete,
      showOrder,
      handleSort,
      addToCompare,
      queryData,
      getAllAuth,
      setMixParams,
      clearAllCheckbox
    }
  }
}
</script>

<style scoped lang="scss">
@import url('./list.scss');
</style>
