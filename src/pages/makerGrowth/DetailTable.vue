<template>
  <ChartFrame :chartId="chartId" @download="emitDownload">
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      {{ $t('$growthLoss2') }}
    </template>
    <template #content>
      <div :id="chartId" v-if="!showNoData" class="table">
        <el-table
          :data="result"
          style="width: 100%"
          stripe
          :cell-style="top"
          ref="stickyTable"
        >
          <template #empty>
            <span class="textBlack">{{ $t('$noData') }} </span>
          </template>

          <el-table-column prop="rank" width="60" header-align="center">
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
              :prop="item.key"
              header-align="center"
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
                {{ numFormat(scoped.row.category_sales_before) }}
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
                {{ numFormat(scoped.row.category_sales_after) }}
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column :label="$t('$makerSales')" header-align="center">
            <el-table-column
              :label="$t('$range1')"
              width="100"
              header-align="center"
              prop="maker_sales_before"
              align="right"
            >
              <template #default="scoped">
                {{ numFormat(scoped.row.maker_sales_before) }}
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('$range2')"
              width="100"
              header-align="center"
              prop="maker_sales_after"
              align="right"
            >
              <template #default="scoped">
                {{ numFormat(scoped.row.maker_sales_after) }}
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column header-align="center">
            <template #header>
              <span>{{ $t('$growth') }}</span>
              <ToolTip :msg="$t('$growthTip')"></ToolTip>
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
                <span v-else-if="scoped.row.category_growth_rate === '-'">-</span>
                <span
                  v-else-if="scoped.row.category_growth_rate !== ''"
                  :class="
                    scoped.row.category_growth_rate * 1 > 0
                      ? 'up'
                      : scoped.row.category_growth_rate * 1 < 0
                      ? 'down'
                      : ''
                  "
                  >{{ numFormat(scoped.row.category_growth_rate, 2) + '%' }}</span
                >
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
                  v-if="scoped.row.maker_growth_rate === 'up'"
                />
                <q-icon
                  name="fas fa-arrow-down"
                  class="down"
                  v-else-if="scoped.row.maker_growth_rate === 'down'"
                />
                <q-icon
                  name="fas fa-arrow-down"
                  class="middle"
                  v-else-if="scoped.row.maker_growth_rate === 'middle'"
                />
                <span v-else-if="scoped.row.maker_growth_rate === '-'">-</span>
                <span
                  v-else-if="scoped.row.maker_growth_rate !== ''"
                  :class="
                    scoped.row.maker_growth_rate * 1 > 0
                      ? 'up'
                      : scoped.row.maker_growth_rate * 1 < 0
                      ? 'down'
                      : ''
                  "
                  >{{ numFormat(scoped.row.maker_growth_rate, 2) + '%' }}</span
                >
                <span v-else></span>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column :label="$t('$diagnostics')" header-align="center">
            <el-table-column
              :label="$t('$market2')"
              width="120"
              header-align="center"
              prop="judge"
              align="center"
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
                  </div>
                  <ToolTip :msg="$t('$chanceLossTip')"></ToolTip>
                </div>
              </template>

              <template #default="scoped">
                <span v-if="!isNaN(scoped.row.chance_loss)" class="bold">{{
                  numFormat(scoped.row.chance_loss)
                }}</span>
                <span v-else>{{ scoped.row.chance_loss }}</span>
              </template>
            </el-table-column>
          </el-table-column>

          <el-table-column :label="$t('$operation')" header-align="center" width="380">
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
                  !(['amazon', 'amazontree'].includes(market) && calculation === 'origin')
                "
              ></NormalBtn>
              <NormalBtn
                :label="
                  ['amazon', 'amazontree'].includes(market)
                    ? $t('$hotAsin')
                    : $t('$hotJan')
                "
                :disabled="
                  !(['all', 'jump'].includes(handleFlag(scoped.row)) && auth?.hasHotItem)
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
</template>

<script>
import { defineComponent, reactive, toRefs, onMounted, onUnmounted, ref } from 'vue'
import ChartFrame from 'src/components/ChartFrame'
import ToolTip from 'src/components/Tooltip'
import NormalBtn from 'src/components/NormalBtn'
import { numFormat } from 'src/util/numFormat.js'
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
    auth: {}
  },
  emits: ['search', 'jump', 'download'],
  setup(props, { emit }) {
    const state = reactive({
      chartId: 'growthLossDetailTable',
      showNoData: false
    })

    function emitSearch(cids, isParent) {
      emit('search', cids, isParent)
    }

    function jump(type, row) {
      let cid = ''
      if (props.market === 'amazon') {
        cid = '1'
        const oriCidArr = row.cid.split('_')
        for (let i = 0; i < oriCidArr.length - 1; i++) {
          cid += '/'
          cid += oriCidArr[i]
        }
        cid = cid + '_' + oriCidArr[oriCidArr.length - 1]
      } else {
        cid = row.level + '_' + row.cid
      }

      emit('jump', type, cid)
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

    const stickyTable = ref(null)
    function handleScroll(e) {
      const scrollTop = document.documentElement.scrollTop // 滑动的距离
      const heightTop = stickyTable.value.$parent.$parent.$el.offsetTop // 距离顶部高度

      const dom = document.getElementsByClassName('el-table__header-wrapper')[0]
      const height = dom.offsetHeight
      if (scrollTop >= (heightTop + height + 52)) { // 52 frame高度
        // 表头到达页面顶部固定表头
        // console.log('固定')
        dom.style.position = 'fixed'
        dom.style.zIndex = '500'
        dom.style.top = '0'
      } else {
        dom.style.position = ''
        dom.style.top = ''
        dom.style.zIndex = ''
      }
    }

    onMounted(() => {
      // 添加监听滚动条事件
      window.addEventListener('scroll', handleScroll, true)
    })
    onUnmounted(() => {
      // 移除（跳转页面后移除）
      window.removeEventListener('scroll', handleScroll, true)
    })
    return {
      ...toRefs(state),
      emitSearch,
      jump,
      emitDownload,
      getCids,
      handleFlag,
      numFormat,
      top,
      stickyTable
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
</style>
