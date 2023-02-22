<template>
  <div class="b-flex b-row-nowarp b-align-center b-space-between">
    <span>
      <q-icon name="fas fa-sliders-h"></q-icon>
      <span class="noticeSettingTitle">&nbsp;&nbsp;{{$t('$itemAll')}}</span>
    </span>
    <span>
      {{$t('$isAllColumn')}}
      <el-switch v-model="isAll" />
    </span>
  </div>
  <div class="cateSelect">
    <el-select v-model="catelog"  placeholder="Select" class="big" @change="getItemData('catelog')">
      <el-option
        v-for="item in cateList"
        :key="item.key"
        :label="item.value"
        :value="item"
      />
    </el-select>
    <el-select v-if="catelog?.child?.length > 0" v-model="catelog2" placeholder="Select" size="large" @change="getItemData('catelog')">
      <el-option
        v-for="item in catelog.child"
        :key="item.key"
        :label="item.value"
        :value="item.key"
      />
    </el-select>
  </div>
  <div>
    <p class="notice">{{$t('$itemNotice')}}</p>
    <div class="b-flex b-row-nowarp b-align-center b-space-between">
      <span>
        <normal-btn :label="$t('$addUpdate')" iconLeft="fas fa-edit" :disabled="selectData.length > 0 ? false : true" class="blueBtn q-ml-md" @click="selectData.length > 0 ? dialogShow = true : ''"></normal-btn>
        <normal-btn :label="$t('$delete')" iconLeft="fas fa-minus-circle" :disabled="selectData.length > 0 ? false : true" class="blueBtn q-ml-md" @click="selectData.length > 0 ? relieve = true : '' "></normal-btn>
      </span>
      <span class="b-flex b-row-nowarp b-align-center b-justify-start">
        <el-input :placeholder="$t('$itemNameOrUrl')" v-model="params.title"></el-input>
        <normal-btn :label="$t('$filter')"  class="blueBtn search" @click="getItemData('title')"></normal-btn>
      </span>
    </div>
  </div>
  <div class="table-content"  v-loading="loading">
    <n-table border :tableName="tableName" :tableData="tableData" :checkAll="true" @changeSort="getItemData('order', $event)" @checkSelect="checkSelect" :defaultSort="defaultSort"></n-table>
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
      <div >{{ $t('$itemAddTitle') + resData.notification_limit + '/' + resData.notification_num +'）' }}</div>
    </template>
    <div>
      <p>{{$t('$noticeDialog')}}</p>
      <el-radio-group v-model="notice" class="notice-obj">
        <el-radio label="price_num">
          <el-input v-model="price" :class="priceError ? 'small error':'small'" id="price" @input="price=price.replace(/^(0+)|[^\d]+/g, '')"></el-input>{{$t('$minPrice')}}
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
import NTable from 'src/components/n-table.vue'
import NDialog from 'src/components/NDialog.vue'
import NormalBtn from 'src/components/NormalBtn.vue'
import { catalogDropDown, getItemList, cancelItemNotification, setItemNotification } from 'src/api/noticeItem'
import { $t } from 'boot/i18n.js'
import { useRouter } from 'vue-router'
import { numFormat } from 'src/util/numFormat'
import dayjs from 'dayjs'
import { useMixPagination } from 'src/util/mixPagination.js'
import { cloneDeep } from 'lodash-es'
export default defineComponent({
  components: { NormalBtn, NTable, NDialog },
  setup() {
    const route = useRouter()
    const state = reactive({
      isAll: false,
      dialogShow: false,
      relieve: false,
      cateList: [],
      catelog: {},
      catelog2: '',
      tableName: [],
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      notice: 'price_num',
      price: '',
      priceError: false,
      percent: '',
      percentError: false,
      title: '',
      defaultSort: {},
      selectData: []
    })
    const params = ref({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      catalog: '',
      sort_type: '',
      order_type: '',
      title: ''
    })
    // 简版，详细版切换监听
    watch(
      () => state.isAll,
      (newVal, oldVal) => {
        state.tableName = []
        if (state.isAll) { // 详细版
          const arr = [ // 画像,商品名 asin category shop price 送料 库存 point 销售额 评价 出品 fba出品 更新日期 追加日期 状态 操作
            {
              label: $t('$itemImg'),
              prop: 'item_img',
              children: [],
              fixed: true,
              width: 100,
              render(h, scope, $index) {
                return h(
                  'div',
                  {
                    style: { display: 'flex', flexFlow: 'row', alignItems: 'center', justifyContent: 'flex-start' }
                  },
                  null,
                  [
                    h(
                      'span',
                      scope.rk + '.'
                    ),
                    h(
                      'img',
                      {
                        src: scope.item_img,
                        style: { width: '60px', height: '60px' }
                      }
                    )
                  ]
                )
              }
            },
            {
              label: $t('$itemName'),
              prop: 'title',
              children: [],
              fixed: true,
              width: 280,
              render(h, scope, $index) {
                return h(
                  'a',
                  {
                    href: scope.item_url,
                    target: '_blank'
                  },
                  scope.title
                )
              }
            },
            { label: $t('$asin'), prop: 'item_code', children: [], fixed: false, width: 100 },
            {
              label: $t('$category'),
              prop: 'category',
              children: [],
              fixed: false,
              width: 280,
              render(h, scope, $index) {
                return h(
                  'div',
                  null,
                  [
                    h(
                      'span',
                      scope.category
                    )
                  ]
                )
              }
            },
            {
              label: $t('$shopName'),
              prop: 'shop_name',
              children: [],
              fixed: false,
              width: 120,
              render(h, scope) {
                return h(
                  'a',
                  {
                    href: scope.shop_url,
                    target: '_blank'
                  },
                  scope.shop_name
                )
              }
            },
            { label: state.market === 'amazon' ? $t('$price3') : $t('$price2'), prop: 'price', children: [], fixed: false, width: 100, sortable: true },
            { label: $t('$freePostage'), prop: 'free_postage', children: [], fixed: false, width: 80 },
            { label: $t('$inventory'), prop: 'inventory', children: [], fixed: false, width: 80 },
            { label: $t('$point'), prop: 'point', children: [], fixed: false, width: 80, sortable: true },
            {
              label: $t('$lastSaleAll'),
              needTitle: true,
              tooltip: $t('$salesTootip'),
              prop: 'lastsale',
              children: [
                { label: $t('$sales7'), prop: 'last_7_sales_index', children: [], fixed: false, width: 100, sortable: true },
                { label: $t('$numUnit'), prop: 'last_7_num', children: [], fixed: false, width: 50 },
                { label: $t('$sales14'), prop: 'last_14_sales_index', children: [], fixed: false, width: 100, sortable: true },
                { label: $t('$numUnit'), prop: 'last_14_num', children: [], fixed: false, width: 50 },
                { label: $t('$sales30'), prop: 'last_30_sales_index', children: [], fixed: false, width: 100, sortable: true },
                { label: $t('$numUnit'), prop: 'last_30_num', children: [], fixed: false, width: 50 }
              ],
              fixed: false,
              width: 450
            },
            {
              label: $t('$review'),
              prop: 'review',
              children: [
                { label: $t('$reviewNum'), prop: 'review_num', children: [], fixed: false, width: 80, sortable: true },
                { label: $t('$reviewRate'), prop: 'review_rate', children: [], fixed: false, width: 80, sortable: true }
              ],
              fixed: false,
              width: 120
            },
            { label: $t('$visitors'), prop: 'shop_count', children: [], fixed: false, width: 55 },
            { label: $t('$fbaVisitors'), prop: 'shop_fba_count', children: [], fixed: false, width: 70 },
            { label: $t('$updateTime'), prop: 'update_date', children: [], fixed: false, width: 120 },
            { label: $t('$addTime'), prop: 'add_date', children: [], fixed: false, width: 120, sortable: true },
            {
              label: $t('$status'),
              prop: 'status',
              children: [],
              fixed: false,
              width: 160,
              render(h, scope) {
                return h(
                  'div',
                  {
                    style: { display: 'flex', flexFlow: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }
                  },
                  null,
                  [
                    h(
                      'span',
                      scope.status?.folder ? scope.status?.folder.join(',') : '--'
                    ),
                    h(
                      'span',
                      [
                        h(
                          'span',
                          '通知'
                        ),
                        h(
                          'span',
                          {
                            style: { margin: '5px' }
                          },
                          ':'
                        ),
                        h(
                          'span',
                          scope.status?.notification
                        )
                      ]
                    ),
                    h(
                      'span',
                      [
                        h(
                          'span',
                          '価格追跡'
                        ),
                        h(
                          'span',
                          {
                            style: { margin: '5px' }
                          },
                          ':'
                        ),
                        h(
                          'span',
                          scope.status?.price_track ? 'オフ' : 'オン'
                        )
                      ]
                    ),
                    h(
                      'span',
                      [
                        h(
                          'span',
                          '改名追跡'
                        ),
                        h(
                          'span',
                          {
                            style: { margin: '5px' }
                          },
                          ':'
                        ),
                        h(
                          'span',
                          scope.status?.title_track ? 'オフ' : 'オン'
                        )
                      ]
                    )
                  ]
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
                  'span',
                  {
                    style: { display: 'inline-block', width: '72px', height: '29px', border: '1px solid #ccc', cursor: 'pointer', borderRadius: '5px', fontSize: '12px', lineHeight: '29px' },
                    onclick: function () {
                      const url = `${process.env.BASEURL}/item`
                      window.location.href = url
                    }
                  },
                  '商品詳細'
                )
              }
            }
          ]
          if (state.market === 'amazon') {
            const arr1 = cloneDeep(arr)
            arr1.splice(6, 3)
            state.tableName = cloneDeep(arr1)
          } else if (state.market === 'rakuten') {
            const arr1 = cloneDeep(arr)
            arr1.splice(2, 1)
            arr1.splice(10, 3)
            state.tableName = cloneDeep(arr1)
          } else {
            const arr1 = cloneDeep(arr)
            arr1.splice(2, 1)
            arr1.splice(5, 2)
            arr1.splice(8, 3)
            state.tableName = cloneDeep(arr1)
          }
        } else { // 简版
          const arr1 = [ // 商品名, asin, shop. price, free_postage, inventory, point, 插入销售量，评价, 追加时间 status 操作
            {
              label: $t('$itemName'),
              prop: 'title',
              children: [],
              fixed: true,
              width: 240,
              render(h, scope, $index) {
                return h(
                  'div',
                  null,
                  [
                    h(
                      'span',
                      {
                        style: { color: 'black' }
                      },
                      scope.rk + '.'
                    ),
                    h(
                      'a',
                      {
                        href: scope.item_url,
                        target: '_blank'
                      },
                      scope.title
                    )
                  ]
                )
              }
            },
            { label: $t('$asin'), prop: 'item_code', children: [], fixed: false, width: 100 },
            {
              label: $t('$shopName'),
              prop: 'shop_name',
              children: [],
              fixed: false,
              width: 120,
              render(h, scope) {
                return h(
                  'a',
                  {
                    href: scope.shop_url,
                    target: '_blank'
                  },
                  scope.shop_name
                )
              }
            },
            { label: state.market === 'amazon' ? $t('$price3') : $t('$price2'), prop: 'price', children: [], fixed: false, width: 100, sortable: true },
            { label: $t('$freePostage'), prop: 'free_postage', children: [], fixed: false, width: 80 },
            { label: $t('$inventory'), prop: 'inventory', children: [], fixed: false, width: 80 },
            { label: $t('$point'), prop: 'point', children: [], fixed: false, width: 80, sortable: true },
            {
              label: $t('$lastSaleAll'),
              needTitle: true,
              tooltip: $t('$salesTootip'),
              prop: 'lastsale',
              children: [
                { label: $t('$sales7'), prop: 'last_7_sales_index', children: [], fixed: false, width: 90, sortable: true },
                { label: $t('$numUnit'), prop: 'last_7_num', children: [], fixed: false, width: 60 },
                { label: $t('$sales30'), prop: 'last_30_sales_index', children: [], fixed: false, width: 100, sortable: true },
                { label: $t('$numUnit'), prop: 'last_30_num', children: [], fixed: false, width: 60 }
              ],
              fixed: false,
              width: 310
            },
            {
              label: $t('$review'),
              prop: 'review',
              children: [
                { label: $t('$reviewNum'), prop: 'review_num', children: [], fixed: false, width: 80, sortable: true },
                { label: $t('$reviewRate'), prop: 'review_rate', children: [], fixed: false, width: 80, sortable: true }
              ],
              fixed: false,
              width: 120
            },
            { label: $t('$addTime'), prop: 'add_date', children: [], fixed: false, width: 120, sortable: true },
            {
              label: $t('$status'),
              prop: 'status',
              children: [],
              fixed: false,
              width: 160,
              render(h, scope) {
                return h(
                  'div',
                  {
                    style: { display: 'flex', flexFlow: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }
                  },
                  null,
                  [
                    h(
                      'span',
                      scope.status?.folder ? scope.status?.folder.join(',') : '--'
                    ),
                    h(
                      'span',
                      [
                        h(
                          'span',
                          '通知'
                        ),
                        h(
                          'span',
                          {
                            style: { margin: '5px' }
                          },
                          ':'
                        ),
                        h(
                          'span',
                          scope.status?.notification
                        )
                      ]
                    ),
                    h(
                      'span',
                      [
                        h(
                          'span',
                          '価格追跡'
                        ),
                        h(
                          'span',
                          {
                            style: { margin: '5px' }
                          },
                          ':'
                        ),
                        h(
                          'span',
                          scope.status?.price_track ? 'オフ' : 'オン'
                        )
                      ]
                    ),
                    h(
                      'span',
                      [
                        h(
                          'span',
                          '改名追跡'
                        ),
                        h(
                          'span',
                          {
                            style: { margin: '5px' }
                          },
                          ':'
                        ),
                        h(
                          'span',
                          scope.status?.title_track ? 'オフ' : 'オン'
                        )
                      ]
                    )
                  ]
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
                  'span',
                  {
                    style: { display: 'inline-block', width: '72px', height: '29px', border: '1px solid #ccc', cursor: 'pointer', borderRadius: '5px', fontSize: '12px', lineHeight: '29px' },
                    onclick: function () {
                      const url = `${process.env.BASEURL}/item`
                      window.location.href = url
                    }
                  },
                  '商品詳細'
                )
              }
            }
          ]
          if (state.market === 'amazon') { // 插入asin
            const arr = cloneDeep(arr1)
            arr.splice(4, 3)
            state.tableName = cloneDeep(arr)
          } else if (state.market === 'rakuten') { // 插入free_postage, inventory, point
            const arr = cloneDeep(arr1)
            arr.splice(1, 1)
            state.tableName = cloneDeep(arr)
          } else if (state.market === 'yahoo') { // 插入free_postage, inventory, point
            const arr = cloneDeep(arr1)
            arr.splice(1, 1)
            arr.splice(3, 2)
            state.tableName = cloneDeep(arr)
          }
        }
      },
      {
        immediate: true,
        deep: true
      }
    )
    // 追加编辑单选切换
    watch(
      () => state.notice,
      (newVal, oldVal) => {
        if (state.notice === 'price_rate') {
          state.percent = ''
          state.priceError = false
        } else {
          state.price = ''
          state.percentError00 = false
        }
      },
      {
        immediate: true,
        deep: true
      }
    )
    // 获取下拉列表
    function getCatalog() {
      catalogDropDown({ market: state.market }).then(res => {
        if (res.data.code === 20000) {
          state.cateList = res.data.data.catalog
          if (state.cateList.length > 0) {
            state.catelog = state.cateList[0]
          }
          if (state.catelog?.child?.length > 0) {
            state.catelog2 = state.catelog.child[0].key
          }
          params.value.catalog = state.catelog?.child?.length > 0 ? state.catelog2 : state.catelog.key
        }
      })
    }
    getCatalog()
    function getItemData(type, info) {
      if (type === 'order') {
        params.value.sort_type = info.prop
        params.value.order_type = info.order === 'descending' ? 'desc' : 'asc'
      } else if (type === 'catelog') {
        params.value.catalog = state.catelog?.child?.length > 0 ? state.catelog2 : state.catelog.key
      }
      queryData(1, true)
      params.value.sort_type = ''
      params.value.order_type = ''
      if (type === 'title') {
        params.value.title = ''
      }
    }
    const { loading, curPage, pageSize, result: tableData, totalNum, resData, queryData } = useMixPagination({
      step: 10,
      apiFunc: getItemList,
      params: params.value,
      formatter
    })
    function formatter(data) {
      data.forEach((item, index) => {
        item.rk = (curPage.value - 1) * pageSize.value + index + 1
        item.Id = item.unique_item_code
        item.price = numFormat(item.price)
        item.title = item.title.length > 100 ? item.title.substring(0, 100) + '...' : item.title
        item.last_30_sales_index = numFormat(item.last_30_sales_index)
        item.last_30_num = numFormat(item.last_30_num)
        item.last_14_sales_index = numFormat(item.last_14_sales_index)
        item.last_14_num = numFormat(item.last_14_num)
        item.last_7_sales_index = numFormat(item.last_7_sales_index)
        item.last_7_num = numFormat(item.last_7_num)
        item.review_num = numFormat(item.review_num)
        item.review_rate = numFormat(item.review_rate)
        item.shop_count = numFormat(item.shop_count)
        item.shop_fba_count = numFormat(item.shop_fba_count)
        item.add_date = dayjs(item.add_date).format('YYYY-MM-DD')
        item.update_date = dayjs(item.update_date).format('YYYY-MM-DD')
        item.category = item.category ? item.category.join('>') : ''
      })
      return data
    }
    // table勾选回调
    function checkSelect(data) {
      state.selectData = data
    }
    function cancelItem() {
      const params = {
        market: state.market,
        unique_item_codes: state.selectData
      }
      cancelItemNotification(params).then(res => {
        if (res.data.code === 20000) {
          state.relieve = false
          getItemData()
          ElMessage.success($t('$cancleSuccess'))
        }
      })
    }
    function setNotice() {
      const params = {
        market: state.market,
        unique_item_codes: state.selectData,
        trigger_type: state.notice,
        trigger_value: state.notice === 'price_num' ? state.price : state.percent
      }
      if (state.notice === 'price_num' && state.price <= 0) {
        state.priceError = true
        return false
      } else if (state.notice === 'price_rate' && state.percent <= 0) {
        state.percentError = true
        return false
      }
      state.priceError = false
      state.percentError = false
      setItemNotification(params).then(res => {
        if (res.data.code === 20000) {
          state.dialogShow = false
          getItemData()
          ElMessage.success($t('$saveSuccess'))
        }
      })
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
      getItemData,
      checkSelect,
      cancelItem,
      setNotice
    }
  }
})
</script>
<style lang="scss" scoped>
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
</style>
