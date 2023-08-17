<template>
  <div>
    <ChartFrame>
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        {{ $t('$shop_search_47') }}({{ resData.notice_shop_count }}/{{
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
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import dayjs from 'dayjs'
import { cloneDeep } from 'lodash'

import { noticeShopList, MARKETING_URL } from 'src/api/marketing.js'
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

export default {
  name: 'MarkeingTable',
  components: {
    ChartFrame,
    NTable,
    NButton
  },
  props: {
    condition: {}
  },
  emit: ['order', 'delete', 'notice'],
  setup(props, { emit }) {
    const route = useRoute()

    const state = reactive({
      headerStyle: null,
      isOrderStatus: false,
      checked: [],
      market: route.query?.Cpage || 'rakuten',
      tableName: [],
      mixParams: cloneDeep(props.condition),
      screenWidth: window.innerWidth / 1218,
      tableNameList: []
    })
    const Width = window.innerWidth / 1218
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
    function setMixParams(params) {
      Object.keys(params).forEach((key) => {
        state.mixParams[key] = params[key]
      })
    }

    function formatterTableName() {
      state.tableNameList = [
        {
          label: $t('$shop_list_20'),
          width: 'auto',
          minWidth: 60,
          render(h, row) {
            return h(
              <div>
                <a
                  class="shop-hover-underline"
                  href={row.shop_url}
                  target="_blank"
                  v-html={row.shop_title}
                ></a>
              </div>
            )
          }
        },
        {
          width: 110,
          align: 'right',
          children: [],
          headerRender() {
            let msg = ''
            if (state.market === 'rakuten') {
              msg = $t('$shop_list_22')
            } else if (state.market === 'yahoo') {
              msg = $t('$shop_list_66')
            }
            return (
              <div>
                <span>{$t('$shop_list_21')}</span>
                <ToolTip msg={msg}></ToolTip>
              </div>
            )
          },
          render(h, row) {
            let noNoticeBtn = ''
            if (!row.marketing_flag) {
              noNoticeBtn = (
                <NButton
                  colorType="grey"
                  style="width: 100px;height: 28px!important;"
                  onClick={(e) => emitNoticeShop(e, row)}
                >
                  {$t('$shop_list_23')}
                </NButton>
              )
            }
            return (
              <div class="b-flex b-align-center b-flex-direction-column">
                <div class={colorExplosive(row.explosive_index)}>
                  {row.explosive_index}
                </div>
                {noNoticeBtn}
              </div>
            )
          }
        },
        {
          width: 75 * Width,
          align: 'right',
          headerRender() {
            return (
              <div>
                <span>{$t('$shop_list_24')}</span>
                <br />
                <span>{$t('$shop_list_25')}</span>
                <br />
                <span>{$t('$shop_list_26')}</span>
              </div>
            )
          },
          prop: 'last_30_sales',
          fitColumn: true
        },
        {
          width: 60 * Width,
          align: 'right',
          headerRender() {
            return (
              <div>
                <span>{$t('$shop_list_27')}</span>
                <br />
                <span>{$t('$shop_list_28')}</span>
              </div>
            )
          },
          prop: 'hot_item_num',
          fitColumn: true
        },
        {
          label: $t('$shop_list_29'),
          children: [
            {
              headerRender() {
                return (
                  <div>
                    <span>{$t('$shop_list_30')}</span>
                    <br />
                    <span>{$t('$shop_list_31')}</span>
                  </div>
                )
              },
              prop: 'web_ad_shop',
              align: 'right',
              width: 70 * Width,
              fitColumn: true
            },
            {
              headerRender() {
                return (
                  <div>
                    <span>{$t('$shop_list_32')}</span>
                    <br />
                    <span>{$t('$shop_list_31')}</span>
                  </div>
                )
              },
              prop: 'web_ad_item',
              align: 'right',
              width: 60 * Width,
              fitColumn: true
            },
            {
              headerRender() {
                return (
                  <div>
                    <span>{$t('$shop_list_33')}</span>
                    <br />
                    <span>{$t('$shop_list_31')}</span>
                  </div>
                )
              },
              prop: 'web_ad_click',
              align: 'right',
              width: 80,
              fitColumn: true
            }
          ]
        },
        {
          label: $t('$shop_list_34'),
          children: [
            {
              headerRender() {
                return (
                  <div>
                    <span>{$t('$shop_list_30')}</span>
                    <br />
                    <span>{$t('$shop_list_31')}</span>
                  </div>
                )
              },
              prop: 'search_ad_shop',
              align: 'right',
              width: 70 * Width,
              fitColumn: true
            },
            {
              headerRender() {
                return (
                  <div>
                    <span>{$t('$shop_list_32')}</span>
                    <br />
                    <span>{$t('$shop_list_31')}</span>
                  </div>
                )
              },
              prop: 'search_ad_item',
              width: 60 * Width,
              align: 'right',
              fitColumn: true
            }
          ]
        },
        {
          label: $t('$shop_list_35'),
          children: [
            {
              headerRender() {
                return (
                  <div>
                    <span>{$t('$shop_list_30')}</span>
                    <br />
                    <span>{$t('$shop_list_31')}</span>
                  </div>
                )
              },
              prop: 'mail_ad_shop',
              align: 'right',
              width: 70 * Width,
              fitColumn: true
            },
            {
              headerRender() {
                return (
                  <div>
                    <span>{$t('$shop_list_32')}</span>
                    <br />
                    <span>{$t('$shop_list_31')}</span>
                  </div>
                )
              },
              prop: 'mail_ad_item',
              align: 'right',
              width: 60 * Width,
              fitColumn: true
            }
          ]
        },
        {
          width: 60 * Width,
          fitColumn: true,
          align: 'right',
          headerRender() {
            return (
              <div>
                <span>{$t('$shop_list_36')}</span>
                <br />
                <span>{$t('$shop_list_37')}</span>
              </div>
            )
          },
          prop: 'title_change_count'
        },
        {
          width: 60 * Width,
          align: 'right',
          fitColumn: true,
          headerRender() {
            return (
              <div>
                <span>{$t('$shop_list_38')}</span>
                <br />
                <span>{$t('$shop_list_37')}</span>
              </div>
            )
          },
          prop: 'price_change_count'
        },
        {
          width: 70 * Width,
          align: 'right',
          fitColumn: true,
          headerRender() {
            return (
              <div>
                <span>{$t('$shop_list_39')}</span>
                <br />
                <span>{$t('$shop_list_37')}</span>
              </div>
            )
          },
          prop: 'point_change_count'
        },
        {
          width: 50 * Width > 100 ? 100 : 50 * Width,
          label: $t('$shop_list_40'),
          prop: 'notice_date'
        },
        {
          label: $t('$shop_list_41'),
          width: 110,
          render(h, row) {
            if (!row.marketing_flag) {
              return (
                <div class="b-flex b-align-center b-flex-direction-column">
                  <NButton
                    colorType="grey"
                    style="width: 100px;height: 28px!important;"
                    onClick={(e) => emitNoticeShop(e, row)}
                  >
                    {$t('$shop_list_23')}
                  </NButton>
                </div>
              )
            } else {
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
          width: 70,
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
    function getTableName() {
      formatterTableName()
      state.tableName = cloneDeep(state.tableNameList)
      if (state.market === 'rakuten') {
        state.tableName[4].children.splice(2, 1)
      }
    }
    getTableName()

    function format(result) {
      result.forEach((item) => {
        item.last_30_sales = numFormat(item.last_30_sales / 1000)
        item.hot_item_num = numFormat(item.hot_item_num)
        item.title_change_count = numFormat(item.title_change_count)
        item.price_change_count = numFormat(item.price_change_count)
        item.point_change_count = numFormat(item.point_change_count)
        item.web_ad_shop = numFormat(item.web_ad.shop)
        item.web_ad_item = numFormat(item.web_ad.item)
        item.web_ad_click = numFormat(item.web_ad.click)
        item.search_ad_shop = numFormat(item.search_ad.shop)
        item.search_ad_item = numFormat(item.search_ad.item)
        item.mail_ad_shop = numFormat(item.mail_ad.shop)
        item.mail_ad_item = numFormat(item.mail_ad.item)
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
        params: state.mixParams,
        resultFunc
      })

    function hanldeDownload(type) {
      const params = {
        ...state.mixParams,
        dl_type: type
      }
      NDownLoad(params, MARKETING_URL.NOTICESHOPLIST, type)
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

    function showOrder() {
      state.isOrderStatus = !state.isOrderStatus
      if (state.isOrderStatus) {
        state.tableName.unshift({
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
        })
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
      emit('delete', shopIds, 'marketing')
    }
    function jumpToDetail(e, row) {
      setShopSession(row.platform_shop_code, row.shop_title)
      router.push({
        name: 'topItemList',
        query: {
          platform_shop_code: encodeURIComponent(row.platform_shop_code),
          Cpage: state.market
        }
      })
      // todo
    }

    function emitNoticeShop(e, row) {
      emit('notice', row)
    }

    function selectable(row) {
      if (row.marketing_deletable) {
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
