<template>
  <ChartFrame :chartId="chartId" @download="emitDownload">
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      {{ $t('$grownthLoss2') }}
    </template>
    <template #content>
      <div :id="chartId" v-if="!showNoData" class="table">
        <el-table :data="result" style="width: 100%" stripe>
          <el-table-column prop="date" width="60" header-align="center">
            <template #header>
              <span>{{ $t('$noticeRankp1') }}</span>
              <br />
              <span>{{ $t('$noticeRankp2') }}</span>
              <ToolTip :msg="$t('$noticeRankTip')"></ToolTip>
            </template>
          </el-table-column>
          <el-table-column :label="$t('$category')" header-align="center">
            <el-table-column
              v-for="item in categoryColumns"
              :key="item.label"
              :label="item.label"
              header-align="center"
            />
          </el-table-column>
          <el-table-column :label="$t('$categorySales')" header-align="center">
            <el-table-column :label="$t('$range1')" width="100" header-align="center" />
            <el-table-column :label="$t('$range2')" width="100" header-align="center" />
          </el-table-column>
          <el-table-column :label="$t('$makerSales')" header-align="center">
            <el-table-column :label="$t('$range1')" width="100" header-align="center" />
            <el-table-column :label="$t('$range2')" width="100" header-align="center" />
          </el-table-column>
          <el-table-column header-align="center">
            <template #header>
              <span>{{ $t('$grownth') }}</span>
              <ToolTip :msg="$t('$grownthTip')"></ToolTip>
            </template>
            <el-table-column :label="$t('$market2')" width="100" header-align="center">
              <template #default>
                <q-icon name="fas fa-arrow-up" class="up" />
                <q-icon name="fas fa-arrow-down" class="down" />
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('$specification')"
              width="100"
              header-align="center"
            />
          </el-table-column>
          <el-table-column :label="$t('$diagnostics')" header-align="center">
            <el-table-column :label="$t('$market2')" width="100" header-align="center">
              <template #header>
                <span>{{ $t('$investmentp1') }}</span>
                <br />
                <span>{{ $t('$investmentp2') }}</span>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('$specification')"
              width="100"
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

          <el-table-column :label="$t('$operation')" header-align="center" width="360">
            <template #default="scoped">
              <NormalBtn
                :label="$t('$next')"
                :disabled="[1, 3].includes(scoped.row.flag)"
                @click="emitSearch(getCids(scoped.row), scoped.row.is_parent)"
              ></NormalBtn>

              <template v-if="showJump">
                <NormalBtn
                  :label="$t('$hotShop')"
                  :disabled="[2, 4].includes(scoped.row.flag)"
                  @click="jump('hotShop')"
                ></NormalBtn>
                <NormalBtn
                  :label="$t('$hotJan')"
                  :disabled="[2, 4].includes(scoped.row.flag)"
                  @click="jump('hotJan')"
                ></NormalBtn>
                <NormalBtn
                  :label="$t('$price')"
                  :disabled="[2, 4].includes(scoped.row.flag)"
                  @click="jump('price')"
                ></NormalBtn>
              </template>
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
        return []
      }
    },
    categoryColumns: {
      default() {
        return []
      }
    },
    showJump: {
      default() {
        return true
      }
    }
  },
  emits: ['search', 'jump', 'download'],
  setup(props, { emit }) {
    const state = reactive({
      chartId: 'grownthLossDetailTable',
      showNoData: false
    })

    function emitSearch(cids, isParent) {
      emit('search', cids, isParent)
    }

    function jump(type) {
      emit('jump', type)
    }
    function emitDownload(type) {
      emit('download', type)
    }

    function getCid(row) {
      const cids = []
      for (let i = 0; i < props.categoryColumns.length; i++) {
        if (row['lv' + props.categoryColumns[i].level + 'cid']) {
          cids.push(row['lv' + props.categoryColumns[i].level + 'cid'])
        }
      }
      return cids
    }
    return {
      ...toRefs(state),
      emitSearch,
      jump,
      emitDownload,
      getCid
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
  font-size: 13px;
}

.up {
  color: #37bc7b;
}
.down {
  color: #fb597b;
}
</style>
