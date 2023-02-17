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
    <el-select v-model="catelog"  placeholder="Select" class="big">
      <el-option
        v-for="item in cateList"
        :key="item.key"
        :label="item.value"
        :value="item"
      />
    </el-select>
    <el-select v-if="catelog?.child?.length > 0" v-model="catelog2" placeholder="Select" size="large">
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
        <normal-btn :label="$t('$addUpdate')" iconLeft="fas fa-edit" class="blueBtn q-ml-md" @click="dialogShow = true"></normal-btn>
        <normal-btn :label="$t('$delete')" iconLeft="fas fa-minus-circle" class="blueBtn q-ml-md" @click="relieve = true"></normal-btn>
      </span>
      <span class="b-flex b-row-nowarp b-align-center b-justify-start">
        <el-input :placeholder="$t('$itemNameOrUrl')" v-model="title"></el-input>
        <normal-btn :label="$t('$filter')"  class="blueBtn search" @click="getItemData"></normal-btn>
      </span>
    </div>
  </div>
  <div class="table-content"  v-loading="loading">
    <n-table border :tableName="tableName" :tableData="tableData" :checkAll="true" @changeSort="getItemData" :defaultSort="defaultSort"></n-table>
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
  <n-dialog v-model="dialogShow" width="35%" :show-close="true" align-center id="notice">
    <template #header>
      <div >{{ $t('$itemAddTitle') + limit + '/' + num +'）' }}</div>
    </template>
    <div>
      <p>{{$t('$noticeDialog')}}</p>
      <el-radio-group v-model="notice" class="notice-obj">
        <el-radio label="1">
          <el-input v-model="price" class="small" @input="price=price.replace(/^(0+)|[^\d]+/g, '')"></el-input>{{$t('$minPrice')}}
        </el-radio>
        <el-radio label="2">
          {{$t('$beforeDayPrice')}}  <el-input v-model="percent" class="small" @input="percent=percent.replace(/^(0+)|[^\d]+/g, '')"></el-input> {{$t('$minPercent')}}
        </el-radio>
      </el-radio-group>
    </div>
    <template #footer>
      <div class="dialog-footer b-justify-center">
        <NormalBtn
          :label="$t('$confirm2')"
          class="orangeBtn q-mr-md blueBtn"
          @click="auth === 'manager' ? managerAddNotice() : addNotice()"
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
  <n-dialog v-model="relieve" width="35%" :show-close="true" align-center id="notice">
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
          @click="auth === 'manager' ? managerAddNotice() : addNotice()"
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
import { defineComponent, reactive, toRefs, watch } from 'vue'
import NTable from 'src/components/n-table.vue'
import NDialog from 'src/components/NDialog.vue'
import NormalBtn from 'src/components/NormalBtn.vue'
import { catalogDropDown, getItemList } from 'src/api/noticeItem'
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
      limit: 0,
      num: 0,
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      notice: '1',
      price: '',
      percent: '',
      title: '',
      defaultSort: {}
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
                  'div',
                  {
                    style: { color: 'blue' }
                  },
                  null,
                  [
                    h(
                      'a',
                      {
                        href: scope.item_url,
                        target: '_blank',
                        style: { overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', webkitLineClamp: 5, webkitBoxOrient: 'vertical' }
                      },
                      scope.title
                    )
                  ]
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
            { label: state.market === 'amazon' ? $t('$price3') : $t('$price2'), prop: 'price', children: [], fixed: false, width: 80 },
            { label: $t('$freePostage'), prop: 'free_postage', children: [], fixed: false, width: 80 },
            { label: $t('$inventory'), prop: 'inventory', children: [], fixed: false, width: 80 },
            { label: $t('$point'), prop: 'point', children: [], fixed: false, width: 80, sortable: true },
            {
              label: $t('$lastSaleAll'),
              needTitle: true,
              tooltip: $t('$salesTootip'),
              prop: 'lastsale',
              children: [
                { label: $t('$sales7'), prop: 'sales_7', children: [], fixed: false, width: 80 },
                { label: $t('$numUnit'), prop: 'num_7', children: [], fixed: false, width: 40 },
                { label: $t('$sales14'), prop: 'sales_14', children: [], fixed: false, width: 80 },
                { label: $t('$numUnit'), prop: 'num_14', children: [], fixed: false, width: 40 },
                { label: $t('$sales30'), prop: 'sales_30', children: [], fixed: false, width: 80 },
                { label: $t('$numUnit'), prop: 'num_30', children: [], fixed: false, width: 40 }
              ],
              fixed: false,
              width: 360
            },
            {
              label: $t('$review'),
              prop: 'review',
              children: [
                { label: $t('$reviewNum'), prop: 'review_num', children: [], fixed: false, width: 60 },
                { label: $t('$reviewRate'), prop: 'review_rate', children: [], fixed: false, width: 60 }
              ],
              fixed: false,
              width: 120
            },
            { label: $t('$visitors'), prop: 'sendNum', children: [], fixed: false, width: 55 },
            { label: $t('$fbaVisitors'), prop: 'fbaNum', children: [], fixed: false, width: 70 },
            { label: $t('$updateTime'), prop: 'updateTime', children: [], fixed: false, width: 120 },
            { label: $t('$addTime'), prop: 'add_date', children: [], fixed: false, width: 120 },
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
                  {
                    style: { color: 'blue' }
                  },
                  null,
                  [
                    h(
                      'div',
                      {
                        style: { overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', webkitLineClamp: 5, webkitBoxOrient: 'vertical' }
                      },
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
            { label: state.market === 'amazon' ? $t('$price3') : $t('$price2'), prop: 'price', children: [], fixed: false, width: 80, sortable: true },
            { label: $t('$freePostage'), prop: 'free_postage', children: [], fixed: false, width: 80 },
            { label: $t('$inventory'), prop: 'inventory', children: [], fixed: false, width: 80 },
            { label: $t('$point'), prop: 'point', children: [], fixed: false, width: 80, sortable: true },
            {
              label: $t('$lastSaleAll'),
              needTitle: true,
              tooltip: $t('$salesTootip'),
              prop: 'lastsale',
              children: [
                { label: $t('$sales7'), prop: 'sales_7', children: [], fixed: false, width: 80, sortable: true },
                { label: $t('$numUnit'), prop: 'num_7', children: [], fixed: false, width: 40 },
                { label: $t('$sales30'), prop: 'sales_30', children: [], fixed: false, width: 80, sortable: true },
                { label: $t('$numUnit'), prop: 'num_30', children: [], fixed: false, width: 40 }
              ],
              fixed: false,
              width: 360
            },
            {
              label: $t('$review'),
              prop: 'review',
              children: [
                { label: $t('$reviewNum'), prop: 'review_num', children: [], fixed: false, width: 60 },
                { label: $t('$reviewRate'), prop: 'review_rate', children: [], fixed: false, width: 60 }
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
        if (state.notice === '1') {
          state.percent = ''
        } else {
          state.price = ''
        }
      },
      {
        immediate: true,
        deep: true
      }
    )
    // 获取下拉列表
    function getCatalog() {
      catalogDropDown().then(res => {
        if (res.data.code === 20000) {
          state.cateList = res.data.data.list
          if (state.cateList.length > 0) {
            state.catelog = state.cateList[0]
          }
          if (state.catelog?.child?.length > 0) {
            state.catelog2 = state.catelog.child[0].key
          }
        }
      })
    }
    getCatalog()
    function getItemData(order) {
      state.defaultSort.prop = order.prop
      state.defaultSort.order = order.order
      // const params: {
      //   market: state.market,
      //   catalog: state.catelog?.child?.length > 0 ? state.catelog2 : state.catelog,
      //   sort_type: state.defaultSort.prop,
      //   order_type: state.defaultSort.order === 'descending' ? 'desc' : 'asc',
      //   title: state.title
      // },
      console.log(order)
      queryData(1, true)
    }
    const { loading, curPage, pageSize, result: tableData, totalNum, resData, queryData } = useMixPagination({
      step: 10,
      apiFunc: getItemList,
      params: reactive({
        market: state.market,
        catalog: state.catelog?.child?.length > 0 ? state.catelog2 : state.catelog,
        sort_type: state.defaultSort.prop,
        order_type: state.defaultSort.order === 'descending' ? 'desc' : 'asc',
        title: state.title
      }),
      formatter
    })
    state.limit = resData.notification_limit
    state.num = resData.notification_num
    function formatter(data) {
      data.forEach((item, index) => {
        item.rk = (curPage.value - 1) * pageSize.value + index + 1
        item.Id = item.unique_item_code
        item.price = numFormat(item.price)
        item.sales_30 = numFormat(item.sales_30)
        item.num_30 = numFormat(item.num_30)
        item.sales_14 = numFormat(item.sales_14)
        item.num_14 = numFormat(item.num_14)
        item.sales_7 = numFormat(item.sales_7)
        item.num_7 = numFormat(item.num_7)
        item.review_num = numFormat(item.review_num)
        item.review_rate = numFormat(item.review_rate)
        item.sendNum = numFormat(item.sendNum)
        item.fbaNum = numFormat(item.fbaNum)
        item.add_date = dayjs(item.add_date).format('YYYY-MM-DD')
        item.update_date = dayjs(item.update_date).format('YYYY-MM-DD')
        item.category = item.category ? item.category.join('>') : ''
      })
      return data
    }
    return {
      ...toRefs(state),
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      getItemData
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
</style>
