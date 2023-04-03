<template>
  <div class="mainBox" v-loading="loading">
    <div  class="frame-title">
      <ConditionFrame icon="fas fa-sliders-h">
        <div class="conditon-header">
          <el-row>
            <el-col :span="3" style="min-width: 150px">
              <NStatSelect :title="$t('$stat_show_unit')" size="2" v-model="showType" :dataList="showList" Id="showListId"></NStatSelect>
            </el-col>
            <el-col :span="4" class="stat-rank" style="min-width: 150px">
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
            <span @click="getData('')">{{ $t('$stat_search') }}</span>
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
          <charts v-if='showcharts' :options='lineCompareOption'  height='660px' style='width: 100%;'></charts>
        </template>
      </ChartFrame>
      <ChartFrame :chartId="chartId" @resize="resize" @download="getData">
        <template #title>
          <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
          {{ $t('$stat_category_price_table') }}
        </template>
        <template #content>
          <NTable border :tableName="tableName" :tableData="tableData" class="janTable" :arraySpanMethod="arraySpanMethod"></NTable>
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
          <span v-for="(item, index) in keywordList" :key="index" class="keyList">{{ item }} <i class="fa fa-remove"></i></span>
        </div>
      </div>
    </n-dialog>
    <JanDialog ref="janRef"></JanDialog>
    <MakerDialog ref="makerRef" :markerObj="makerObj"></MakerDialog>
  </div>
