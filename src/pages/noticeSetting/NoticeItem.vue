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
  <div class="table-content">
    <n-table :tableName="tableName" :tableData="tableData" :checkAll="true" @changeSort="getItemData"></n-table>
  </div>
  <div class="pagination-content">
    <el-pagination
      v-model:current-page="currentPage3"
      :page-size="20"
      background
      layout="prev, pager, next"
      :total="total"
      @current-change="handleCurrentChange"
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
import NTable from 'src/components/n-table.vue'
import NDialog from 'src/components/NDialog.vue'
import NormalBtn from 'src/components/NormalBtn.vue'
import { defineComponent, reactive, toRefs, watch } from 'vue'
import { catalogDropDown, getItemList } from 'src/api/noticeItem'
import { $t } from 'boot/i18n.js'
import { useRouter } from 'vue-router'
import { numFormat } from 'src/util/numFormat'
import dayjs from 'dayjs'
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
      tableData: [],
      currentPage3: 1,
      total_num: 0,
      limit: 0,
      num: 0,
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      notice: '1',
      price: '',
      percent: '',
      title: ''
    })
    // 简版，详细版切换监听
    watch(
      () => state.isAll,
      (newVal, oldVal) => {
        if (state.market === 'rakuten' && state.isAll) { // 乐天详细版
          state.tableName = [
            { label: $t('$itemImg'), prop: 'item_img', children: [], fixed: true, width: 80 },
            { label: $t('$itemName'), prop: 'title', children: [], fixed: true, width: 280 },
            { label: $t('$category'), prop: 'category', children: [], fixed: false, width: 280 },
            { label: $t('$shopName'), prop: 'shop_name', children: [], fixed: false, width: 120 },
            { label: $t('$price2'), prop: 'price', children: [], fixed: false, width: 80 },
            { label: $t('$freePostage'), prop: 'free_postage', children: [], fixed: false, width: 80 },
            { label: $t('$inventory'), prop: 'inventory', children: [], fixed: false, width: 80 },
            { label: $t('$point'), prop: 'point', children: [], fixed: false, width: 80 },
            {
              label: $t('$lastSaleAll'),
              needTitle: true,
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
            { label: $t('$addTime'), prop: 'add_date', children: [], fixed: false, width: 120 },
            { label: $t('$status'), prop: 'status', children: [], fixed: false, width: 140 },
            { label: $t('$operate'), prop: 'operate', children: [], fixed: false, width: 120 }
          ]
        } else if (state.market === 'yahoo' && state.isAll) { // 雅虎详细版
          state.tableName = [
            { label: $t('$itemImg'), prop: 'item_img', children: [], fixed: true, width: 80 },
            { label: $t('$itemName'), prop: 'title', children: [], fixed: true, width: 280 },
            { label: $t('$category'), prop: 'category', children: [], fixed: false, width: 280 },
            { label: $t('$shopName'), prop: 'shop_name', children: [], fixed: false, width: 120 },
            { label: $t('$price2'), prop: 'price', children: [], fixed: false, width: 80 },
            { label: $t('$point'), prop: 'point', children: [], fixed: false, width: 80 },
            {
              label: $t('$lastSaleAll'),
              needTitle: true,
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
            { label: $t('$addTime'), prop: 'add_date', children: [], fixed: false, width: 120 },
            { label: $t('$status'), prop: 'status', children: [], fixed: false, width: 140 },
            { label: $t('$operate'), prop: 'operate', children: [], fixed: false, width: 120 }
          ]
        } else if (state.market === 'yahoo' && state.isAll) { // 雅虎简版
          state.tableName = [
            { label: $t('$itemName'), prop: 'title', children: [], fixed: true, width: 280 },
            { label: $t('$shopName'), prop: 'shop_name', children: [], fixed: false, width: 120 },
            { label: $t('$price2'), prop: 'price', children: [], fixed: false, width: 80 },
            { label: $t('$point'), prop: 'point', children: [], fixed: false, width: 80 },
            {
              label: $t('$lastSaleAll'),
              needTitle: true,
              prop: 'lastsale',
              children: [
                { label: $t('$sales7'), prop: 'sales_7', children: [], fixed: false, width: 80 },
                { label: $t('$numUnit'), prop: 'num_7', children: [], fixed: false, width: 40 },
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
            { label: $t('$addTime'), prop: 'add_date', children: [], fixed: false, width: 120 },
            { label: $t('$status'), prop: 'status', children: [], fixed: false, width: 140 },
            { label: $t('$operate'), prop: 'operate', children: [], fixed: false, width: 120 }
          ]
        } else if (state.market === 'amazon' && state.isAll) { // 亚马逊详细版
          state.tableName = [
            { label: $t('$itemImg'), prop: 'item_img', children: [], fixed: true, width: 80 },
            { label: $t('$itemName'), prop: 'title', children: [], fixed: true, width: 280 },
            { label: $t('$asin'), prop: 'item_code', children: [], fixed: false, width: 280 },
            { label: $t('$category'), prop: 'category', children: [], fixed: false, width: 280 },
            { label: $t('$shopName'), prop: 'shop_name', children: [], fixed: false, width: 120 },
            { label: $t('$price3'), prop: 'price', children: [], fixed: false, width: 80 },
            {
              label: $t('$lastSaleAll'),
              needTitle: true,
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
            { label: $t('$status'), prop: 'status', children: [], fixed: false, width: 140 },
            { label: $t('$operate'), prop: 'operate', children: [], fixed: false, width: 120 }
          ]
        } else if (state.market === 'amazon' && !state.isAll) { // 亚马逊简版k
          state.tableName = [
            { label: $t('$itemName'), prop: 'title', children: [], fixed: true, width: 280 },
            { label: $t('$asin'), prop: 'item_code', children: [], fixed: false, width: 280 },
            { label: $t('$shopName'), prop: 'shop_name', children: [], fixed: false, width: 120 },
            { label: $t('$price3'), prop: 'price', children: [], fixed: false, width: 80 },
            {
              label: $t('$lastSaleAll'),
              needTitle: true,
              prop: 'lastsale',
              children: [
                { label: $t('$sales7'), prop: 'sales_7', children: [], fixed: false, width: 80 },
                { label: $t('$numUnit'), prop: 'num_7', children: [], fixed: false, width: 40 },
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
            { label: $t('$addTime'), prop: 'add_date', children: [], fixed: false, width: 120 },
            { label: $t('$status'), prop: 'status', children: [], fixed: false, width: 140 },
            { label: $t('$operate'), prop: 'operate', children: [], fixed: false, width: 120 }
          ]
        } else { // 乐天简版
          state.tableName = [
            { label: $t('$itemName'), prop: 'title', children: [], fixed: true, width: 280 },
            { label: $t('$shopName'), prop: 'shop_name', children: [], fixed: false, width: 120 },
            { label: $t('$price2'), prop: 'price', children: [], fixed: false, width: 80 },
            { label: $t('$freePostage'), prop: 'free_postage', children: [], fixed: false, width: 80 },
            { label: $t('$inventory'), prop: 'inventory', children: [], fixed: false, width: 80 },
            { label: $t('$point'), prop: 'point', children: [], fixed: false, width: 80 },
            {
              label: $t('$lastSaleAll'),
              needTitle: true,
              prop: 'lastsale',
              children: [
                { label: $t('$sales7'), prop: 'sales_7', children: [], fixed: false, width: 80 },
                { label: $t('$numUnit'), prop: 'num_7', children: [], fixed: false, width: 40 },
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
            { label: $t('$addTime'), prop: 'add_date', children: [], fixed: false, width: 120 },
            { label: $t('$status'), prop: 'status', children: [], fixed: false, width: 140 },
            { label: $t('$operate'), prop: 'operate', children: [], fixed: false, width: 120 }
          ]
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
    // 获取商品数据
    function getItemData(info) {
      state.tableData = []
      const params = {
        market: state.market,
        sort_type: '',
        order_type: '',
        title: ''
      }
      if (info) {
        params.sort_type = info.sort_type
        params.order_type = info.order_type
      } else {
        params.title = state.title
      }

      getItemList(params).then(res => {
        if (res.data.code === 20000) {
          state.total_num = res.data.data.total_num
          state.limit = res.data.data.notification_limit
          state.num = res.data.data.notification_num
          state.title = ''
          res.data.data.item.forEach(item => {
            item.Id = item.unique_item_code
            item.price = numFormat(item.price)
            item.sales_30 = numFormat(item.sales_30)
            item.num_30 = numFormat(item.num_30)
            item.sales_7 = numFormat(item.sales_7)
            item.num_7 = numFormat(item.num_7)
            item.sales_14 = numFormat(item.sales_14)
            item.num_14 = numFormat(item.num_14)
            item.review_num = numFormat(item.review_num)
            item.review_rate = numFormat(item.review_rate, 1)
            item.sendNum = numFormat(item.sendNum)
            item.fbaNum = numFormat(item.fbaNum)
            item.add_date = dayjs(item.add_date).format('YYYY-MM-DD')
            item.updateTime = dayjs(item.updateTime).format('YYYY-MM-DD')
            state.tableData.push(item)
          })
        }
      })
    }
    getItemData()
    return {
      ...toRefs(state),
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
