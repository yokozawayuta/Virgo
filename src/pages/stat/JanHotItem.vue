<template>
  <div class="mainBox" v-loading="loading">
    <div  class="frame-title">
      <ConditionFrame icon="fas fa-sliders-h">
        <div class="conditon-header">
          <el-row>
            <el-col :span="3">
              <NStatSelect :title="$t('$stat_show_unit')" size="2" v-model="showType" :dataList="showList" Id="showListId"></NStatSelect>
            </el-col>
            <el-col :span="4" class="stat-rank">
              <NStatSelect :title="$t('$stat_rank')" size="4"  v-model="sortType" :dataList="sortList" Id="showSortId"></NStatSelect>
            </el-col>
            <el-col :span="11">
              <div class="search-condition">
                <span class="title">{{$t('$stat_search_key')}}</span>
                <div class="keyWord">
                  <el-input v-model="keyword" :placeholder="$t('$stat_key_placholder')"></el-input>
                  <span class="search-key" @click="showKey = true">{{ $t('$stat_search_btn') }}</span>
                </div>
              </div>
            </el-col>
          </el-row>
          <div class="btn">
            <span @click="getData">{{ $t('$stat_search') }}</span>
          </div>
        </div>
      </ConditionFrame>
    </div>
    <ResultFrame>
      <ChartFrame :chartId="chartId" @resize="resize" @download="getData">
        <template #title>
          <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
          {{ $t('$stat_shopPrice') }}
        </template>
        <template #content>
          <div :id="chartId" style="height: 400px" v-if="!showNoData"></div>
          <div v-else class="showNoData">{{ $t('$noData') }}</div>
        </template>
      </ChartFrame>
      <ChartFrame :chartId="chartId" @resize="resize" @download="getData">
        <template #title>
          <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
          {{ $t('$stat_category_price_table') }}
        </template>
        <template #content>
          <NTable show-summary="true" border :tableName="tableName" :tableData="tableData"></NTable>
        </template>
      </ChartFrame>
    </ResultFrame>
    <n-dialog v-model="showKey" width="600px" :show-close="true" align-center id="notice" >
      <template #header>
        <div >{{ $t('$stat_search_btn') }}</div>
      </template>
      <div>
        <div class='key-dialog' >
          <div class="key-input">
            <span>{{$t('$stat_key_like')}}</span>
            <el-input v-model='keywordLike' :placeholder='$t("$stat_key_like_placholder")' class='search-select'></el-input>
          </div>
          <div class="key-input">
            <span>{{$t('$stat_key_all')}}</span>
            <el-input v-model='keywordAll' :placeholder='$t("$stat_key_all_placholder")' class='search-select'></el-input>
          </div>
          <div class="key-input">
            <span>{{$t('$stat_key_or')}}</span>
            <el-input v-model='keywordOr' :placeholder='$t("$stat_key_or_placholder")' class='search-select'></el-input>
          </div>
          <div class="key-input">
            <span>{{$t('$stat_key_not')}}</span>
            <el-input v-model='keywordNot' :placeholder='$t("$stat_key_not_placholder")' class='search-select'></el-input>
          </div>
          <span class="keyword-btn" @click="getKeyWord">{{$t('$stat_sure')}}</span>
        </div>
      </div>
    </n-dialog>
  </div>
