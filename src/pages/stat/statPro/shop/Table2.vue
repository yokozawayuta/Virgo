<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        {{ $t('$hotShop_table12') }}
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
    market: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      result: [],
      tableName: [],
      checked: []
    })

    function geneData() {
      const dataTmp = cloneDeep(props.data.list)
      if (dataTmp.length === 0) {
        return
      }
      dataTmp.forEach((item, index) => {
        const trendObj = {
          title: item.title,
          index: item.index,
          shop_title: item.info.shop_title,
          shop_url: item.info.shop_url,
          region: item.info.region,
          platform_shop_code: item.info.platform_shop_code,
          price: numFormat(item.total.price),
          sales: numFormat(item.total.sales / 1000),
          num: numFormat(item.total.num),
          sales_share: getShare(item.total.sales_share, '-'),
          num_share: getShare(item.total.num_share, '-'),
          hot_item_num: numFormat(item.hot_item_num),
          shop_noticeable: item.info.shop_noticeable,
          shop_noticed: item.info.shop_noticed,
          is_checked: false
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
          width: 60,
          fixed: true,
          prop: 'index'
        },
        {
          label: $t('$hotShop_table3'),
          width: 'auto',
          minWidth: 300,
          fixed: true,
          prop: 'shop',
          render(h, row) {
            return (
              <a
                href={row.shop_url}
                class="shop-hover-underline"
                target="_blank"
              >
                {row.shop_title}
              </a>
            )
          }
        },
        {
          label: $t('$hotShop_table6'),
          width: 100,
          prop: 'region'
        },
        {
          label: $t('$trend_index9'),
          width: 90,
          fitColumn: true,
          prop: 'price'
        },
        {
          label: $t('$hotShop_table14'),
          width: 130,
          fitColumn: true,
          prop: 'sales'
        },
        {
          label: $t('$hotShop_table15'),
          width: 100,
          fitColumn: true,
          prop: 'num'
        },
        {
          label: $t('$hotShop_table16'),
          width: 100,
          fitColumn: true,
          prop: 'sales_share'
        },
        {
          label: $t('$hotShop_table17'),
          width: 130,
          fitColumn: true,
          prop: 'num_share'
        },
        {
          width: 150,
          fixed: 'right',
          headerRender() {
            return (
              <div>
                <input
                  type="checkbox"
                  checked={state.checkedAll}
                  onChange={(e) =>
                    toggleRowAllSelection(e.currentTarget.checked)
                  }
                ></input>
                {$t('$hotShop_table19')}
              </div>
            )
          },
          render(h, row) {
            if (row.shop_noticed) {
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
            } else if (row.shop_noticeable) {
              return (
                <div style="display:flex; flex-flow: row nowrap;align-items:center; justify-content: center;">
                  <input
                    type="checkbox"
                    checked={row.is_checked}
                    onChange={(e) =>
                      toggleRowSelection(row, e.currentTarget.checked)
                    }
                  ></input>
                  {$t('$hotShop_table21')}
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
      ]

      if (!props.isTag && props.market !== 'amazontree') {
        state.tableName.splice(8, 0, {
          label: $t('$hotShop_table18'),
          width: 150,
          fitColumn: true,
          prop: 'hot_item_num'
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
        state.checkedAll = true
      } else {
        state.checkedAll = false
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
