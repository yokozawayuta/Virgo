<template>
  <div class="b-flex b-row-nowarp b-align-center b-space-between">
    <span>
      <q-icon name="fas fa-sliders-h"></q-icon>
      <span class="noticeSettingTitle">&nbsp;&nbsp;{{'商品一览'}}</span>
    </span>
    <span>
      カラムをすべて表示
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
    <p class="notice">{{'商品通知'}}</p>
    <div class="b-flex b-row-nowarp b-align-center b-space-between">
      <span>
        <normal-btn label="追加・編輯" iconLeft="fas fa-edit" class="blueBtn q-ml-md" @click="dialogShow = true"></normal-btn>
        <normal-btn label="解除" iconLeft="fas fa-minus-circle" class="blueBtn q-ml-md"></normal-btn>
      </span>
      <span class="b-flex b-row-nowarp b-align-center b-justify-start">
        <el-input placeholder="商品名を入力 or 商品URI" v-model="title"></el-input>
        <normal-btn label="フィルター"  class="blueBtn search"></normal-btn>
      </span>
    </div>
  </div>
  <div class="table-content">
    <n-table :tableName="tableName" :tableData="tableData" :checkAll="true"></n-table>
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
  <n-dialog v-model="dialogShow" width="30%" :show-close="true" align-center id="notice">
    <template #header>
      <div >{{ '価格通知条件の編集（残り 100/100）' }}</div>
    </template>
    <div>
      <p>通知条件を設定して下さい。</p>
      <el-radio-group v-model="notice" class="notice-obj">
        <el-radio label="1">
          <el-input v-model="price" class="small" @input="price=price.replace(/^(0+)|[^\d]+/g, '')"></el-input>円以下
        </el-radio>
        <el-radio label="2">
          前日価格の  <el-input v-model="percent" class="small" @input="percent=percent.replace(/^(0+)|[^\d]+/g, '')"></el-input> %以下
        </el-radio>
      </el-radio-group>
    </div>
    <template #footer>
      <div class="dialog-footer b-justify-center">
        <NormalBtn
          :label="$t('$confirm2')"
          class="orangeBtn q-mr-md"
          @click="auth === 'manager' ? managerAddNotice() : addNotice()"
        ></NormalBtn>
        <NormalBtn
          :label="$t('$cancel2')"
          class="orangeBtn"
          @click="() => (dialogVisible = false)"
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
import { useRouter } from 'vue-router'
export default defineComponent({
  components: { NormalBtn, NTable, NDialog },
  setup() {
    const route = useRouter()
    const state = reactive({
      isAll: false,
      dialogShow: false,
      cateList: [],
      catelog: {},
      catelog2: '',
      tableName: [],
      tableData: [],
      currentPage3: 1,
      total: 1000,
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      notice: '1',
      price: '',
      percent: ''
    })
    watch(
      () => state.isAll,
      (newVal, oldVal) => {
        if ((state.market === 'rakuten' || state.market === 'yahoo') && state.isAll) { // 乐天,雅虎详细版
          state.tableName = [
            { label: '画像', prop: 'img', children: [], fixed: true, width: 80 },
            { label: '商品名', prop: 'name', children: [], fixed: true, width: 280 },
            { label: 'ジャンル', prop: 'category', children: [], fixed: false, width: 280 },
            { label: 'ショップ名', prop: 'shopName', children: [], fixed: false, width: 120 },
            { label: '価格', prop: 'price', children: [], fixed: false, width: 80 },
            { label: '送料', prop: 'send', children: [], fixed: false, width: 80 },
            { label: '在庫', prop: '', children: [], fixed: false, width: 80 },
            { label: 'P', prop: 'num', children: [], fixed: false, width: 80 },
            {
              label: '直近売上指数（千円）・販売量',
              needTitle: true,
              prop: 'lastsale',
              children: [
                { label: '7日売上', prop: 'last7Day', children: [], fixed: false, width: 80 },
                { label: '個', prop: 'last7DayNum', children: [], fixed: false, width: 40 },
                { label: '14日売上', prop: 'last14Day', children: [], fixed: false, width: 80 },
                { label: '個', prop: 'last14DayNum', children: [], fixed: false, width: 40 },
                { label: '30日売上', prop: 'last30Day', children: [], fixed: false, width: 80 },
                { label: '個', prop: 'last30DayNum', children: [], fixed: false, width: 40 }
              ],
              fixed: false,
              width: 360
            },
            {
              label: 'レビュー',
              prop: 'recever',
              children: [
                { label: '件数', prop: 'last7Day', children: [], fixed: false, width: 60 },
                { label: '評価', prop: 'last14Day', children: [], fixed: false, width: 60 }
              ],
              fixed: false,
              width: 120
            },
            { label: '追加時間', prop: 'addTime', children: [], fixed: false, width: 120 },
            { label: 'ステータス', prop: 'status', children: [], fixed: false, width: 140 },
            { label: '操作', prop: 'operate', children: [], fixed: false, width: 120 }
          ]
        } else if (state.market === 'amazon' && state.isAll) { // 亚马逊详细版
          state.tableName = [
            { label: '画像', prop: 'img', children: [], fixed: true, width: 280 },
            { label: '商品名', prop: 'name', children: [], fixed: true, width: 280 },
            { label: 'ASIN', prop: 'asin', children: [], fixed: false, width: 280 },
            { label: 'ジャンル', prop: 'category', children: [], fixed: false, width: 280 },
            { label: 'ショップ名', prop: 'shopName', children: [], fixed: false, width: 120 },
            { label: '価格', prop: 'price', children: [], fixed: false, width: 80 },
            { label: '送料', prop: 'send', children: [], fixed: false, width: 80 },
            { label: '在庫', prop: '', children: [], fixed: false, width: 80 },
            { label: 'P', prop: 'num', children: [], fixed: false, width: 80 },
            {
              label: '直近売上指数（千円）・販売量',
              prop: 'lastsale',
              needTitle: true,
              children: [
                { label: '7日売上', prop: 'last7Day', children: [], fixed: false, width: 80 },
                { label: '個', prop: 'last7DayNum', children: [], fixed: false, width: 40 },
                { label: '14日売上', prop: 'last14Day', children: [], fixed: false, width: 80 },
                { label: '個', prop: 'last14DayNum', children: [], fixed: false, width: 40 },
                { label: '30日売上', prop: 'last30Day', children: [], fixed: false, width: 80 },
                { label: '個', prop: 'last30DayNum', children: [], fixed: false, width: 40 }
              ],
              fixed: false,
              width: 360
            },
            {
              label: 'レビュー',
              prop: 'recever',
              children: [
                { label: '件数', prop: 'last7Day', children: [], fixed: false, width: 60 },
                { label: '評価', prop: 'last14Day', children: [], fixed: false, width: 60 }
              ],
              fixed: false,
              width: 120
            },
            { label: '出品 者数', prop: 'sendNum', children: [], fixed: false, width: 55 },
            { label: 'FBA出品者数', prop: 'fbaNum', children: [], fixed: false, width: 70 },
            { label: 'データ更新日', prop: 'updateTime', children: [], fixed: false, width: 120 },
            { label: '追加時間', prop: 'addTime', children: [], fixed: false, width: 120 },
            { label: 'ステータス', prop: 'status', children: [], fixed: false, width: 140 },
            { label: '操作', prop: 'operate', children: [], fixed: false, width: 120 }
          ]
        } else if (state.market === 'amazon' && !state.isAll) { // 亚马逊简版k
          state.tableName = [
            { label: '商品名', prop: 'name', children: [], fixed: true, width: 280 },
            { label: 'ASIN', prop: 'asin', children: [], fixed: false, width: 120 },
            { label: 'ショップ名', prop: 'shopName', children: [], fixed: false, width: 120 },
            { label: '平均価格', prop: 'price', children: [], fixed: false, width: 80 },
            { label: '送料', prop: 'send', children: [], fixed: false, width: 80 },
            { label: '在庫', prop: '', children: [], fixed: false, width: 80 },
            { label: 'P', prop: 'num', children: [], fixed: false, width: 80 },
            {
              label: '直近売上指数（千円）・販売量',
              prop: 'lastsale',
              needTitle: true,
              children: [
                { label: '7日売上', prop: 'last7Day', children: [], fixed: false, width: 80 },
                { label: '個', prop: 'last7DayNum', children: [], fixed: false, width: 40 },
                { label: '14日売上', prop: 'last14Day', children: [], fixed: false, width: 80 },
                { label: '個', prop: 'last14DayNum', children: [], fixed: false, width: 40 },
                { label: '30日売上', prop: 'last30Day', children: [], fixed: false, width: 80 },
                { label: '個', prop: 'last30DayNum', children: [], fixed: false, width: 40 }
              ],
              fixed: false,
              width: 360
            },
            {
              label: 'レビュー',
              prop: 'recever',
              children: [
                { label: '件数', prop: 'last7Day', children: [], fixed: false, width: 60 },
                { label: '評価', prop: 'last14Day', children: [], fixed: false, width: 60 }
              ],
              fixed: false,
              width: 120
            },
            { label: 'データ更新日', prop: 'updateTime', children: [], fixed: false, width: 120 },
            { label: '追加時間', prop: 'addTime', children: [], fixed: false, width: 120 },
            { label: 'ステータス', prop: 'status', children: [], fixed: false, width: 140 },
            { label: '操作', prop: 'operate', children: [], fixed: false, width: 120 }
          ]
        } else {
          state.tableName = [
            { label: '商品名', prop: 'name', children: [], fixed: true, width: 280 },
            { label: 'ショップ名', prop: 'shopName', children: [], fixed: false, width: 120 },
            { label: '平均価格', prop: 'price', children: [], fixed: false, width: 80 },
            { label: '送料', prop: 'send', children: [], fixed: false, width: 80 },
            { label: '在庫', prop: '', children: [], fixed: false, width: 80 },
            { label: 'P', prop: 'num', children: [], fixed: false, width: 80 },
            {
              label: '直近売上指数（千円）・販売量',
              prop: 'lastsale',
              needTitle: true,
              children: [
                { label: '7日売上', prop: 'last7Day', children: [], fixed: false, width: 80 },
                { label: '個', prop: 'last7DayNum', children: [], fixed: false, width: 40 },
                { label: '30日売上', prop: 'last30Day', children: [], fixed: false, width: 80 },
                { label: '個', prop: 'last30DayNum', children: [], fixed: false, width: 40 }
              ],
              fixed: false,
              width: 240
            },
            {
              label: 'レビュー',
              prop: 'recever',
              children: [
                { label: '件数', prop: 'last7Day', children: [], fixed: false, width: 60 },
                { label: '評価', prop: 'last14Day', children: [], fixed: false, width: 60 }
              ],
              fixed: false,
              width: 120
            },
            { label: '追加時間', prop: 'addTime', children: [], fixed: false, width: 120 },
            { label: 'ステータス', prop: 'status', children: [], fixed: false, width: 140 },
            { label: '操作', prop: 'operate', children: [], fixed: false, width: 120 }
          ]
        }
      },
      {
        immediate: true,
        deep: true
      }
    )
    watch(
      () => state.notice,
      (newVal, oldVal) => {
        if (state.notice === '1') { // 乐天,雅虎详细版
          state.percent = ''
        } else { // 亚马逊详细版
          state.price = ''
        }
      },
      {
        immediate: true,
        deep: true
      }
    )
    state.cateList = [
      {
        key: 'catalog_0',
        value: '追蹤中的商品全閲覧（100/100）',
        child: [
          {
            key: 'catalog_0',
            value: 'All'
          },
          {
            key: 'type_price',
            value: '價格追蹤中列表（50/100）'
          },
          {
            key: 'type_title',
            value: '改名追蹤中列表（50/100）'
          },
          {
            key: 'type_notification',
            value: '通知列表（0/100）'
          }
        ]
      },
      {
        key: 'catalog_1111',
        value: '商品文件夾1',
        child: []
      }
    ]
    if (state.cateList.length > 0) {
      state.catelog = state.cateList[0]
    }
    if (state.catelog?.child?.length > 0) {
      state.catelog2 = state.catelog.child[0].key
    }
    return {
      ...toRefs(state)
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
  padding: 16px 16px;
  font-weight: bold;
  margin-right: 0px;
  border-bottom: 1px solid #cccccc;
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