</template>
<script>
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import ConditionFrame from 'src/components/ConditionFrame'
import NDialog from 'src/components/NDialog.vue'
import NStatSelect from 'src/components/NStatSelect'
import NTable from 'src/components/NTable'
import { reactive, toRefs } from 'vue'
import { $t } from 'src/boot/i18n'
import { getJanData } from 'src/api/stat/CategortPrice'
import { ElMessage } from 'element-plus'
export default {
  components: { ConditionFrame, ResultFrame, ChartFrame, NTable, NStatSelect, NDialog },
  props: ['condition'],
  setup(prop, { emit }) {
    const state = reactive({
      showType: '',
      showList: [{ value: 'sales', label: $t('$stat_sale') }, { value: 'num', label: $t('$stat_sale_num') }],
      sortType: 'first_month',
      sortList: [{ value: 'sales', label: $t('$stat_first_month') }, { value: 'last_month', label: $t('$stat_last_month') }, { value: 'total_month', label: $t('$stat_total') }],
      keyword: '',
      keywordList: '',
      showKey: false,
      tableData: [],
      tableName: []
    })
    const dialogObj = reactive({
      keywordLike: '',
      keywordOr: '',
      keywordAll: '',
      keywordNot: ''
    })
    state.keywordList = JSON.parse(localStorage.getItem('keyWordList'))
    function getKeyWord() {
      let str = ''
      if (dialogObj.keywordLike !== '') {
        str = str + dialogObj.keywordLike
      }
      if (dialogObj.keywordAll !== '') {
        str += '&&' + '"' + dialogObj.keywordAll + '"'
      }
      if (dialogObj.keywordOr !== '') {
        const arr = dialogObj.keywordOr.split(' ')
        arr.forEach((item, index) => {
          if (item !== '') {
            if (index === 0) {
              str += '&& ' + item
            } else {
              str += '||' + item
            }
          }
        })
      }
      if (dialogObj.keywordOr !== '') {
        const arr = dialogObj.keywordOr.split(' ')
        arr.forEach((item, index) => {
          if (item !== '') {
            if (index === 0) {
              str += '&& -' + item
            } else {
              str += '-' + item
            }
          }
        })
      }
      state.keyword = str
      state.showKey = false
    }
    function getData(downloadType) {
      getJanData(formatter(downloadType)).then(res => {
        if (res.data.code === 20000) {
          state.tableData = res.data.data.sales_data
          const list = JSON.parse(localStorage.getItem('keyWordList'))
          if (!list.includes(state.keyword)) {
            list.push(state.keyword)
          }
          localStorage.setItem('keyWordList', JSON.stringify(list))
        } else {
          ElMessage.error(res.data.message)
        }
      })
    }
    function formatter(download) {
      return {
        market: state.market, // 市场
        cid_path: prop.condition?.cid_path, // 类目id
        date_start: prop.condition?.date_start, // 开始日期
        date_end: prop.condition?.date_end, // 结束日期
        unique_shop_code: prop.condition?.unique_shop_code, // 店铺code
        shop_title: prop.condition?.shop_title, // 店铺code
        maker_title: prop.condition?.maker_title, // maker名称
        age: prop.condition?.age, // 年龄
        gender: prop.condition?.gender, // 性别
        calculation: prop.condition?.calculation, // 算法
        show_type: state.showType,
        sort_type: state.sortType,
        key_word: state.keyword,
        dl_type: download // 下载方式
      }
    }
    getData()
    return {
      ...toRefs(state),
      ...toRefs(dialogObj),
      getKeyWord,
      getData
    }
  }
}
</script>
<style scoped lang="scss">
.mainBox {
  margin-top:  -20px ;
  :deep(.main){
    width: 100%;
    padding: 0px;
  }
}

.frame-title{
  :deep(.main){
    width: calc(100% - 30px);
    margin: 0 15px!important;
  }
}
.el-col {
  padding:0 15px;
  font-size:12px;
}
.search-condition{
  height: 150px;
  display: flex;
  flex-flow: column;
  align-items: flex-start;
  justify-content: flex-start;
  .title{
    margin: 4px 0;
    display: inline-block;
    width: 100%;
    text-align: center;
    color: rgba(0, 0, 0, 0.4);
    font-size: 12px;
    font-weight: 700;
  }
  .keyWord{
    height: 34px;
    margin-top: 20px;
    display: flex;
    flex-flow: row nowrap;
    align-items: center;
    justify-content: flex-start;
    width: 100%;
    .el-input{
      min-width: 285px;
      margin-right: 30px;
    }
    .stat-rank{
      min-width: 150px;
    }
  }
  .search-key{
    display: inline-block;
    padding: 6px 12px 7px 12px;
    font-weight: normal;
    text-align: center;
    vertical-align: middle;
    touch-action: manipulation;
    cursor: pointer;
    background-image: none;
    border: 1px solid transparent;
    white-space: nowrap;
    padding: 6px 12px;
    font-size: 14px;
    line-height: 1.42857;
    border-radius: 4px;
    background: #F0F0F0;
  }
  .select {
    width: 100%;
    height: auto;
    margin-bottom: 10px;
    border: 1px solid #ccc;
    border-radius: 4px;
    color:#555;
    font-size: 14px;
    overflow-y: scroll;
    option{
      padding: 4px 10px;
      color: #666;
      text-shadow: none;
    }
  }
  .select:focus {
    outline: none;
    border-color: #66afe9;
  }
}
.conditon-header{
  padding: 45px 15px 15px 15px;
}
.key-dialog {
  display: flex;
  flex-flow: column;
  align-items: flex-end;
  justify-content: flex-start;
  .key-input{
    display: flex;
    flex-flow: row nowrap;
    align-items: center;
    justify-content: flex-start;
    width: 100%;
    margin-bottom: 20px;
    span{
      display: inline-block;
      height: 34px;
      line-height: 34px;
      width: 205px;
      font-size: 14px;
      font-weight: normal;
      color: #555;
      text-align: center;
      background-color: #eee;
      border: 1px solid #ccc;
      border-radius: 4px 0 0 4px;
    }
    .search-select{
      width: calc(100% - 205px);
      margin-left: -2px;
      border-radius: 0px 4 4 0px;
    }
  }
  .keyword-btn{
    display: block;
    width: 54px;
    font-size: 14px;
    float: right;
    display: inline-block;
    padding: 6px 12px 7px 12px;
    color: #fff;
    font-weight: bold;
    background-color: #337ab7;
    border-color: #2e6da4;
    border-radius: 4px;
    margin-bottom: 20px;
  }
}
.btn{
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: center;
  span{
    display: inline-block;
    height: 45px;
    padding: 9px 16px;
    cursor: pointer;
    font-size:18px;
    color: #ffffff;
    font-weight: 600;
    background: #46b8da;
    border-radius: 6px;
    border: 1px solid #46b8da;
    margin-right: 20px;
  }
}
</style>
