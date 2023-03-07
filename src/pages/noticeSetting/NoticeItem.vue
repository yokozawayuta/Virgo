<template>
  <div class="b-flex b-row-nowarp b-align-center b-space-between" style="height:23px">
    <div class="title">
      <q-icon name="fas fa-sliders-h"></q-icon>
      <span class="noticeItemTitle">&nbsp;&nbsp;{{$t('$itemAll')}}</span>
    </div>
    <span>
      {{$t('$isAllColumn')}}
      <el-switch v-model="isAll" @change="getNameList"/>
    </span>
  </div>
  <div class="cateSelect">
    <el-select v-model="catelog" :key="reload"  placeholder="Select" class="big" @change="getItemData('catelog')">
      <el-option
        v-for="(item, index) in cateList"
        :key="index"
        :label="item.value"
        :value="item"
      />
    </el-select>
    <el-select v-if="catelog?.child?.length > 0" :key="reload" v-model="catelog2" placeholder="Select" size="large" @change="getItemData('catelog')">
      <el-option
        v-for="(item, index) in catelog.child"
        :key="index"
        :label="item.value"
        :value="item.key"
      />
    </el-select>
  </div>
  <div>
    <p class="notice">{{$t('$itemNotice')}}</p>
    <div class="b-flex b-row-nowarp b-align-center b-space-between">
      <span>
        <normal-btn :label="$t('$addUpdate')" iconLeft="fas fa-edit" :disabled="selectData.length > 0 ? false : true" class="blueBtn" @click="selectData.length > 0 ? openSetDialog() : ''"></normal-btn>
        <normal-btn :label="$t('$delete')" iconLeft="fas fa-minus-circle" :disabled="showCancle" class="blueBtn q-ml-md" @click="!showCancle ? relieve = true : '' "></normal-btn>
      </span>
      <span class="b-flex b-row-nowarp b-align-center b-justify-start">
        <el-input :placeholder="$t('$itemNameOrUrl')" v-model="params.title" clearable></el-input>
        <normal-btn :label="$t('$filter')"  class="blueBtn search" @click="getItemData('title')"></normal-btn>
      </span>
    </div>
  </div>
  <div class="table-content"  v-loading="loading">
    <NTable border :tableName="tableName" :defaultSort="defaultSort" :tableData="tableData" :multipleSelect="false" :checkAll="true" @changeSort="getItemData('order', $event)" @checkSelect="checkSelect" :selectFunc="selectFunc" >
      <template v-slot:empty>
        <div class="noData">{{$t('$noNoticeData')}}<el-button @click="goToItemAnalyse">{{ $t('$itemMove') }}</el-button></div>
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
  <n-dialog v-model="dialogShow" width="35%" :show-close="true" align-center id="notice" :close-on-click-modal="false">
    <template #header>
      <div >{{ $t('$itemAddTitle') + resData.notification_num  + '/' + resData.notification_limit +'）' }}</div>
    </template>
    <div>
      <p>{{$t('$noticeDialog')}}</p>
      <el-radio-group v-model="notice" class="notice-obj">
        <el-radio label="price_num">
          <el-input v-model="price" :class="priceError ? 'small error':'small'" id="price" @input="price=price.replace(/\D/g, '')"></el-input>{{$t('$minPrice')}}
        </el-radio>
        <el-radio label="price_rate">
          {{$t('$beforeDayPrice')}}  <el-input v-model="percent" :class="percentError ? 'small error':'small'" id="percent" @input="percent=percent.replace(/^(0+)|[^\d]+/g, '')"></el-input> {{$t('$minPercent')}}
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
  <n-dialog v-model="relieve" width="35%" :show-close="true" align-center id="notice" :close-on-click-modal="false">
    <template #header>
      <div >{{ $t('$deleteNotice') }}</div>
    </template>
    <div>
      <p>{{$t('$deleteItemNotice')}}</p>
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
import { ElMessage } from 'element-plus'

