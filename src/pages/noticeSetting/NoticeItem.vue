<template>
  <div
    class="b-flex b-row-nowarp b-align-center b-space-between container"
    style="height: 23px"
  >
    <div class="title">
      <q-icon name="fas fa-sliders-h"></q-icon>
      <span class="noticeItemTitle">&nbsp;&nbsp;{{ $t('$itemAll') }}</span>
    </div>
    <span>
      {{ $t('$isAllColumn') }}
      <el-switch v-model="isAll" @change="getNameList" />
    </span>
  </div>
  <div class="cateSelect">
    <el-select
      v-model="catelog"
      :key="reload"
      placeholder="Select"
      class="big"
      @change="getItemData('catelog')"
    >
      <el-option
        v-for="(item, index) in cateList"
        :key="index"
        :label="item.value"
        :value="item"
      />
    </el-select>
    <el-select
      v-if="catelog?.child?.length > 0"
      :key="reload"
      v-model="catelog2"
      placeholder="Select"
      size="large"
      @change="getItemData('catelog')"
    >
      <el-option
        v-for="(item, index) in catelog.child"
        :key="index"
        :label="item.value"
        :value="item.key"
      />
    </el-select>
  </div>
  <div>
    <p class="notice">{{ $t('$itemNotice') }}</p>
    <div class="b-flex b-row-nowarp b-align-center b-space-between">
      <span>
        <normal-btn
          :label="$t('$addUpdate')"
          iconLeft="fas fa-edit"
          :disabled="selectData.length > 0 ? false : true"
          class="blueBtn"
          @click="selectData.length > 0 ? openSetDialog() : ''"
        ></normal-btn>
        <normal-btn
          :label="$t('$delete')"
          iconLeft="fas fa-minus-circle"
          :disabled="showCancle"
          class="blueBtn q-ml-md"
          @click="!showCancle ? (relieve = true) : ''"
        ></normal-btn>
      </span>
      <span class="b-flex b-row-nowarp b-align-center b-justify-start">
        <el-input
          :placeholder="$t('$itemNameOrUrl')"
          v-model="params.title"
          clearable
          @clear="getItemData('title')"
        ></el-input>
        <normal-btn
          :label="$t('$filter')"
          class="blueBtn search"
          @click="getItemData('title')"
        ></normal-btn>
      </span>
    </div>
  </div>
  <div class="table-content" v-loading="loading">
    <NTable
      border
      :tableName="tableName"
      :defaultSort="defaultSort"
      :tableData="tableData"
      :multipleSelect="false"
      :selectFunc="selectFunc"
      @changeSort="getItemData('order', $event)"
      @checkSelect="checkSelect"
    >
      <template v-slot:empty>
        <div class="noData">
          {{ $t('$noNoticeData') }}
          <el-button @click="goToItemAnalyse">{{ $t('$itemMove') }}</el-button>
        </div>
      </template>
    </NTable>
  </div>
  <div class="pagination-content">
    <el-pagination
      background
      layout="prev, pager, next"
      :total="totalNum"
      v-model:current-page="curPage"
      :pageSize="pageSize"
      class="b-justify-end q-mt-md"
    />
  </div>
  <n-dialog
    v-model="dialogShow"
    width="35%"
    :show-close="true"
    align-center
    id="notice"
  >
    <template #header>
      <div>
        {{
          $t('$itemAddTitle') +
          (resData.notification_limit - resData.notification_num) +
          '/' +
          resData.notification_limit +
          '）'
        }}
      </div>
    </template>
    <div>
      <p>{{ $t('$noticeDialog') }}</p>
      <el-radio-group v-model="notice" class="notice-obj">
        <el-radio label="price_num">
          <el-input
            v-model="price"
            :class="priceError ? 'small error' : 'small'"
            id="price"
            @input="price = price.replace(/\D/g, '')"
          ></el-input>
          <span>{{ $t('$minPrice') }}</span>
        </el-radio>
        <el-radio label="price_rate">
          {{ $t('$beforeDayPrice') }}
          <el-input
            v-model="percent"
            :class="percentError ? 'small error' : 'small'"
            id="percent"
            @input="percent = percent.replace(/^(0+)|[^\d]+/g, '')"
          ></el-input>
          <span>{{ $t('$minPercent') }}</span>
        </el-radio>
      </el-radio-group>
    </div>
    <template #footer>
      <div class="dialog-footer b-justify-center">
        <NormalBtn
          :label="$t('$confirm2')"
          class="orangeBtn q-mr-md blueBtn"
          @click="setNotice"
        ></NormalBtn>
        <NormalBtn
          :label="$t('$cancel2')"
          no-caps
          class=""
          @click="() => (dialogShow = false)"
        ></NormalBtn>
      </div>
    </template>
  </n-dialog>
  <n-dialog
    v-model="relieve"
    width="35%"
    :show-close="true"
    align-center
    id="notice"
  >
    <template #header>
      <div>{{ $t('$deleteNotice') }}</div>
    </template>
    <div>
      <p>{{ $t('$deleteItemNotice') }}</p>
    </div>
    <template #footer>
      <div class="dialog-footer b-justify-center">
        <NormalBtn
          :label="$t('$confirm2')"
          class="orangeBtn q-mr-md blueBtn"
          @click="cancelItem"
        ></NormalBtn>
        <NormalBtn
          :label="$t('$cancel2')"
          no-caps
          class=""
          @click="() => (relieve = false)"
        ></NormalBtn>
      </div>
    </template>
  </n-dialog>
