<template>
  <ChartFrame :chartId="chartId" @download="emitDownload" :collapse="true">
    <template #title>
      <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
      {{ $t('$growthLoss2') }}
    </template>
    <template #content>
      <div :id="chartId" v-if="!showNoData" class="table">
        <el-table
          :key="Math.random()"
          :data="result"
          style="width: 100%"
          stripe
          :cell-style="top"
          v-stickyHeader
          v-fit-column
          v-stickyScroller
          :scrollbar-always-on="true"
        >
          <template #empty>
            <span class="textBlack">{{ $t('$noData') }}</span>
          </template>

          <el-table-column
            prop="rank"
            width="60"
            header-align="center"
            class-name="leave-alone"
          >
            <template #header>
              <span>{{ $t('$noticeRankp1') }}</span>
              <br />
              <span>{{ $t('$noticeRankp2') }}</span>
              <ToolTip
                :msg="
                  tab === 'maker' ? $t('$noticeRankTip') : $t('$noticeRankTip2')
                "
              ></ToolTip>
            </template>
          </el-table-column>
          <el-table-column :label="$t('$category')" header-align="center">
            <el-table-column
              v-for="item in categoryColumns"
              :key="item.label"
              :label="item.label"
              :prop="item.key"
              header-align="center"
              class-name="leave-alone"
            />
          </el-table-column>
          <el-table-column :label="$t('$categorySales')" header-align="center">
            <el-table-column
              :label="$t('$range1')"
              width="100"
              header-align="center"
              align="right"
            >
              <template #default="scoped">
                {{
                  scoped.row.category_sales_before !== ''
                    ? numFormat(scoped.row.category_sales_before / 1000)
                    : ''
                }}
              </template>
            </el-table-column>

            <el-table-column
              :label="$t('$range2')"
              width="100"
              header-align="center"
              prop="category_sales_after"
              align="right"
            >
              <template #default="scoped">
                {{
                  scoped.row.category_sales_after !== ''
                    ? numFormat(scoped.row.category_sales_after / 1000)
                    : ''
                }}
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column
            :label="tab === 'maker' ? $t('$makerSales') : $t('$shopSales')"
            header-align="center"
          >
            <el-table-column
              :label="$t('$range1')"
              width="100"
              header-align="center"
              align="right"
            >
              <template #default="scoped">
                {{
                  scoped.row.sales_before !== ''
                    ? numFormat(scoped.row.sales_before / 1000)
                    : ''
                }}
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('$range2')"
              width="100"
              header-align="center"
              prop="sales_after"
              align="right"
            >
              <template #default="scoped">
                {{
                  scoped.row.sales_after !== ''
                    ? numFormat(scoped.row.sales_after / 1000)
                    : ''
                }}
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column header-align="center">
            <template #header>
              <span>{{ $t('$growth') }}</span>
              <ToolTip
                :msg="tab === 'maker' ? $t('$growthTip') : $t('$growthTip2')"
              ></ToolTip>
            </template>
            <el-table-column
              :label="$t('$market2')"
              width="100"
              header-align="center"
              align="right"
            >
              <template #default="scoped">
                <q-icon
                  name="fas fa-arrow-up"
                  class="up"
                  v-if="scoped.row.category_growth_rate === 'up'"
                />
                <q-icon
                  name="fas fa-arrow-down"
                  class="down"
                  v-else-if="scoped.row.category_growth_rate === 'down'"
                />
                <q-icon
                  name="fas fa-arrow-down"
                  class="middle"
                  v-else-if="scoped.row.category_growth_rate === 'middle'"
                />
                <span v-else-if="scoped.row.category_growth_rate === '-'">
                  -
                </span>
                <span
                  v-else-if="scoped.row.category_growth_rate !== ''"
                  :class="
                    scoped.row.category_growth_rate * 1 > 0
                      ? 'up'
                      : scoped.row.category_growth_rate * 1 < 0
                      ? 'down'
                      : ''
                  "
                >
                  {{
                    (scoped.row.category_growth_rate * 1 > 0 ? '+' : '') +
                    numFormat(scoped.row.category_growth_rate, 2) +
                    '%'
                  }}
                </span>
                <span v-else></span>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('$specification')"
              width="100"
              header-align="center"
              align="right"
            >
              <template #default="scoped">
                <q-icon
                  name="fas fa-arrow-up"
                  class="up"
                  v-if="scoped.row.growth_rate === 'up'"
                />
                <q-icon
                  name="fas fa-arrow-down"
                  class="down"
                  v-else-if="scoped.row.growth_rate === 'down'"
                />
                <q-icon
                  name="fas fa-arrow-down"
                  class="middle"
                  v-else-if="scoped.row.growth_rate === 'middle'"
                />
                <span v-else-if="scoped.row.growth_rate === '-'">-</span>
                <span
                  v-else-if="scoped.row.growth_rate !== ''"
                  :class="
                    scoped.row.growth_rate * 1 > 0
                      ? 'up'
                      : scoped.row.growth_rate * 1 < 0
                      ? 'down'
                      : ''
                  "
                >
                  {{
                    (scoped.row.growth_rate * 1 > 0 ? '+' : '') +
                    numFormat(scoped.row.growth_rate, 2) +
                    '%'
                  }}
                </span>
                <span v-else></span>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column :label="$t('$diagnostics')" header-align="center">
            <template #header>
              <span>{{ $t('$diagnostics') }}</span>
              <ToolTip
                :msg="$t('$chanceLossTip')"
                @click="dialogVisible = true"
              ></ToolTip>
            </template>
            <el-table-column
              :label="$t('$market2')"
              width="120"
              header-align="center"
              prop="judge"
              align="center"
              class-name="leave-alone"
            >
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
              align="right"
              class-name=""
            >
              <template #header>
                <div class="b-flex b-align-center">
                  <div>
                    <span>{{ $t('$chanceLossp1') }}</span>
                    <br />
                    <span>{{ $t('$chanceLossp2') }}</span>
                    <ToolTip :msg="$t('$chanceLossTip2')"></ToolTip>
                  </div>
                </div>
              </template>

              <template #default="scoped">
                <span v-if="!isNaN(scoped.row.chance_loss)" class="bold">
                  {{
                    scoped.row.chance_loss !== ''
                      ? numFormat(scoped.row.chance_loss / 1000)
                      : ''
                  }}
                </span>
                <span v-else>{{ scoped.row.chance_loss }}</span>
              </template>
            </el-table-column>
          </el-table-column>

          <el-table-column
            :label="$t('$operation')"
            header-align="center"
            width="380"
            class-name="leave-alone"
          >
            <template #default="scoped">
              <NormalBtn
                :label="$t('$next')"
                :disabled="!['all', 'next'].includes(handleFlag(scoped.row))"
                @click="emitSearch(getCids(scoped.row), scoped.row.is_parent)"
              ></NormalBtn>

              <NormalBtn
                :label="$t('$hotShop')"
                :disabled="
                  !(
                    ['all', 'jump'].includes(handleFlag(scoped.row)) &&
                    auth?.hasShopSearch
                  )
                "
                @click="jump('hotShop', scoped.row)"
                v-if="
                  !(
                    ['amazon', 'amazontree'].includes(market) &&
                    calculation === 'v1'
                  )
                "
              ></NormalBtn>
              <NormalBtn
                :label="
                  ['amazon', 'amazontree'].includes(market)
                    ? $t('$hotAsin')
                    : $t('$hotJan')
                "
                :disabled="
                  !(
                    ['all', 'jump'].includes(handleFlag(scoped.row)) &&
                    auth?.hasHotItem
                  )
                "
                @click="jump('hotJan', scoped.row)"
              ></NormalBtn>
              <NormalBtn
                :label="$t('$price')"
                :disabled="
                  !(
                    ['all', 'jump'].includes(handleFlag(scoped.row)) &&
                    auth?.hasAttributePrice
                  )
                "
                @click="jump('price', scoped.row)"
              ></NormalBtn>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-else class="showNoData">{{ $t('$noData') }}</div>
    </template>
  </ChartFrame>

  <el-dialog-v2
    v-model="dialogVisible"
    width="800px"
    :show-close="true"
    align-center
    modal-class="nint-dialog"
  >
    <template #header>
      <span>{{ $t('$chanceLossTipTableTitle') }}</span>
    </template>
    <p class="black">{{ $t('$chanceLossTipTableText') }}</p>
    <table class="chanceLossTip" cellpadding="0" cellspacing="0">
      <tr>
        <td class="col1 bold center bgGrey">
          {{ $t('$chanceLossTipTableTh1') }}
        </td>
        <td class="col2 bold center bgGrey">
          {{ $t('$chanceLossTipTableTh2') }}
        </td>
        <td class="col3 bold center bgGrey">
          {{ $t('$chanceLossTipTableTh3') }}
        </td>
        <td class="col4 bold center bgGrey">
          {{ $t('$chanceLossTipTableTh4') }}
        </td>
      </tr>

      <tr>
        <td rowspan="4" class="col1 bold">
          {{ $t('$chanceLossTipTableTd11') }}
        </td>
        <td class="center col2 bold">
          {{
            tab === 'maker'
              ? $t('$chanceLossTipTableTd12')
              : $t('$chanceLossTipTableTd122')
          }}
        </td>
        <td class="col3">
          {{
            tab === 'maker'
              ? $t('$chanceLossTipTableTd13')
              : $t('$chanceLossTipTableTd132')
          }}
        </td>
        <td class="center col4">{{ $t('$chanceLossTipTableTd14') }}</td>
      </tr>
      <tr>
        <td class="center col2 bold">{{ $t('$chanceLossTipTableTd22') }}</td>
        <td class="col3">
          {{
            tab === 'maker'
              ? $t('$chanceLossTipTableTd23')
              : $t('$chanceLossTipTableTd232')
          }}
        </td>
        <td class="center col4">{{ $t('$chanceLossTipTableTd24') }}</td>
      </tr>
      <tr>
        <td class="center col2 bold">{{ $t('$chanceLossTipTableTd32') }}</td>
        <td class="col3">{{ $t('$chanceLossTipTableTd33') }}</td>
        <td class="center col4">{{ $t('$chanceLossTipTableTd34') }}</td>
      </tr>
      <tr>
        <td class="center col2 bold">{{ $t('$chanceLossTipTableTd42') }}</td>
        <td class="col3">
          {{
            tab === 'maker'
              ? $t('$chanceLossTipTableTd43')
              : $t('$chanceLossTipTableTd432')
          }}
        </td>
        <td class="center col4">{{ $t('$chanceLossTipTableTd44') }}</td>
      </tr>

      <tr>
        <td rowspan="3" class="col1 bold">
          {{ $t('$chanceLossTipTableTd51') }}
        </td>
        <td class="col2 center bold top">
          {{ $t('$chanceLossTipTableTd52') }}
        </td>
        <td class="col3">{{ $t('$chanceLossTipTableTd53') }}</td>
        <td rowspan="3" class="center col4">
          {{ $t('$chanceLossTipTableTd54') }}
        </td>
      </tr>

      <tr>
        <td class="col2 center bold">{{ $t('$chanceLossTipTableTd62') }}</td>
        <td class="col3">
          {{
            tab === 'maker'
              ? $t('$chanceLossTipTableTd63')
              : $t('$chanceLossTipTableTd632')
          }}
        </td>
      </tr>
      <tr>
        <td class="col2 center bold">{{ $t('$chanceLossTipTableTd72') }}</td>
        <td class="col3">
          {{
            tab === 'maker'
              ? $t('$chanceLossTipTableTd73')
              : $t('$chanceLossTipTableTd732')
          }}
        </td>
      </tr>
    </table>
  </el-dialog-v2>
