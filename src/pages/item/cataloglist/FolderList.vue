<template>
  <ResultFrame>
    <TableFrame @openDialog="openDialog" @showOrder="showOrder">
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        {{ $t('$amountItem') }}({{ resData.notice_item_count }}/{{
          resData.notice_item_limit
        }})
      </template>
      <template #content>
        <div class="table-content" v-loading="loading">
          <NTable
            :tableName="tableName"
            :tableData="tableData"
            :multipleSelect="true"
            border
            stripe
          ></NTable>
        </div>
        <div class="pagination-content">
          <el-pagination
            background
            layout="prev, pager, next"
            :total="totalNum"
            v-model:current-page="curPage"
            :pageSize="pageSize"
            class="b-justify-end q-mt-md"
          />
        </div>
      </template>
    </TableFrame>
  </ResultFrame>
  <el-dialog v-model="showDialog" title="要注意！" width="600px">
    <span>【</span>
    <span v-for="(item, index) in checkedName" :key="index">
      {{ item }}
      <span v-if="index != Object.keys(checked).length - 1">・</span>
    </span>
    <span>】</span>
    <span>フォルダを削除しますか？</span>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="showDialog = false">Cancel</el-button>
        <el-button type="primary" @click="delCatalog">OK</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script>
import { defineComponent, reactive, toRefs } from 'vue'
import ResultFrame from 'src/components/ResultFrame'
import TableFrame from 'src/pages/item/component/TableFrame'
import NTable from 'src/components/NTable.vue'
import { numFormat } from 'src/util/numFormat.js'
import { $t } from 'src/boot/i18n'
import { getSmallImg } from 'src/util/getSmallImg.js'
// eslint-disable-next-line
import {
  getItemFolderListFolder,
  deleteCatalog,
  orderCatalog
} from 'src/api/item.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { useRouter } from 'vue-router'