</template>
<script>
import { defineComponent, reactive, toRefs, watch, ref } from 'vue'
import { useRouter } from 'vue-router'

import { $t } from 'boot/i18n.js'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash-es'

import {
  catalogDropDown,
  getItemList,
  cancelItemNotification,
  setItemNotification
} from 'src/api/noticeItem'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { numFormat } from 'src/util/numFormat'

import NDialog from 'src/components/NDialog.vue'
import NTable from 'src/components/NTable.vue'
import NormalBtn from 'src/components/NormalBtn.vue'
import Tooltip from 'src/components/Tooltip.vue'
export default defineComponent({
  components: { NormalBtn, NTable, NDialog },
  setup() {
    const route = useRouter()

    const cateList = ref([])
    const defaultSort = ref({
      prop: 'last_30_sales',
      order: 'descending'
    })
    const state = reactive({
      isAll: false,
      reload: false,
      dialogShow: false,
      relieve: false,
      catelog: {},
      catelog2: '',
      tableName: [],
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      notice: 'price_num',
      price: '',
      priceError: false,
      showCancle: true,
      percent: '',
      percentError: false,
      title: '',
      selectData: []
    })
    const params = ref({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      catalog_id: '',
      sort_type: '',
      order_type: '',
      title: ''
    })
    function selectFunc(row, row1) {
      if (
        row?.unique_item_code &&
        row1?.unique_item_code &&
        row?.unique_item_code === row1?.unique_item_code
      ) {
        return true
      } else {
        return false
      }
    }
    function getNameList() {
      // ['select',  '画像','商品名', 'asin', 'category', 'shopName', 'price', '送料', '库存', 'point', '销售额', '评价', '出品', 'fba出品', '更新日期', '追加日期' ,'状态' ,'操作']
      const arr = [
        // select  画像,商品名 asin category shopName price 送料 库存 point 销售额 评价 出品 fba出品 更新日期 追加日期 状态 操作
        { width: 80, type: 'selection' },
        {
          label: $t('$itemImg'),
          fixed: true,
          width: 120,
          render(h, scope, $index) {
            return h(
              <div style="display:flex; flex-flow:row; align-items:center; justify-content:flex-start">
                <span style="color: black; margin-right: 10px;white-space:nowrap">
                  {scope.rk + '.'}
                </span>
                <img src={scope.item_image} style="width:60px;height:60px" />
              </div>
            )
          }
        },
        {
          label: $t('$itemName'),
          fixed: true,
          width: 'auto',
          minWidth: 400,
          render(h, scope) {
            return h(
              <div style="text-align:left">
                <span style="color: black">
                  {!state.isAll ? scope.rk + '.' : ''}
                </span>
                <a
                  class="shop-hover-underline"
                  target="_blank"
                  href={scope.item_url}
                  title={
                    scope?.item_title?.length > 100 ? scope.item_title : ''
                  }
                >
                  {scope?.item_title?.length > 100
                    ? scope?.item_title?.substring(0, 100) + '...'
                    : scope.item_title}
                </a>
              </div>
            )
          }
        },
        { label: $t('$asin'), prop: 'asin', width: 100, fitColumn: true },
        {
          label: $t('$category'),
          width: 250,
          render(h, scope) {
            return h(
              <div class="category">
                {scope?.category?.length > 0
                  ? scope?.category?.map((item, index) => (
                      <span>
                        {' '}
                        {index > 0 ? (
                          <span style="color:#FF8000">»</span>
                        ) : (
                          ''
                        )}{' '}
                        {item}
                      </span>
                    ))
                  : ''}
              </div>
            )
          }
        },
        {
          label: $t('$shopName'),
          width: 120,
          render(h, scope) {
            return h(
              <div>
                <a
                  href={scope.shop_url}
                  target="_blank"
                  class="shop-hover-underline"
                >
                  {scope.shop_title}
                </a>
              </div>
            )
          }
        },
        {
          label: state.market === 'amazon' ? $t('$price3') : $t('$price2'),
          prop: state.market === 'amazon' ? 'avg_price' : 'price',
          width: 100,
          sortable: 'custom',
          fitColumn: true
        },
        {
          label: $t('$freePostage'),
          prop: 'free_postage',
          width: 40,
          render(h, scope) {
            return h(
              <div>
                {' '}
                <span
                  class={
                    scope.free_postage > 0 ? 'postage-red' : 'postage-blue'
                  }
                >
                  {scope.free_postage > 0
                    ? $t('$isFreePostage')
                    : $t('$notFreePostage')}
                </span>
              </div>
            )
          }
        },
        {
          label: $t('$inventory'),
          prop: 'has_inventory',
          width: 40,
          render(h, scope) {
            return h(
              <div>
                {' '}
                <span
                  class={
                    scope.has_inventory > 0 ? 'postage-green' : 'postage-red'
                  }
                >
                  {scope.has_inventory > 0
                    ? $t('$isInventory')
                    : $t('$notInventory')}
                </span>
              </div>
            )
          }
        },
        {
          label: $t('$point'),
          prop: 'point',
          width: 100,
          sortable: 'custom',
          render(h, scope) {
            return h(
              <div>
                {' '}
                <span>
                  {scope.point !== '' ? scope.point + $t('$pointUnit') : ''}
                </span>
              </div>
            )
          }
        },
        {
          headerRender(h, scope) {
            return (
              <div>
                <span>{$t('$lastSaleAll')}</span>
                <Tooltip
                  msg={
                    (state.market === 'amazon'
                      ? $t('$amazon')
                      : state.market === 'yahoo'
                      ? $t('$yahoo')
                      : $t('$rakuten')) + $t('$salesTootip')
                  }
                ></Tooltip>
              </div>
            )
          },
          children: state.isAll
            ? [
                {
                  label: $t('$sales7'),
                  prop: 'last_7_sales',
                  width: 100,
                  sortable: 'custom',
                  fitColumn: true
                },
                {
                  label: $t('$numUnit'),
                  prop: 'last_7_num',
                  width: 60,
                  sortable: 'custom',
                  fitColumn: true
                },
                {
                  label: $t('$sales14'),
                  prop: 'last_14_sales',
                  children: [],
                  fixed: false,
                  width: 100,
                  sortable: 'custom',
                  fitColumn: true
                },
                {
                  label: $t('$numUnit'),
                  prop: 'last_14_num',
                  children: [],
                  fixed: false,
                  width: 60,
                  sortable: 'custom',
                  fitColumn: true
                },
                {
                  label: $t('$sales30'),
                  prop: 'last_30_sales',
                  width: 100,
                  sortable: 'custom',
                  fitColumn: true
                },
                {
                  label: $t('$numUnit'),
                  prop: 'last_30_num',
                  width: 60,
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            : [
                {
                  label: $t('$sales7'),
                  prop: 'last_7_sales',
                  width: 100,
                  sortable: 'custom',
                  fitColumn: true
                },
                {
                  label: $t('$numUnit'),
                  prop: 'last_7_num',
                  width: 60,
                  sortable: 'custom',
                  fitColumn: true
                },
                {
                  label: $t('$sales30'),
                  prop: 'last_30_sales',
                  width: 100,
                  sortable: 'custom',
                  fitColumn: true
                },
                {
                  label: $t('$numUnit'),
                  prop: 'last_30_num',
                  width: 60,
                  sortable: 'custom',
                  fitColumn: true
                }
              ],
          width: 320
        },
        {
          label: $t('$review'),
          children: [
            {
              label: $t('$reviewNum'),
              prop: 'review_num',
              width: 80,
              sortable: 'custom',
              fitColumn: true
            },
            {
              label: $t('$reviewRate'),
              prop: 'review_rate',
              width: 80,
              sortable: 'custom',
              fitColumn: true
            }
          ],
          width: 160
        },
        {
          prop: 'shop_count',
          width: 55,
          fitColumn: true,
          headerRender(h, scope) {
            return (
              <div>
                {$t('$visitors1')}{' '}
                <p style="margin-bottom: 0px">{$t('$visitors2')}</p>
              </div>
            )
          }
        },
        {
          prop: 'shop_fba_count',
          fitColumn: true,
          width: 70,
          headerRender(h, scope) {
            return (
              <div>
                {$t('$fba')} <p style="margin-bottom: 0px">{$t('$visitors')}</p>
              </div>
            )
          }
        },
        { label: $t('$updateTime'), prop: 'updated_at', width: 120 },
        {
          label: $t('$addTime'),
          prop: 'notice_date',
          width: 100,
          sortable: 'custom'
        },
        {
          label: $t('$status'),
          width: 250,
          render(h, scope) {
            return h(
              <div style="display: flex; flex-flow: column; align-items: flex-start; justify-content: flex-start;width:100%;text-align:left;padding:10px">
                <span>
                  {scope.status?.folder ? scope.status?.folder.join(',') : '--'}
                </span>
                <span>
                  <span>{$t('$notice')}</span>
                  <span style="margin: '5px'">:</span>
                  <span>{scope.status?.notificationTitle}</span>
                </span>
                <span class={state.market === 'amazon' ? 'displayNone' : ''}>
                  <span>{$t('$addPrice')}</span>
                  <span style="margin: '5px'">:</span>
                  <span>{scope.status?.price_track}</span>
                </span>
                <span class={state.market === 'amazon' ? 'displayNone' : ''}>
                  <span>{$t('$addChangeName')}</span>
                  <span style="margin: '5px'">:</span>
                  <span>{scope.status?.title_track}</span>
                </span>
              </div>
            )
          }
        },
        {
          label: $t('$operate'),
          width: 100,
          render(h, scope) {
            return h(
              <div>
                <span
                  style="display:inline-block; width:72px; height:29px; border:1px solid #ccc; cursor:pointer; border-radius:5px; fontSize:12px; line-height:29px;"
                  onClick={() => {
                    window.open(
                      state.market === 'amazon'
                        ? `https://ec-test.nint.jp/v/item/detail?Cpage=${
                            state.market
                          }&catalogId=&unique_item_code=${encodeURIComponent(
                            scope.unique_item_code
                          )}&type=price`
                        : `https://ec-test.nint.jp/v/item/detail?Cpage=${
                            state.market
                          }&catalogId=&unique_item_code=${encodeURIComponent(
                            scope.unique_item_code
                          )}&type=price`,
                      '_blank'
                    )
                  }}
                >
                  {$t('$itemDetail')}
                </span>
              </div>
            )
          }
        }
      ]
      const arr1 = cloneDeep(arr)
      if (state.market === 'amazon' && state.isAll) {
        arr1.splice(5, 1)
        arr1.splice(6, 3)
      } else if (state.market === 'rakuten' && state.isAll) {
        arr1.splice(3, 1)
        arr1.splice(11, 3)
      } else if (state.market === 'yahoo' && state.isAll) {
        arr1.splice(3, 1)
        arr1.splice(6, 2)
        arr1.splice(9, 3)
      } else if (state.market === 'amazon' && !state.isAll) {
        arr1.splice(1, 1)
        arr1.splice(3, 2)
        arr1.splice(4, 3)
        arr1.splice(6, 3)
      } else if (state.market === 'rakuten' && !state.isAll) {
        arr1.splice(1, 1)
        arr1.splice(2, 2)
        arr1.splice(9, 3)
      } else if (state.market === 'yahoo' && !state.isAll) {
        arr1.splice(1, 1)
        arr1.splice(2, 2)
        arr1.splice(4, 2)
        arr1.splice(7, 3)
      }
      state.tableName = cloneDeep(arr1)
    }
    getNameList()
    // 追加编辑单选切换
    watch(
      () => state.notice,
      (newVal, oldVal) => {
        if (state.notice === 'price_rate') {
          state.price = ''
          state.priceError = false
        } else {
          state.percent = ''
          state.percentError00 = false
        }
      },
      {
        immediate: true,
        deep: true
      }
    )
    // 获取下拉列表
    function getCatalog(flag) {
      state.reload = true
      catalogDropDown({ market: state.market }).then((res) => {
        if (res.data.code === 20000) {
          cateList.value = res.data.data.catalog
          if (!flag) {
            if (cateList.value?.length > 0) {
              state.catelog = cateList.value[0]
            }
            if (state.catelog?.child?.length > 0) {
              state.catelog2 = state.catelog.child[0].key
            }
            params.value.catalog_id =
              state.catelog?.child?.length > 0
                ? state.catelog2
                : state.catelog.key
          } else {
            cateList.value.forEach((item) => {
              if (item.key === state.catelog.key) {
                state.catelog = item
                if (state.catelog?.child?.length > 0) {
                  state.catelog.child?.forEach((item) => {
                    if (item.key === state.catelog2.key) {
                      state.catelog2 = item.key
                    }
                  })
                }
              }
            })
          }
        } else {
          ElMessage.error(res.data.message)
        }
      })
    }
    getCatalog()
    function getItemData(type, info) {
      if (type === 'order') {
        params.value.sort_type = info.prop
        params.value.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
      } else if (type === 'catelog') {
        params.value.catalog_id =
          state.catelog?.child?.length > 0 ? state.catelog2 : state.catelog.key
      }
      state.selectData = []
      state.showCancle = true
      queryData(1, true)
    }

    function formatter(data) {
      data.forEach((item, index) => {
        item.rk = (curPage.value - 1) * pageSize.value + index + 1
        item.item_image = getSmallImg(state.market, item.item_image)
        item.price = numFormat(item.price)
        item.avg_price = numFormat(item?.avg_price)
        item.last_30_sales = item.last_30_sales
          ? numFormat((item.last_30_sales * 1) / 1000)
          : item.last_30_sales
        item.last_30_num = numFormat(item.last_30_num)
        item.last_14_sales = item.last_14_sales
          ? numFormat((item.last_14_sales * 1) / 1000)
          : item.last_14_sales
        item.last_14_num = numFormat(item.last_14_num)
        item.last_7_sales = item.last_7_sales
          ? numFormat((item.last_7_sales * 1) / 1000)
          : item.last_7_sales
        item.last_7_num = numFormat(item.last_7_num)
        item.review_num = numFormat(item.review_num)
        item.review_rate = item.review_rate
          ? numFormat(item.review_rate, 2)
          : item.review_rate
        item.shop_count = numFormat(item.shop_count)
        item.shop_fba_count = numFormat(item.shop_fba_count)
        item.add_date = item.add_date
          ? dayjs(item.add_date).format('YYYY-MM-DD')
          : ''
        item.updated_at = item.updated_at
          ? dayjs(item.updated_at).format('YYYY-MM-DD')
          : ''
        item.status.notificationTitle = item.status?.notification
          ? item.status?.notification?.trigger_type === 'price_num'
            ? item.status?.notification?.lower + $t('$minPrice')
            : $t('$beforeDayPrice') +
              item.status?.notification?.lower +
              $t('$minPercent')
          : $t('$close')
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
      params: params.value,
      resultFunc: formatter
    })
    watch(
      () => pageSize.value,
      (newVal, oldVal) => {
        state.selectData = []
        state.showCancle = true
      },
      {
        deep: true
      }
    )
    watch(
      () => curPage.value,
      (newVal, oldVal) => {
        state.selectData = []
        state.showCancle = true
      },
      {
        deep: true
      }
    )
    // table勾选回调
    function checkSelect(data) {
      state.selectData = data
      state.showCancle = true
      state.selectData.forEach((item) => {
        if (item.status.notification) {
          state.showCancle = false
        }
      })
    }
    function cancelItem() {
      const params = {
        market: state.market,
        unique_item_codes: state.selectData.map((item) => {
          return item.unique_item_code
        })
      }
      cancelItemNotification(params).then((res) => {
        if (res.data.code === 20000) {
          state.relieve = false
          getItemData()
          getCatalog(true)
          ElMessage.success($t('$cancleSuccess'))
        } else {
          ElMessage.error(res.data.message)
        }
      })
    }
    function openSetDialog() {
      state.dialogShow = true
      state.notice = state.selectData[0].status.notification
        ? state.selectData[0].status.notification.trigger_type
        : 'price_num'
      if (
        state.selectData.length === 1 &&
        state.selectData[0].status?.notification?.trigger_type === 'price_num'
      ) {
        state.price = state.selectData[0].status.notification.lower
      } else if (
        state.selectData.length === 1 &&
        state.selectData[0].status?.notification?.trigger_type === 'price_rate'
      ) {
        state.percent = state.selectData[0].status.notification.lower
      } else {
        state.notice = 'price_num'
        state.price = ''
        state.percent = ''
      }
    }
    function setNotice() {
      const params = {
        market: state.market,
        unique_item_codes: state.selectData.map((item) => {
          return item.unique_item_code
        }),
        trigger_type: state.notice,
        trigger_value:
          state.notice === 'price_num' ? state.price * 1 : state.percent * 1
      }
      state.priceError = false
      state.percentError = false
      if (state.notice === 'price_num' && state.price === '') {
        state.priceError = true
        return false
      } else if (state.notice === 'price_rate' && state.percent === '') {
        state.percentError = true
        return false
      }
      setItemNotification(params).then((res) => {
        if (res.data.code === 20000) {
          state.dialogShow = false
          getItemData()
          getCatalog(true)
          ElMessage.success($t('$setSuccess'))
        } else {
          ElMessage.error(res.data.message)
        }
      })
    }
    function goToItemAnalyse() {
      let url = ''
      if (state.market === 'rakuten') {
        url = `${process.env.BASEURL}/item`
      } else if (state.market === 'yahoo') {
        url = `${process.env.BASEURL}/yahoo/item`
      } else {
        url = `${process.env.BASEURL}/amazon/item`
      }
      location.href = url
    }
    return {
      ...toRefs(state),
      params,
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      defaultSort,
      cateList,
      selectFunc,
      getItemData,
      checkSelect,
      cancelItem,
      setNotice,
      openSetDialog,
      getNameList,
      goToItemAnalyse
    }
  }
})
</script>
<style lang="scss" scoped>
.mainBox {
  background: white;
  border: 1px solid #ccc;
  padding: 0 20px 20px;
}

.cateSelect {
  margin-top: 10px;

  :deep(.big) {
    width: 260px;

    .el-input__wrapper {
      height: 42px;
    }
  }
}

.notice {
  margin-top: 20px;
}

.delete {
  color: black;
  font-size: 18px;
  width: 18px;
}

.blueBtn {
  background: #337ab7;
  color: white;
  font-size: 14px;
  font-weight: 700;
}

.q-ml-md {
  :deep(.block) {
    margin-left: 5px;
  }
}

.search {
  margin-left: 5px;
  width: 150px;
}

.table-content {
  margin-top: 10px;
}

.pagination-content {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: flex-end;
  margin-top: 5px;
}

:deep(#notice .el-dialog__header) {
  background: #fff;
  border-bottom: 1px solid #ccc;
  font-weight: bold;
  margin-right: 0;
  padding: 14px 16px;
}

:deep(.el-dialog__headerbtn) {
  top: 2px;
}

.notice-obj {
  align-items: flex-start;
  display: flex;
  flex-flow: column;
  justify-content: flex-start;

  :deep(.el-radio) {
    margin-bottom: 10px;
  }

  :deep(.el-radio__label) {
    align-items: center;
    display: flex;
    flex-flow: row nowrap;
    justify-content: flex-start;
  }
}

.small {
  height: 30px;
  width: 90px;
}

.error {
  :deep(.el-input__wrapper) {
    border: 1px solid red;
  }
}

.title {
  color: #777;
  font-size: 18px;
}

.noticeItemTitle {
  font-weight: 500;
}

.noData {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  height: 200px;
  justify-content: center;
}

.displayNone {
  display: none;
}
</style>