</template>

<script>
import { defineComponent, reactive, toRefs } from 'vue'

import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NormalBtn from 'src/components/NormalBtn'
import ToolTip from 'src/components/Tooltip'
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
    market: {},
    calculation: {},
    auth: {},
    tab: {}
  },
  emits: ['search', 'jump', 'download'],
  setup(props, { emit }) {
    const state = reactive({
      chartId: 'growthLossDetailTable',
      showNoData: false,
      dialogVisible: false
    })

    function emitSearch(cids, isParent) {
      emit('search', cids, isParent)
    }

    function jump(type, row) {
      const cid = row.cid_path
      let cidStr = ''
      if (props.market === 'amazon') {
        cidStr = '1'
        const oriCidArr = cid.split('_')
        for (let i = 0; i < oriCidArr.length - 1; i++) {
          cidStr += '/'
          cidStr += oriCidArr[i]
        }
        cidStr = cidStr + '_' + oriCidArr[oriCidArr.length - 1]
      } else {
        cidStr = cid
      }

      emit('jump', type, cidStr)
    }
    function emitDownload(type) {
      emit('download', type)
    }

    function getCids(row) {
      const cids = []
      for (let i = 0; i < props.categoryColumns.length; i++) {
        if (row['lv' + props.categoryColumns[i].level + 'cid']) {
          cids.push(row['lv' + props.categoryColumns[i].level + 'cid'])
        }
      }
      return cids
    }

    // 都可以点 all
    // 都不可以点 none
    // 仅跳转可点 jump
    // 仅下层可点 next
    function handleFlag(item) {
      const flag = item.flag * 1
      const isParent = item.is_parent * 1
      if (flag === 1 && isParent === 1) {
        return 'all'
      } else if (flag === 1 && isParent === 0) {
        return 'jump'
      } else if ((flag === 2 || flag === 3) && isParent === 1) {
        return 'next'
      } else {
        return 'none'
      }
    }

    function top({ row, column, rowIndex, columnIndex }) {
      let index = 0
      if (props.categoryColumns.length === 2) {
        index = 10
      } else {
        index = 11
      }
      if (row.top3 && columnIndex === index) {
        return {
          background: '#accd44'
        }
      }
    }

    return {
      ...toRefs(state),
      emitSearch,
      jump,
      emitDownload,
      getCids,
      handleFlag,
      numFormat,
      top
    }
  }
})
</script>
<style lang="scss" scoped>
.showNoData {
  padding: 10px;
  text-align: center;
}

:deep(.table .q-btn) {
  border: 1px solid #cdcdcd;
  border-radius: 3px;
  font-size: 13px;
  height: 27px;
  margin-right: 2px;
  padding: 0 5px;
}

.up {
  color: #37bc7b;
}

.down {
  color: #fb597b;
}

.middle {
  color: black;
  transform: rotate(-90deg);
}

.textBlack {
  color: black;
}

.bold {
  font-weight: 900;
}

.chanceLossTip {
  border-collapse: collapse;
  color: black;

  td {
    border: 1px solid #7f7f7f;
    padding: 5px;
  }

  .center {
    text-align: center;
  }

  .col1 {
    width: 160px;
  }

  .col2 {
    width: 125px;
  }

  .col3 {
    width: 400px;
  }

  .col4 {
    width: 82px;
  }

  .bold {
    font-weight: 900;
  }

  .top {
    background: #accd44;
  }

  .bgGrey {
    background: #f1f1f1;
  }
}

.black {
  color: black;
}
:deep(.el-table .el-scrollbar .is-horizontal .el-scrollbar__thumb) {
  // background: #116bdb;
  opacity: 0.3;
  height: 80%;
}
:deep(.el-table .el-scrollbar .is-horizontal) {
  height: 10px;
}
</style>