</template>
<script>
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import ConditionFrame from 'src/components/ConditionFrame'
import NDialog from 'src/components/NDialog.vue'
import NStatSelect from 'src/components/NStatSelect'
import NTable from 'src/components/NTable'
import { reactive, ref, toRefs } from 'vue'
import { $t } from 'src/boot/i18n'
import { getTrendData } from 'src/api/stat/CategortPrice'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import JanDialog from 'src/components/JanDialog.vue'
import charts from 'src/components/charts.vue'
import MakerDialog from 'src/components/MakerDialog.vue'
import { numFormat } from 'src/util/numFormat'
import { statScatterOption } from 'src/util/echartsOption'
export default {
  name: 'AsinHotItem',
  components: { ConditionFrame, ResultFrame, ChartFrame, NTable, NStatSelect, NDialog, JanDialog, MakerDialog, charts },
  props: ['condition'],
  setup(prop, { emit }) {
    const route = useRouter()
    const state = reactive({
      makerObj: {},
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      lineCompareOption: null,
      showcharts: false,
      showType: 'sales',
      showList: [{ value: 'sales', label: $t('$stat_sale') }, { value: 'num', label: $t('$stat_sale_num') }],
      sortType: 'total',
      sortList: [{ value: 'first_month', label: $t('$stat_first_month') }, { value: 'last_month', label: $t('$stat_last_month') }, { value: 'total', label: $t('$stat_total') }],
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
      state.tableData = []
      getTrendData(formatter(downloadType)).then(res => {
        if (res.data.code === 20000) {
          getCharts(res.data.data.list)
          formatterData(res.data.data)
          formatterTableName(res.data.data.dates)
          if (state.keyword !== '') {
            if (state.keywordList.indexOf(state.keyword) < 0) {
              state.keywordList.push(state.keyword)
            }
            localStorage.setItem('keyWordList', JSON.stringify(state.keywordList))
          }
        } else {
          ElMessage.error(res.data.message)
        }
      })
    }
    const janRef = ref(null)
    const makerRef = ref(null)
    function formatterTableName(dates) {
      state.tableName = [
        {
          label: $t('$stat_rank'),
          width: 60,
          prop: 'index'
        },
        {
          label: $t('$stat_item_title'),
          width: 'auto',
          minWidth: 250,
          render(h, scope) {
            if (scope?.maker_title === $t('$stat_all')) {
              return (
                <div>
                  <span style="margin-left: 20px;" title={scope.title}>{scope.title?.length > 200 ? scope.title.substring(0, 200) : scope.title}</span>
                </div>
              )
            } else {
              return (
                <div style="display:flex;flex-flow: row nowarp; alige-item: flex-start;justify-content:flex-start;">
                  <img src={scope.item_img} width="60" height="60"/>
                  <span style="margin-left: 20px;" title={scope.title}>{scope.title?.length > 200 ? scope.title.substring(0, 200) : scope.title}</span>
                </div>
              )
            }
          }
        },
        {
          label: $t('$stat_maker'),
          width: 180,
          render(h, scope) {
            if (scope?.maker_title === $t('$stat_all')) {
              return (
                <div>
                  <span>{scope.maker_title}</span>
                </div>
              )
            } else {
              return (
                <div class="maker-table">
                  <span>{scope.maker_title}</span>
                  <span onClick={() => openDialog(scope) } class="btn-maker">{$t('$stat_update_maker')}</span>
                </div>
              )
            }
          }
        },
        {
          label: $t('$stat_brand'),
          width: 180,
          prop: 'brand_name',
          headerRender(h, scope) {
            return (
              <div>
                <span>{$t('$stat_brand')}</span>
                <Tooltip msg={$t('$stat_brand_tootip')}></Tooltip>
              </div>
            )
          }
        },
        {
          label: $t('$stat_ASIN'),
          width: 150,
          prop: 'asin',
          render(h, scope) {
            if (scope?.maker_title === $t('$stat_all')) {
              return (
                <div class="table-column">
                  <span>{state.showType === 'sales' ? $t('$stat_sales_price') : $t('$stat_sales_num_price')}</span>
                  <span>{$t('$stat_avg_price')}</span>
                  <span>{$t('$stat_sale_share')}</span>
                </div>
              )
            } else {
              return (
                <div><span>{scope.asin}</span></div>
              )
            }
          }
        },
        {
          label: $t('$stat_JAN'),
          width: 150,
          prop: 'jan',
          fitColumn: true,
          render(h, scope) {
            if (scope?.maker_title === $t('$stat_all')) {
              return (
                <div class="table-column">
                  <span>{state.showType === 'sales' ? $t('$stat_sales_price') : $t('$stat_sales_num_price')}</span>
                  <span>{$t('$stat_avg_price')}</span>
                  <span>{$t('$stat_sale_share')}</span>
                </div>
              )
            } else {
              return (
                <div><span onClick={() => { janRef.value.openDialog() }} style="color:#337ab7;cursor: pointer;">{scope.jan}</span></div>
              )
            }
          }
        },
        {
          label: $t('$stat_sale_first_month'),
          width: 120,
          prop: 'first_log_month'
        },
        {
          label: state.showType === 'sales' ? $t('$stat_jan_sales_table') : $t('$stat_jan_salesNum_table'),
          width: 320,
          children: getChildren(dates)
        }
      ]
    }
    function formatterData(data) {
      let arr = []
      if (data?.list?.length > 0) {
        arr = arr.concat(data?.list)
      }
      arr.forEach(item => {
        const obj = {
          index: item.index,
          item_img: item.info.item_img,
          title: item.title?.substring(0, 200),
          maker_title: item.info.maker_title,
          jan: item.info.jan,
          asin: item.info.asin,
          brand_name: item.info.brand_name,
          first_log_month: item.info.first_log_month
        }
        item.trend.push(item.total)
        item.trend.forEach((item, index) => {
          obj['date' + index] = item
        })
        state.tableData.push(obj)
      })
      const TotalArr = []
      TotalArr.push(data.total_data.top_sum, data.total_data.condition_sum, data.total_data.category_sum, data.total_data.category_sum_cut)
      TotalArr.forEach(item => {
        const obj = {
          index: item.index,
          item_img: '',
          title: item.title,
          brand_name: '',
          maker_title: $t('$stat_all'),
          jan: '',
          asin: '',
          first_log_month: ''
        }
        item.trend.push(item.total)
        item.trend.forEach((item, index) => {
          obj['date' + index] = item
        })
        state.tableData.push(obj)
      })
      console.log(state.tableData)
    }
    function getChildren(dates) {
      const arr = []
      dates.forEach((item, index) => {
        arr.push({
          width: 160,
          headerRender(h, scope) {
            return <div>{item.substring(0, 7).replace('-', '')}</div>
          },
          render(h, scope) {
            return (
              <div class="table-column">
                <span>{state.showType === 'sales' ? numFormat(scope['date' + index]?.sales) : numFormat(scope['date' + index]?.num)}</span>
                <span>{numFormat(scope['date' + index]?.price)}</span>
                <span>{state.showType === 'sales' ? numFormat(scope['date' + index]?.sales_share * 100, 2) + '%' : numFormat(scope['date' + index]?.num_share * 100, 2) + '%'}</span>
              </div>
            )
          }
        })
      })
      arr.push({
        label: $t('$stat_total'),
        width: 160,
        prop: 'date' + dates.length,
        render(h, scope) {
          return (
              <div class="table-column">
                <span>{state.showType === 'sales' ? numFormat(scope['date' + dates.length]?.sales) : numFormat(scope['date' + dates.length]?.num)}</span>
                <span>{numFormat(scope['date' + dates.length]?.price)}</span>
                <span>{state.showType === 'sales' ? numFormat(scope['date' + dates.length]?.sales_share * 100, 2) + '%' : numFormat(scope['date' + dates.length]?.num_share * 100, 2) + '%'}</span>
              </div>
          )
        }
      })
      return arr
    }
    function formatter(download) {
      return {
        market: state.market, // 市场
        product_type: 'ent',
        cid_path: prop.condition?.cid_path, // 类目id
        date_start: prop.condition?.date_start || '2022-08', // 开始日期
        date_end: prop.condition?.date_end || '2022-10', // 结束日期
        unique_shop_code: prop.condition?.unique_shop_code, // 店铺code
        shop_title: prop.condition?.shop_title, // 店铺code
        maker_title: prop.condition?.maker_title, // maker名称
        price_start: prop.condition?.price_start,
        price_end: prop.condition?.price_end,
        age: prop.condition?.age, // 年龄
        gender: prop.condition?.gender, // 性别
        rakuten_calculation: prop.condition?.calculation, // 算法
        segment_type: 'jan',
        show_type: state.showType,
        sort_type: state.sortType,
        item_keyword: state.keyword,
        dl_type: download // 下载方式
      }
    }
    getData()
    function arraySpanMethod({ row, column, rowIndex, columnIndex }) {
      if (columnIndex === 4) {
        if (rowIndex >= state.tableData.length - 4) {
          return [1, 3]
        }
      }
      if (columnIndex === 6 || columnIndex === 5) {
        if (rowIndex >= state.tableData.length - 4) {
          return [0, 0]
        }
      }
    }
    function getCharts(data) {
      const arr = []
      data.forEach(item => {
        const data = {
          name: item.info.item_title,
          value: state.showType === 'sales' ? [item.total.price, item.total.sales] : [item.total.price, item.total.num]
        }
        arr.push(data)
      })
      state.lineCompareOption = statScatterOption(arr)
      state.showcharts = true
    }
    function openDialog(marketObj) {
      console.log(marketObj)
      state.makerObj = marketObj
      makerRef.value.openDialog()
    }
    return {
      ...toRefs(state),
      ...toRefs(dialogObj),
      janRef,
      makerRef,
      getKeyWord,
      arraySpanMethod,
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
.keyList {
  display: block;
  background: #E6E6E6 ;
  border-radius: 6px;
  padding-left: 15px;
  margin-right:5px;
}
.janTable{
  max-height: 870px;
  overflow-y: auto;
}

</style>