export default defineComponent({
  name: 'FolderList',
  components: {
    ResultFrame,
    TableFrame,
    NTable
  },
  props: {
    result: {
      default() {
        return []
      }
    },
    categoryColumns: {}
  },
  emits: [],
  setup(props, { emit }) {
    const route = useRouter()

    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      checked: [],
      checkedName: [],
      showDialog: false,
      isOrderStatus: false,
      tableName: [
        // image
        {
          label: $t('$itemImg'),
          width: 104,
          render(h, scope) {
            return h(
              <img
                src={getSmallImg(state.market, scope.item_image)}
                style="width:60px; height:auto;"
              />
            )
          }
        },
        {
          label: $t('$folderName'),
          width: 'auto',
          minWidth: 120,
          prop: 'catelog_title'
        },
        {
          label: $t('$amountItem'),
          width: 'auto',
          prop: 'item_count',
          fitColumn: true
        },
        {
          label: $t('$amountShop'),
          width: 'auto',
          minWidth: 98,
          prop: 'shop_count'
        },
        {
          label: $t('$price3'),
          width: 'auto',
          minWidth: 98,
          render(h, scope) {
            return h(<span>{numFormat(scope.avg_price)}</span>)
          }
        },
        // sales
        {
          label: $t('$lastSaleAll2'),
          children: [
            {
              label: $t('$7days'),
              fitColumn: true,
              children: [
                {
                  label: $t('$sales'),
                  width: 100,
                  fitColumn: true,
                  render(h, scope) {
                    return h(<span>{numFormat(scope.last_7_sales)}</span>)
                  }
                }
              ],
              width: 100
            },
            {
              label: $t('$14days'),
              children: [
                {
                  label: $t('$sales'),
                  children: [],
                  fixed: false,
                  width: 100,
                  fitColumn: true,
                  render(h, scope) {
                    return h(<span>{numFormat(scope.last_14_sales)}</span>)
                  }
                }
              ],
              fitColumn: true,
              width: 100
            },
            {
              label: $t('$30days'),
              children: [
                {
                  label: $t('$sales'),
                  width: 100,
                  fitColumn: true,
                  render(h, scope) {
                    return h(<span>{numFormat(scope.last_30_sales)}</span>)
                  }
                }
              ],
              fitColumn: true,
              width: 100
            }
          ]
        },
        // operation
        {
          label: $t('$operation'),
          width: 205,
          minWidth: 205,
          render(h, scope, $index) {
            return h(
              <div class="text-center aj_addBorderLeft">
                <a
                  title="商品一覧"
                  class="btn btn-warning"
                  href="/item/itemlist?catalogId=54802"
                >
                  商
                </a>{' '}
                <a
                  title="商品情勢"
                  class="btn btn-warning"
                  href="/item/trend?catalogId=54802"
                >
                  勢
                </a>{' '}
                <a
                  title="商品追跡"
                  class="btn btn-warning"
                  href="/item/track?catalogId=54802"
                >
                  追
                </a>
              </div>
            )
          }
        },
        // select
        {
          headerRender(h) {
            const vnode = h('div', [
              h('input', {
                type: 'checkbox',
                onChange(event) {
                  selectAllCheckBox(event.srcElement.checked)
                }
              }),
              h('span', $t('$choose'))
            ])
            return vnode
          },
          label: $t('$choose'),
          width: 111,
          minWidth: 111,
          render(h, scope) {
            const vnode = h('input', {
              type: 'checkbox',
              onChange(event) {
                selectEachCheckBox(
                  scope.catalog_id,
                  scope.catelog_title,
                  event.srcElement.checked
                )
              },
              value: scope.catalog_id,
              class: 'each-check'
            })
            return vnode
          }
        }
      ]
    })
    const showOrder = () => {
      state.isOrderStatus = !state.isOrderStatus
      // console.log(state.isOrderStatus)
      if (state.isOrderStatus) {
        state.tableName.unshift({
          label: '',
          width: 50,
          render(h, scope) {
            return h(
              <div>
                <div
                  class="move move-top-button"
                  catalog_id={scope.catalog_id}
                  title="先頭へ"
                  href="#"
                  style="background-image:url(button-group2.png)"
                  onClick={() => handleOrder()}
                ></div>
                <div
                  class="move move-up-button"
                  catalog_id={scope.catalog_id}
                  title="1つ上へ"
                  href="#"
                  style="background-image:url(button-group2.png)"
                  onClick={() => handleOrder()}
                ></div>
                <div
                  class="move move-bottom-button"
                  catalog_id={scope.catalog_id}
                  title="末尾へ"
                  href="#"
                  style="background-image:url(button-group2.png)"
                  onClick={() => handleOrder()}
                ></div>
                <div
                  class="move move-down-button"
                  catalog_id={scope.catalog_id}
                  title="1つ下へ"
                  href="#"
                  style="background-image:url(button-group2.png)"
                  onClick={() => handleOrder()}
                ></div>
              </div>
            )
          }
        })
      } else {
        state.tableName.shift()
      }
    }
    const handleOrder = () => {
      console.log('test')
      const params = {}
      orderCatalog(params)
    }
    const selectAllCheckBox = (checked) => {
      if (checked) {
        addAll()
      } else {
        delAll()
      }
    }
    const selectEachCheckBox = (id, name, checked) => {
      if (checked) {
        addChecked(id, name)
      } else {
        delChecked(id, name)
      }
    }
    const addAll = () => {
      state.checked = []
      state.checkedName = []
      for (const element of tableData.value) {
        state.checked.push(element?.catalog_id)
        state.checkedName.push(element?.catelog_title)
      }
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = true
      }
    }
    const delAll = () => {
      state.checked = []
      state.checkedName = []
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = false
      }
    }
    const addChecked = (id, name) => {
      state.checked.push(id)
      state.checkedName.push(name)
    }
    const delChecked = (id, name) => {
      const index = state.checked.indexOf(id)
      state.checked.splice(index, 1)
      const index2 = state.checkedName.indexOf(name)
      state.checkedName.splice(index2, 1)
    }
    const openDialog = () => {
      state.showDialog = true
    }
    const delCatalog = () => {
      const checkedArray = []
      for (const item of state.checked) {
        checkedArray.push(item)
      }
      const delParams = {
        market: state.market,
        catalog_ids: checkedArray,
        is_force: 1
      }
      deleteCatalog(delParams)
      state.showDialog = false
    }
    const word = route.currentRoute.value.query.catalogName
    const filterCatalogList = (data) => {
      if (word) {
        const result = data.filter((data) => data.catelog_title.includes(word))
        return result
      } else {
        return data
      }
    }
    const params = {
      market: 'rakuten',
      catalog_id: 0
    }
    const {
      loading,
      curPage,
      pageSize,
      result: tableData,
      totalNum,
      resData,
      queryData
    } = useMixPagination({
      step: 10,
      apiFunc: getItemFolderListFolder,
      resultFunc: filterCatalogList,
      params
    })
    return {
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      queryData,
      openDialog,
      delCatalog,
      showOrder,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped></style>