import { defineComponent, reactive, toRefs, watch, ref } from 'vue'
import NTable from 'src/components/NTable.vue'
import NDialog from 'src/components/NDialog.vue'
import NormalBtn from 'src/components/NormalBtn.vue'
import { catalogDropDown, getItemList, cancelItemNotification, setItemNotification } from 'src/api/noticeItem'
import { $t } from 'boot/i18n.js'
import { useRouter } from 'vue-router'
import { numFormat } from 'src/util/numFormat'
import dayjs from 'dayjs'
import { useMixPagination } from 'src/util/mixPagination.js'
import { cloneDeep } from 'lodash-es'
import Tooltip from 'src/components/Tooltip.vue'
import { getSmallImg } from 'src/util/getSmallImg.js'
export default defineComponent({
  components: { NormalBtn, NTable, NDialog },
  setup() {
    const route = useRouter()

    const cateList = ref([])
    const state = reactive({
      isAll: false,
      defaultSort: {
        prop: 'last_30_sales_index',
        order: 'descending'
      },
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
      catalog: '',
      sort_type: '',
      order_type: '',
      title: ''
    })
    function selectFunc(row, row1) {
      if (row?.unique_item_code && row1?.unique_item_code && row?.unique_item_code === row1?.unique_item_code) {
        return true
      } else {
        return false
      }
    }
    function getNameList() {
      if (state.isAll) { // 详细版
        const arr = [ // 画像,商品名 asin category shop price 送料 库存 point 销售额 评价 出品 fba出品 更新日期 追加日期 状态 操作
          {
            width: 80,
            type: 'selection',
            fitColumn: 'leave-alone'
          },
          {
            label: $t('$itemImg'),
            prop: 'item_img',
            children: [],
            fixed: true,
            fitColumn: 'leave-alone',
            width: 100,
            render(h, scope, $index) {
              return h(
                  <div style="display:flex; flex-flow:row; align-items:center; justify-content:flex-start">
                    <span style='color: black'>{scope.rk + '.'}</span>
                    <img src={scope.item_img} style="width:60px;height:60px"/>
                  </div>
              )
            }
          },
          {
            label: $t('$itemName'),
            prop: 'title',
            children: [],
            fitColumn: 'leave-alone',
            fixed: true,
            width: 400,
            render(h, scope, $index) {
              return h(
                  <div style="text-align:left">
                    <a target='_blank' href={scope.item_url}> {scope.title}</a>
                  </div>
              )
            }
          },
          { label: $t('$asin'), prop: 'item_code', children: [], fixed: false, width: 100 },
          {
            label: $t('$category'),
            prop: 'category',
            fitColumn: 'leave-alone',
            children: [],
            fixed: false,
            width: 280,
            render(h, scope) {
              return h(
                <div class="category">{scope?.category?.length > 0 ? scope?.category?.map((item, index) => <span> {index > 0 ? <span style="color:#FF8000">»</span> : ''} {item}</span>) : '' }</div>
              )
            }
          },
          {
            label: $t('$shopName'),
            prop: 'shop_title',
            children: [],
            fixed: false,
            width: 120,
            render(h, scope) {
              return h(
                  <div>
                    <a href={scope.shop_url} target='_blank'>{scope.shop_title}</a>
                  </div>

              )
            }
          },
          { label: state.market === 'amazon' ? $t('$price3') : $t('$price2'), prop: 'price', children: [], fixed: false, width: 120, sortable: 'custom' },
          { label: $t('$freePostage'), prop: 'free_postage', children: [], fixed: false, width: 80, fitColumn: 'leave-alone' },
          { label: $t('$inventory'), prop: 'inventory', children: [], fixed: false, width: 80, fitColumn: 'leave-alone' },
          { label: $t('$point'), prop: 'point', children: [], fixed: false, width: 80, sortable: 'custom', fitColumn: 'leave-alone' },
          {
            label: $t('$lastSaleAll'),
            headerRender(h, scope) {
              return h(
                  <div>
                    <span>{$t('$lastSaleAll')}</span>
                    <Tooltip msg={$t('$salesTootip')}></Tooltip>
                  </div>

              )
            },

            prop: 'lastsale',
            children: [
              { label: $t('$sales7'), prop: 'last_7_sales_index', children: [], fixed: false, width: 120, sortable: 'custom' },
              { label: $t('$numUnit'), prop: 'last_7_num', children: [], fixed: false, width: 90, sortable: 'custom' },
              { label: $t('$sales14'), prop: 'last_14_sales_index', children: [], fixed: false, width: 120, sortable: 'custom' },
              { label: $t('$numUnit'), prop: 'last_14_num', children: [], fixed: false, width: 90, sortable: 'custom' },
              { label: $t('$sales30'), prop: 'last_30_sales_index', children: [], fixed: false, width: 120, sortable: 'custom' },
              { label: $t('$numUnit'), prop: 'last_30_num', children: [], fixed: false, width: 90, sortable: 'custom' }
            ],
            fixed: false,
            width: 630
          },
          {
            label: $t('$review'),
            prop: 'review',
            children: [
              {
                label: $t('$reviewNum'),
                prop: 'review_num',
                fixed: false,
                width: 80,
                sortable: 'custom',
                children: [
                  { label: $t('$sales7'), prop: 'last_7_sales_index', children: [], fixed: false, width: 120, sortable: 'custom' },
                  { label: $t('$numUnit'), prop: 'last_7_num', children: [], fixed: false, width: 90, sortable: 'custom' },
                  { label: $t('$sales14'), prop: 'last_14_sales_index', children: [], fixed: false, width: 120, sortable: 'custom' },
                  { label: $t('$numUnit'), prop: 'last_14_num', children: [], fixed: false, width: 90, sortable: 'custom' },
                  { label: $t('$sales30'), prop: 'last_30_sales_index', children: [], fixed: false, width: 120, sortable: 'custom' },
                  { label: $t('$numUnit'), prop: 'last_30_num', children: [], fixed: false, width: 90, sortable: 'custom' }
                ]
              },
              { label: $t('$reviewRate'), prop: 'review_rate', children: [], fixed: false, width: 80, sortable: 'custom' }
            ],
            fixed: false,
            width: 160
          },
          {
            label: $t('$visitors'),
            prop: 'shop_count',
            children: [],
            fixed: false,
            width: 55,
            headerRender(h, scope) {
              return <div>{$t('$visitors1')} <p style="margin-bottom: 0px">{$t('$visitors2')}</p></div>
            }
          },
          {
            label: $t('$fbaVisitors'),
            prop: 'shop_fba_count',
            children: [],
            fixed: false,
            width: 70,
            headerRender(h, scope) {
              return <div>{$t('$fba')} <p style="margin-bottom: 0px">{$t('$visitors')}</p></div>
            }
          },
          { label: $t('$updateTime'), prop: 'update_date', children: [], fixed: false, width: 120 },
          { label: $t('$addTime'), prop: 'add_date', children: [], fixed: false, width: 120, sortable: 'custom' },
          {
            label: $t('$status'),
            prop: 'status',
            fitColumn: 'leave-alone',
            children: [],
            fixed: false,
            width: 250,
            render(h, scope) {
              return h(
                  <div style="display: flex; flex-flow: column; align-items: flex-start; justify-content: flex-start;width:100%;text-align:left;padding:10px">
                    <span>{scope.status?.folder ? scope.status?.folder.join(',') : '--'}</span>
                    <span><span>{$t('$notice')}</span><span style="margin: '5px'">:</span><span>{scope.status?.notificationTitle}</span></span>
                    <span class={state.market === 'amazon' ? 'displayNone' : ''}><span>{$t('$addPrice')}</span><span style="margin: '5px'">:</span><span>{scope.status?.price_track }</span></span>
                    <span class={state.market === 'amazon' ? 'displayNone' : ''}><span>{$t('$addChangeName')}</span><span style="margin: '5px'">:</span><span>{scope.status?.title_track}</span></span>
                  </div>
              )
            }
          },
          {
            label: $t('$operate'),
            prop: 'operate',
            children: [],
            fixed: false,
            width: 120,
            render(h, scope) {
              return h(
                  <div>
                    <span
                      style="display:inline-block; width:72px; height:29px; border:1px solid #ccc; cursor:pointer; border-radius:5px; fontSize:12px; line-height:29px;"
                      onClick={() => { window.open(scope.track_url, '_blank') }}>
                      {$t('$itemDetail')}
                    </span>
                  </div>

              )
            }
          }
        ]
        const arr1 = cloneDeep(arr)
        if (state.market === 'amazon') {
          arr1.splice(5, 1)
          arr1.splice(6, 3)
        } else if (state.market === 'rakuten') {
          arr1.splice(3, 1)
          arr1.splice(11, 3)
        } else {
          arr1.splice(3, 1)
          arr1.splice(6, 2)
          arr1.splice(9, 3)
        }
        state.tableName = cloneDeep(arr1)
      } else { // 简版
        const arr1 = [ // 商品名, asin, shop. price, free_postage, inventory, point, 插入销售量，评价, 追加时间 status 操作
          {
            width: 80,
            type: 'selection',
            fitColumn: 'leave-alone'
          },
          {
            label: $t('$itemName'),
            fitColumn: 'leave-alone',
            width: 400,
            fixed: true,
            render(h, scope, $index) {
              return h(
                <div style="text-align:left">
                  <span style='color: black'>{scope.rk + '.'}</span>
                  <a target='_blank' href={scope.item_url}> {scope.title}</a>
                </div>
              )
            }
          },
          { label: $t('$asin'), prop: 'item_code', children: [], fixed: false, width: 100, fitColumn: 'leave-alone' },
          {
            label: $t('$shopName'),
            fitColumn: 'leave-alone',
            children: [],
            fixed: false,
            width: 120,
            render(h, scope) {
              return h(
                <div>
                  <a href={scope.shop_url} target='_blank'>{scope.shop_title}</a>
                </div>
              )
            }
          },
          {
            label: state.market === 'amazon' ? $t('$price3') : $t('$price2'),
            prop: 'price',
            width: 80,
            children: [],
            fixed: false,
            sortable: 'custom'
          },
          { label: $t('$freePostage'), prop: 'free_postage', children: [], fixed: false, width: 50, fitColumn: 'leave-alone' },
          { label: $t('$inventory'), prop: 'inventory', children: [], fixed: false, width: 50, fitColumn: 'leave-alone' },
          { label: $t('$point'), prop: 'point', children: [], fixed: false, width: 100, sortable: 'custom', fitColumn: 'leave-alone' },
          {
            label: $t('$lastSaleAll'),
            headerRender(h, scope) {
              return (
                  <div>
                    <span>{$t('$lastSaleAll')}</span>
                    <Tooltip msg={$t('$salesTootip')}></Tooltip>
                  </div>
              )
            },
            // prop: 'lastsale',
            children: [
              { label: $t('$sales7'), prop: 'last_7_sales_index', children: [], fixed: false, width: 120, sortable: 'custom' },
              { label: $t('$numUnit'), prop: 'last_7_num', children: [], fixed: false, width: 90, sortable: 'custom' },
              { label: $t('$sales30'), prop: 'last_30_sales_index', children: [], fixed: false, width: 120, sortable: 'custom' },
              { label: $t('$numUnit'), prop: 'last_30_num', children: [], fixed: false, width: 90, sortable: 'custom' }
            ],
            fixed: false,
            width: 420
          },
          {
            label: $t('$review'),
            prop: 'review',
            children: [
              { label: $t('$reviewNum'), prop: 'review_num', children: [], fixed: false, width: 80, sortable: 'custom' },
              { label: $t('$reviewRate'), prop: 'review_rate', children: [], fixed: false, width: 80, sortable: 'custom' }
            ],
            fixed: false,
            width: 160
          },
          { label: $t('$addTime'), prop: 'add_date', children: [], fixed: false, width: 120, sortable: 'custom' },
          {
            label: $t('$status'),
            prop: 'status',
            fitColumn: 'leave-alone',
            children: [],
            fixed: false,
            width: 250,
            render(h, scope) {
              return h(
                  <div style="display: flex; flex-flow: column; align-items: flex-start; justify-content: flex-start;width:100%;text-align:left;padding:10px">
                    <span>{scope.status?.folder ? scope.status?.folder.join(',') : '--'}</span>
                    <span><span>{$t('$notice')}</span><span style="margin: '5px'">:</span><span>{ scope.status?.notificationTitle }</span></span>
                    <span class={state.market === 'amazon' ? 'displayNone' : ''}><span>{$t('$addPrice')}</span><span style="margin: '5px'">:</span><span>{scope.status?.price_track }</span></span>
                    <span class={state.market === 'amazon' ? 'displayNone' : ''}><span>{$t('$addChangeName')}</span><span style="margin: '5px'">:</span><span>{scope.status?.title_track}</span></span>
                  </div>

              )
            }
          },
          {
            label: $t('$operate'),
            prop: 'operate',
            children: [],
            fixed: false,
            width: 120,
            render(h, scope) {
              return h(
                  <div>
                    <span
                      style="display:inline-block; width:72px; height:29px; border:1px solid #ccc; cursor:pointer; border-radius:5px; fontSize:12px; line-height:29px;"

                      onClick={() => { window.open(scope.track_url, '_blank') }}>
                      {$t('$itemDetail')}
                    </span>
                  </div>

              )
            }
          }
        ]
        const arr = cloneDeep(arr1)
        if (state.market === 'amazon') {
          arr.splice(3, 1)
          arr.splice(4, 3)
        } else if (state.market === 'rakuten') {
          arr.splice(2, 1)
        } else if (state.market === 'yahoo') {
          arr.splice(2, 1)
          arr.splice(4, 2)
        }
        state.tableName = cloneDeep(arr)
      }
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
      catalogDropDown({ market: state.market }).then(res => {
        if (res.data.code === 20000) {
          cateList.value = res.data.data.catalog
          if (!flag) {
            if (cateList.value.length > 0) {
              state.catelog = cateList.value[0]
            }
            if (state.catelog?.child?.length > 0) {
              state.catelog2 = state.catelog.child[0].key
            }
            params.value.catalog = state.catelog?.child?.length > 0 ? state.catelog2 : state.catelog.key
          } else {
            cateList.value.forEach(item => {
              if (item.key === state.catelog.key) {
                state.catelog = item
                if (state.catelog?.child?.length > 0) {
                  state.catelog.child?.forEach(item => {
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
      getCatalog(true)
      if (type === 'order') {
        params.value.sort_type = info.prop
        params.value.order_type = info.order === 'descending' ? 'desc' : 'asc'
        state.defaultSort.prop = info.prop
        state.defaultSort.order = info.order
      } else if (type === 'catelog') {
        params.value.catalog = state.catelog?.child?.length > 0 ? state.catelog2 : state.catelog.key
      }
      queryData(1, true)
      params.value.sort_type = ''
      params.value.order_type = ''
    }
    const { loading, curPage, pageSize, result: tableData, totalNum, resData, queryData } = useMixPagination({
      step: 10,
      apiFunc: getItemList,
      params: params.value,
      resultFunc: formatter
    })
    function formatter(data) {
      data.forEach((item, index) => {
        item.rk = (curPage.value - 1) * pageSize.value + index + 1
        item.Id = item.unique_item_code
        item.item_img = getSmallImg(state.market, item.item_img)
        item.price = numFormat(item.price)
        item.title = item.title.length > 100 ? item.title.substring(0, 100) + '...' : item.title
        item.last_30_sales_index = numFormat(item.last_30_sales_index * 1 / 1000)
        item.last_30_num = numFormat(item.last_30_num)
        item.last_14_sales_index = numFormat(item.last_14_sales_index * 1 / 1000)
        item.last_14_num = numFormat(item.last_14_num)
        item.last_7_sales_index = numFormat(item.last_7_sales_index * 1 / 1000)
        item.last_7_num = numFormat(item.last_7_num)
        item.review_num = numFormat(item.review_num)
        item.review_rate = numFormat(item.review_rate, 2)
        item.shop_count = numFormat(item.shop_count)
        item.shop_fba_count = numFormat(item.shop_fba_count)
        item.add_date = item.add_date ? dayjs(item.add_date).format('YYYY-MM-DD') : ''
        item.update_date = item.update_date ? dayjs(item.update_date).format('YYYY-MM-DD') : '1970-01-01'
        item.status.notificationTitle = item.status.notification_type === 'price_num' ? item.status.notification + $t('$minPrice') : item.status.notification_type === 'price_rate'
          ? $t('$beforeDayPrice') + item.status.notification + $t('$minPercent') : $t('$close')
        item.status.price_track = item.status.price_track ? $t('$open') : $t('$close')
        item.status.title_track = item.status.title_track ? $t('$open') : $t('$close')
      })
      return data
    }
    // table勾选回调
    function checkSelect(data) {
      state.selectData = data
      state.showCancle = true
      state.selectData.forEach(item => {
        if (item.status.notification) {
          state.showCancle = false
        }
      })
    }
    function cancelItem() {
      const params = {
        market: state.market,
        unique_item_codes: state.selectData.map(item => { return item.unique_item_code })
      }
      cancelItemNotification(params).then(res => {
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
      state.notice = state.selectData[0].status.notification_type ? state.selectData[0].status.notification_type : 'price_num'
      if (state.selectData.length === 1 && state.selectData[0].status.notification_type === 'price_num') {
        state.price = state.selectData[0].status.notification
      } else if (state.selectData.length === 1 && state.selectData[0].status.notification_type === 'price_rate') {
        state.percent = state.selectData[0].status.notification
      } else {
        state.notice = 'price_num'
        state.price = ''
        state.percent = ''
      }
    }
    function setNotice() {
      const params = {
        market: state.market,
        unique_item_codes: state.selectData.map(item => { return item.unique_item_code }),
        trigger_type: state.notice,
        trigger_value: state.notice === 'price_num' ? state.price * 1 : state.percent * 1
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
      setItemNotification(params).then(res => {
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
  border: 1px solid #cccccc;
  padding: 0 20px 20px 20px;
  background: white;
}
.cateSelect{
  margin-top: 10px;
  :deep(.big) {
    width: 260px;
  }
}
.notice{
  margin-top: 20px;
}
.delete{
  width: 18px;
  font-size: 18px;
  color: black;
}
.blueBtn {
  background:#337ab7 ;
  color: white;
  font-size: 14px;
  font-weight: 700;
}
.q-ml-md{
  :deep(.block){
    margin-left: 5px;
  }
}
.search{
  width: 150px;
  margin-left: 5px;
}
.table-content{
  margin-top: 10px;
}
.pagination-content{
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: flex-end;
  margin-top: 5px;
}
:deep(#notice .el-dialog__header) {
  background: #ffffff;
  padding: 14px 16px;
  font-weight: bold;
  margin-right: 0px;
  border-bottom: 1px solid #cccccc;
}
:deep(.el-dialog__headerbtn){
  top: 2px;
}
.notice-obj{
  display: flex;
  flex-flow: column;
  align-items: flex-start;
  justify-content: flex-start;
  :deep(.el-radio){
    margin-bottom: 10px;
  }
}
.small{
  width: 90px;
  height: 30px;
}
.error{
  :deep(.el-input__wrapper){
    border: 1px solid red;
  }
}
.title {
  font-size: 18px;
  color:#777
}
.noticeItemTitle {
  font-weight: 500;
}
.noData{
  height: 200px;
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content:center ;
}
.displayNone{
  display: none;
}
</style>
