<template>
  <ChartFrame :chartId="chartId" @resize="resize">
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      {{ $t('$grownthLoss2') }}
    </template>
    <template #content>
      <div :id="chartId" v-if="!showNoData" class="table">
        <el-table :data="tableData" style="width: 100%">
          <el-table-column
            prop="date"
            :label="$t('$noticeRank')"
            width="60"
            header-align="center"
          >
            <template #header>
              <span>{{ $t('$noticeRankp1') }}</span>
              <br />
              <span>{{ $t('$noticeRankp2') }}</span>
              <ToolTip :msg="$t('$noticeRankTip')"></ToolTip>
            </template>
          </el-table-column>
          <el-table-column :label="$t('$category')" header-align="center">
            <el-table-column :label="$t('$notSet')" width="120" header-align="center" />
            <el-table-column :label="$t('$notSet')" width="120" header-align="center" />
            <el-table-column :label="$t('$notSet')" width="120" header-align="center" />
          </el-table-column>
          <el-table-column :label="$t('$categorySales')" header-align="center">
            <el-table-column :label="$t('$range1')" width="120" header-align="center" />
            <el-table-column :label="$t('$range2')" width="120" header-align="center" />
          </el-table-column>
          <el-table-column :label="$t('$makerSales')" header-align="center">
            <el-table-column :label="$t('$range1')" width="120" header-align="center" />
            <el-table-column :label="$t('$range2')" width="120" header-align="center" />
          </el-table-column>
          <el-table-column header-align="center">
            <template #header>
              <span>{{ $t('$grownth') }}</span>
              <ToolTip :msg="$t('$grownthTip')"></ToolTip>
            </template>
            <el-table-column :label="$t('$market2')" width="120" header-align="center" />
            <el-table-column
              :label="$t('$specification')"
              width="120"
              header-align="center"
            />
          </el-table-column>
          <el-table-column :label="$t('$diagnostics')" header-align="center">
            <el-table-column :label="$t('$market2')" width="120" header-align="center">
              <template #header>
                <span>{{ $t('$investmentp1') }}</span>
                <br />
                <span>{{ $t('$investmentp2') }}</span>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('$specification')"
              width="120"
              header-align="center"
            >
              <template #header>
                <div class="b-flex b-align-center">
                  <div>
                    <span>{{ $t('$chanceLossp1') }}</span>
                    <br />
                    <span>{{ $t('$chanceLossp2') }}</span>
                  </div>
                  <ToolTip :msg="$t('$chanceLossTip')"></ToolTip>
                </div>
              </template>
            </el-table-column>
          </el-table-column>

          <el-table-column :label="$t('$operation')" header-align="center">
            <template #default>
              <NormalBtn :label="$t('$next')"></NormalBtn>
              <NormalBtn :label="$t('$hotShop')"></NormalBtn>
              <NormalBtn :label="$t('$hotJan')"></NormalBtn>
              <NormalBtn :label="$t('$price')"></NormalBtn>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-else class="showNoData">{{ $t('$noData') }}</div>
    </template>
  </ChartFrame>
</template>

<script>
import { defineComponent, reactive, toRefs } from 'vue'
import ChartFrame from 'src/components/ChartFrame'
import ToolTip from 'src/components/Tooltip'
import NormalBtn from 'src/components/NormalBtn'
export default defineComponent({
  name: 'DetailTable',
  components: {
    ChartFrame,
    ToolTip,
    NormalBtn
  },
  props: {
    result: {
      default() {
        return [
          // {
          //   cid: 1,
          //   cname: 'aaa',
          //   diffSales: 10111
          // },
          // {
          //   cid: 2,
          //   cname: 'aaa1',
          //   diffSales: 9111
          // },
          // {
          //   cid: 3,
          //   cname: 'aaa2',
          //   diffSales: 711
          // },
          // {
          //   cid: 4,
          //   cname: 'aaa3',
          //   diffSales: 5
          // },
          // {
          //   cid: 5,
          //   cname: 'aaa4',
          //   diffSales: 2
          // },
          // {
          //   cid: 6,
          //   cname: 'aaa5',
          //   diffSales: 1
          // }
        ]
      }
    }
  },
  setup(props) {
    const state = reactive({
      chartId: 'grownthLossDetailTable',
      showNoData: false
    })
    const tableData = [
      {
        date: '2016',
        name: 'Tom',
        state: 'California',
        city: 'Los Angeles',
        address: 'No. 189, Grove St, Los Angeles',
        zip: 'CA 90036'
      },
      {
        date: '2016',
        name: 'Tom',
        state: 'California',
        city: 'Los Angeles',
        address: 'No. 189, Grove St, Los Angeles',
        zip: 'CA 90036'
      },
      {
        date: '2016',
        name: 'Tom',
        state: 'California',
        city: 'Los Angeles',
        address: 'No. 189, Grove St, Los Angeles',
        zip: 'CA 90036'
      },
      {
        date: '2016',
        name: 'Tom',
        state: 'California',
        city: 'Los Angeles',
        address: 'No. 189, Grove St, Los Angeles',
        zip: 'CA 90036'
      },
      {
        date: '2016',
        name: 'Tom',
        state: 'California',
        city: 'Los Angeles',
        address: 'No. 189, Grove St, Los Angeles',
        zip: 'CA 90036'
      },
      {
        date: '2016',
        name: 'Tom',
        state: 'California',
        city: 'Los Angeles',
        address: 'No. 189, Grove St, Los Angeles',
        zip: 'CA 90036'
      },
      {
        date: '2016',
        name: 'Tom',
        state: 'California',
        city: 'Los Angeles',
        address: 'No. 189, Grove St, Los Angeles',
        zip: 'CA 90036'
      }
    ]
    return {
      ...toRefs(state),
      tableData
    }
  }
})
</script>
<style lang="scss" scoped>
.showNoData {
  text-align: center;
  padding: 10px;
}
:deep(.table .q-btn) {
  border: 1px solid #cdcdcd;
  padding: 0px 5px 0px 5px;
  height: 27px;
  border-radius: 3px;
  margin-right: 2px;
}
</style>
