<template>
  <div>
    <ChartFrame>
      <template #title>
        <q-icon name="fas fa-list"></q-icon> 追加済みショップ({{
          resData.notice_shop_count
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
  </div>
</template>
<script>
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import { noticeShopList, MARKETING_URL } from 'src/api/marketing.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { numFormat } from 'src/util/numFormat.js'
import NButton from 'src/components/NButton'
import { colorExplosive } from '../commonJs/colorExplosive.js'
import { useRoute } from 'vue-router'
import { reactive, toRefs } from 'vue'
import { cloneDeep } from 'lodash'
import { NDownLoad } from 'src/util/download'
import ToolTip from 'src/components/Tooltip'
import router from 'src/router/index.js'
import store from 'src/store/index.js'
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
      tableName: []
    })

    const tableNameList = [
      {
        label: 'ショップ名',
        width: 'auto',
        minWidth: 300,
        render(h, row) {
          return h(
            <div>
              <a href={row.shop_url} target="_blank">{row.shop_title}</a>
            </div>
          )
        }
      },
      {
        width: 150,
        children: [],
        headerRender() {
          return (
            <div>
              <span>上昇指数</span>
              <ToolTip msg="上昇指数は、前月の1日から楽天の最新更新日までの期間に、売上指数が急激に上がった日の数値が確認できます。"></ToolTip>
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
                アクセス権限
              </NButton>
            )
          }
          return (
            <div class="b-flex b-align-center b-flex-direction-column">
              <div class={colorExplosive(row.explosive_index)}>{row.explosive_index}</div>
              {noNoticeBtn}
            </div>
          )
        }
      },
      {
        width: 100,
        headerRender() {
          return (
            <div>
              <span>最近30日</span>
              <br />
              <span>売上指数</span>
              <br />
              <span>（千円）</span>
            </div>
          )
        },
        prop: 'last_30_sales',
        fitColumn: true
      },
      {
        width: 100,
        headerRender() {
          return (
            <div>
              <span>ランク入り</span>
              <br />
              <span>商品数</span>
            </div>
          )
        },
        prop: 'hot_item_num',
        fitColumn: true
      },
      {
        label: 'WEB広告',
        children: [
          {
            headerRender() {
              return (
                <div>
                  <span>ショップ</span>
                  <br />
                  <span>広告</span>
                </div>
              )
            },
            prop: 'web_ad_shop',
            width: 80,
            fitColumn: true
          },
          {
            headerRender() {
              return (
                <div>
                  <span>商品</span>
                  <br />
                  <span>広告</span>
                </div>
              )
            },
            prop: 'web_ad_item',
            width: 80,
            fitColumn: true
          },
          {
            headerRender() {
              return (
                <div>
                  <span>クリック</span>
                  <br />
                  <span>広告</span>
                </div>
              )
            },
            prop: 'web_ad_click',
            width: 80,
            fitColumn: true
          }
        ]
      },
      {
        label: 'サーチ広告',
        children: [
          {
            headerRender() {
              return (
                <div>
                  <span>ショップ</span>
                  <br />
                  <span>広告</span>
                </div>
              )
            },
            prop: 'search_ad_shop',
            width: 80,
            fitColumn: true
          },
          {
            headerRender() {
              return (
                <div>
                  <span>商品</span>
                  <br />
                  <span>広告</span>
                </div>
              )
            },
            prop: 'search_ad_item',
            width: 80,
            fitColumn: true
          }
        ]
      },
      {
        label: 'メール広告',
        children: [
          {
            headerRender() {
              return (
                <div>
                  <span>ショップ</span>
                  <br />
                  <span>広告</span>
                </div>
              )
            },
            prop: 'mail_ad_shop',
            width: 80,
            fitColumn: true
          },
          {
            headerRender() {
              return (
                <div>
                  <span>商品</span>
                  <br />
                  <span>広告</span>
                </div>
              )
            },
            prop: 'mail_ad_item',
            width: 80,
            fitColumn: true
          }
        ]
      },
      {
        width: 80,
        fitColumn: true,
        headerRender() {
          return (
            <div>
              <span>商品名</span>
              <br />
              <span>変更数</span>
            </div>
          )
        },
        prop: 'title_change_count'
      },
      {
        width: 80,
        fitColumn: true,
        headerRender() {
          return (
            <div>
              <span>価格</span>
              <br />
              <span>変更数</span>
            </div>
          )
        },
        prop: 'price_change_count'
      },
      {
        width: 80,
        fitColumn: true,
        headerRender() {
          return (
            <div>
              <span>ポイント</span>
              <br />
              <span>変更数</span>
            </div>
          )
        },
        prop: 'point_change_count'
      },

      {
        width: 100,
        label: '追加時間',
        prop: 'notice_date'
      },
      {
        label: '操作',
        width: 150,
        render(h, row) {
          if (!row.marketing_flag) {
            return (
              <div class="b-flex b-align-center b-flex-direction-column">
                <NButton
                  colorType="grey"
                  style="width: 100px;height: 28px!important;"
                  onClick={(e) => emitNoticeShop(e, row)}
                >
                  アクセス権限
                </NButton>
              </div>
            )
          } else {
            return (
              <div style="display: flex;justify-content: center;">
                <NButton colorType="white" onClick={(e) => jumpToDetail(e, row)}>
                  詳細
                </NButton>
              </div>
            )
          }
        }
      },
      { width: 100, type: 'selection', selectable }
    ]

    function getTableName() {
      state.tableName = cloneDeep(tableNameList)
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
      params: props.condition,
      resultFunc
    })

    function hanldeDownload(type) {
      const params = {
        ...props.condition,
        dl_type: type
      }
      NDownLoad(params, MARKETING_URL.NOTICESHOPLIST, type)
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
    function jumpToDetail(e, row) {
      router.push({ name: 'topItemList', query: { platform_shop_code: encodeURIComponent(row.platform_shop_code), Cpage: state.market } })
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
      handleChecked,
      queryData,
      getAllAuthPro
    }
  }
}
</script>

<style scoped lang="scss">
@import url(./list.scss);
</style>
