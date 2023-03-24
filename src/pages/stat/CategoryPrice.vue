<template>
  <div class="mainBox" v-loading="loading">
    <ConditionFrame icon="fas fa-sliders-h" class="frame-title">
      <el-row>
        <el-col :span="4">
          <div class="search-condition">
            <span class="title">{{ $t('$stat_min') }}</span>
            <el-input v-model="priceStart"></el-input>
            <span class="title">{{ $t('$stat_max') }}</span>
            <el-input v-model="priceEnd"></el-input>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="search-condition">
            <span class="title">{{$t('$stat_maker_num')}}</span>
            <select size="4" class="select" name="makerAmount">
              <option v-for="index of 20" :value="index" :key="index">{{ index }}</option>
            </select>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="search-condition">{{$t('$stat_show_unit')}}</div>
        </el-col>
        <el-col :span="4">
          <div class="search-condition">{{$t('$stat_cut_way')}}</div>
        </el-col>
        <el-col :span="4">
          <div class="search-condition">{{$t('$stat_cut_num')}}</div>
        </el-col>
        <el-col :span="4">
          <div class="search-condition">
            <span class="title">{{ $t('$stat_money_scope') }}</span>
            <el-input v-model="priceStart"></el-input>
            <span class="title">{{ $t('$stat_statistics_value') }}</span>
          </div>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="4">
          <div class="search-condition">{{ $t('$stat_other') }}</div>
        </el-col>
      </el-row>
      <div class="btn">
        <span>{{$t('$stat_reset')}}</span>
        <span>{{ $t('$stat_search_data') }}</span>
      </div>
    </ConditionFrame>
    <ResultFrame>
      <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
        <template #title>
          <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
          {{ $t('$stat_shopPrice') }}
        </template>
        <template #content>
          <div :id="chartId" style="height: 400px" v-if="!showNoData"></div>
          <div v-else class="showNoData">{{ $t('$noData') }}</div>
        </template>
      </ChartFrame>
      <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
        <template #title>
          <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
          {{ $t('$stat_category_price_table') }}
        </template>
        <template #content>
          <NTable border :tableName="tableName" :tableData="tableData"></NTable>
        </template>
      </ChartFrame>
    </ResultFrame>
  </div>
</template>
<script>
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import ConditionFrame from 'src/components/ConditionFrame'
import NTable from 'src/components/NTable'
import { reactive, toRefs } from 'vue'
import { ElMessage } from 'element-plus'
import { getDefaultMaxPrice } from 'src/api/stat/CategortPrice.js'
export default {
  components: { ConditionFrame, ResultFrame, ChartFrame, NTable },
  name: 'CategoryPrice',
  setup() {
    const state = reactive({
      tableName: [],
      tableData: [],
      priceStart: 0,
      priceEnd: '',
      defaultPrice: '',
      makerNum: 10,
      showType: 'sales',
      differNum: 10,
      differPrice: '',
      otherPrice: 0,
      otherMaker: 0
    })
    function getDefault() {
      getDefaultMaxPrice().then(res => {
        if (res.data.code === 20000) {
          state.defaultPrice = res.data.data.max_price * 1
          state.priceEnd = res.data.data.max_price * 1
        } else {
          ElMessage.error(res.data.message)
        }
      })
    }
    getDefault()
    return {
      ...toRefs(state)
    }
  }
}
</script>
<style scoped lang="scss">
.mainBox {
  margin-top:  -20px ;
  :deep(.main){
    margin: 15px;
    width: calc(100% - 30px);
    padding: 45px 15px 15px 15px;
  }
}
.frame-title{
  padding: 30px 0 0 0;
}
.el-col {
  padding:0 15px;
  font-size:12px;
}
.search-condition{
  height: 150px;
  text-align: center;
  .title{
    margin: 4px 0;
    color: rgba(0, 0, 0, 0.4);
    font-size: 12px;
    font-weight: 700;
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
.btn{
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: center;
  span{
    display: inline-block;
    height: 45px;
    padding: 10px 16px;
    cursor: pointer;
    font-size:18px;
    color: black;
    background: #ffffff;
    border-radius: 6px;
  }
  span:first-child{
    border: 1px solid #46b8da;
    margin-right: 20px;
  }
  span:last-child{
    background: #46b8da;
    color: #ffffff;
  }

}
</style>
