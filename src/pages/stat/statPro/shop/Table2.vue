<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{
          $t('$hotShop_table12') +
          (showType === 'sales'
            ? $t('$hotShop_table26')
            : showType === 's_item_count'
            ? $t('$sku_order')
            : $t('$hotShop_table27'))
        }}
      </template>
      <template #btns>
        <NButton
          colorType="white"
          class="q-mr-xs"
          @click="emitDownload('xls')"
          v-if="!getAllAuthPro('CsvDownloadForbidden')"
        >
          <q-icon name="fas fa-download"></q-icon>
          XLS DL
        </NButton>
        <NButton
          colorType="white"
          class="q-mr-xs"
          @click="emitDownload('csv')"
          v-if="!getAllAuthPro('CsvDownloadForbidden')"
        >
          <q-icon name="fas fa-download"></q-icon>
          CSV DL
        </NButton>
        <AddShopDialog
          label="追跡"
          :checked="checked"
          @addSuccess="emitRefresh"
          class="addBtn"
          iconLeft="fas fa-plus-circle"
        ></AddShopDialog>
      </template>
      <template #content>
        <NTable
          :tableName="tableName"
          :tableData="result"
          :header-cell-style="{ background: '#f5f7fa' }"
          border
        >
          <template #empty>
            <div style="color: #000">
              {{ $t('$scale_table9') }}
            </div>
          </template>
        </NTable>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, nextTick } from 'vue'
import { useRoute } from 'vue-router'

import { ElCheckbox } from 'element-plus'
import { cloneDeep } from 'lodash'

import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import store from 'src/store/index.js'
import { isAmazonSelfShop } from 'src/util'
import { numFormat, getShare } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NButton from 'src/components/NButton'
import NTable from 'src/components/NTable'
import Tooltip from 'src/components/Tooltip'

import AddShopDialog from '../../component/addShopDialog'
export default {
  name: 'Table1',
  components: {
    ChartFrame,
    NTable,
    NButton,
    AddShopDialog
  },
  props: {
    data: {},
    isSimple: {},
    isTag: {},
    market: {},
    showType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      result: [],
      tableName: [],
      checked: [],
      pageTotal: 0
    })

    function geneData() {
      const dataTmp = cloneDeep(props.data.list)
      if (!dataTmp || dataTmp.length === 0) {
        return
      }
      state.pageTotal = 0
      dataTmp.forEach((item, index) => {
        const trendObj = {
          title: item.title,
          index: item.index,
          shop_title: item.info.shop_title,
          shop_url: item.info.shop_url,
          region: item.info.region,
          platform_shop_code: item.info.platform_shop_code,
          price: numFormat(item.price),
          sales: numFormat(item.sales / 1000),
          num: numFormat(item.num),
          s_item_count: numFormat(item.s_item_count),
          sales_share: getShare(item.sales_share, '-'),
          num_share: getShare(item.num_share, '-'),
          s_item_count_share: getShare(item.s_item_count_share, '-'),
          hot_item_num: numFormat(item.hot_item_num),
          shop_noticeable: item.info.shop_noticeable,
          shop_noticed: item.info.shop_noticed,
          is_checked: false
        }
        if (item.info.shop_noticeable > 0 && item.info.shop_noticed < 1) {
          state.pageTotal++
        }
        state.result.push(trendObj)
      })
    }

    nextTick(() => {
      state.tableName = [
        {
          label: props.isSimple
            ? $t('$hotShop_table2')
            : $t('$hotShop_table13'),
          minWidth: 30,
          prop: 'index'
        },
        {
          label: $t('$hotShop_table3'),
          minWidth: 200,
          prop: 'shop',
          render(h, row) {
            return (
              <a
                href={row.shop_url}
                class="shop-hover-underline"
                target="_blank"
                v-html={row.shop_title}
              ></a>
            )
          }
        },
        {
          label: $t('$hotShop_table6'),
          minWidth: 40,
          prop: 'region'
        },
        {
          label: $t('$trend_index9'),
          minWidth: 60,
          fitColumn: true,
          align: 'right',
          prop: 'price'
        },
        {
          label: $t('$hotShop_table14'),
          headerRender() {
            return (
              <div>
                <span>{$t('$hotShop_table14P1')}</span>
                <br />
                <span>{$t('$hotShop_table14P2')}</span>
              </div>
            )
          },
          minWidth: 80,
          align: 'right',
          fitColumn: true,
          prop: 'sales'
        },
        {
          label: $t('$hotShop_table15'),
          headerRender() {
            return (
              <div>
                <span>{$t('$hotShop_table15P1')}</span>
                <br />
                <span>{$t('$hotShop_table15P2')}</span>
              </div>
            )
          },
          minWidth: 80,
          align: 'right',
          fitColumn: true,
          prop: 'num'
        },

        {
          label: $t('$hotShop_table16'),
          headerRender() {
            return (
              <div>
                <span>{$t('$hotShop_table16P1')}</span>
                <br />
                <span>{$t('$hotShop_table16P2')}</span>
              </div>
            )
          },
          minWidth: 80,
          align: 'right',
          fitColumn: true,
          prop: 'sales_share'
        },
        {
          label: $t('$hotShop_table17'),
          headerRender() {
            return (
              <div>
                <span>{$t('$hotShop_table17P1')}</span>
                <br />
                <span>{$t('$hotShop_table17P2')}</span>
              </div>
            )
          },
          minWidth: 80,
          align: 'right',
          fitColumn: true,
          prop: 'num_share'
        },

        {
          width: 120,
          fitColumn: true,
          headerRender() {
            return (
              <div>
                <input
                  type="checkbox"
                  id="checkboxAll"
                  class="all-check"
                  onChange={(e) =>
                    toggleRowAllSelection(e.currentTarget.checked)
                  }
                ></input>
                <label for="checkboxAll">{$t('$hotShop_table19')}</label>
              </div>
            )
          },
          render(h, row) {
            if (isAmazonSelfShop(row.platform_shop_code)) {
              // 是否是amazon自营
              return <div></div>
            } else {
              if (row.shop_noticed) {
                // 已追击
                return (
                  <div>
                    <span
                      class="shop-hover-underline"
                      onClick={() => jumpToShopList(row.platform_shop_code)}
                    >
                      {$t('$hotShop_table20')}
                    </span>
                  </div>
                )
              } else {
                // 未追击
                if (row.shop_noticeable) {
                  // 可追击
                  return (
                    <div style="display:flex; flex-flow: row nowrap;align-items:center; justify-content: center;">
                      <input
                        type="checkbox"
                        id={'checkbox' + row.index}
                        checked={row.is_checked}
                        onChange={(e) =>
                          toggleRowSelection(row, e.currentTarget.checked)
                        }
                      ></input>
                      <label for={'checkbox' + row.index}>
                        {$t('$hotShop_table21')}
                      </label>
                    </div>
                  )
                } else {
                  return (
                    <div style="display:flex;align-items: center;justify-content: center;">
                      <ElCheckbox disabled>{$t('$hotShop_table21')}</ElCheckbox>
                      <Tooltip msg={$t('$hotShop_table22')}></Tooltip>
                    </div>
                  )
                }
              }
            }
          }
        }
      ]

      if (!props.isTag && props.market !== 'amazontree') {
        state.tableName.splice(8, 0, {
          label: $t('$hotShop_table18'),
          headerRender() {
            return (
              <div>
                <span>{$t('$hotShop_table18P1')}</span>
                <br />
                <span>{$t('$hotShop_table18P2')}</span>
              </div>
            )
          },
          align: 'right',
          width: 100,
          fitColumn: true,
          prop: 'hot_item_num'
        })
      }

      if (props.showType === 's_item_count') {
        state.tableName.splice(6, 0, {
          headerRender() {
            return (
              <div>
                <span>{$t('$sku')}</span>
                <br />
                <span>({$t('$sku_unit')})</span>
              </div>
            )
          },
          minWidth: 80,
          align: 'right',
          fitColumn: true,
          prop: 's_item_count'
        })
        state.tableName.splice(9, 0, {
          headerRender() {
            return (
              <div>
                <span>{$t('$sku')}</span>
                <br />
                <span>{$t('$hotShop_table16P2')}</span>
              </div>
            )
          },
          minWidth: 80,
          align: 'right',
          fitColumn: true,
          prop: 's_item_count_share'
        })
      }

      geneData()
    })

    function toggleRowSelection(row, value) {
      if (value) {
        row.is_checked = true
        if (
          !state.checked.some(
            (e) => e.platform_shop_code === row.platform_shop_code
          )
        ) {
          state.checked.push(row)
        }
      } else {
        row.is_checked = false
        if (
          state.checked.some(
            (e) => e.platform_shop_code === row.platform_shop_code
          )
        ) {
          const index = state.checked.findIndex(
            (e) => e.platform_shop_code === row.platform_shop_code
          )
          state.checked.splice(index, 1)
        }
      }
      if (state.checked.length === state.pageTotal) {
        const el2 = document.getElementsByClassName('all-check')
        for (const element2 of el2) {
          element2.checked = true
        }
      } else {
        const el2 = document.getElementsByClassName('all-check')
        for (const element2 of el2) {
          element2.checked = false
        }
      }
    }

    function toggleRowAllSelection(value) {
      if (value) {
        state.result.forEach((item) => {
          item.is_checked = true
          if (
            item.shop_noticeable &&
            !item.shop_noticed &&
            !state.checked.some(
              (e) => e.platform_shop_code === item.platform_shop_code
            )
          ) {
            state.checked.push(item)
          }
        })
      } else {
        state.result.forEach((item) => {
          item.is_checked = false
        })
        state.checked = []
      }
    }

    function jumpToShopList(platFormShopCode) {
      const params = {
        Cpage: route.query?.Cpage || 'rakuten',
        platform_shop_code: encodeURIComponent(platFormShopCode)
      }
      router.push({ name: 'shopList', query: params })
    }

    function emitDownload(type) {
      emit('download', type)
    }

    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }

    function emitRefresh() {
      emit('refresh')
    }
    return {
      ...toRefs(state),
      emitDownload,
      getAllAuthPro,
      emitRefresh
    }
  }
}
</script>
<style lang="scss" scoped>
:deep(.q-btn) {
  border-radius: 5px;
  margin-right: 5px;
}
</style>
