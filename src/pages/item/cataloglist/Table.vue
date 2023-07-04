<template>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      @download="emitDownload"
      :collapse="false"
    >
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        {{ $t('$amountItem') }}
        <el-tooltip
          class="box-item"
          content="現在追跡中/追跡上限"
          placement="bottom"
          effect="light"
          :offset="1"
        >
          ({{ count }}/{{ limit }})
        </el-tooltip>
      </template>
      <template #btns>
        <span class="q-mr-xs">
          <NButton
            colorType="white"
            @click.stop="showOrder()"
            class="btn"
            :class="{ active: isActive }"
          >
            {{ $t('$sort') }}
          </NButton>
        </span>
        <span class="q-mr-md">
          <NButton colorType="white" @click.stop="openDialog()">
            {{ $t('$delete3') }}
          </NButton>
        </span>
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
    </ChartFrame>
  </ResultFrame>
  <ItemDeleteCatalogDialog
    :checked="checked"
    :checkedName="checkedName"
    @reset="clearAllCheckbox"
  />
</template>

<script>
import {
  defineComponent,
  reactive,
  toRefs,
  watch,
  inject,
  computed
  // nextTick
} from 'vue'
import { useRouter, useRoute } from 'vue-router'

// import dayjs from 'dayjs'
import { ElMessage, ElTooltip } from 'element-plus'

import {
  // getItemList,
  getCatalogList,
  orderCatalog,
  RESPONSE_CODE_SUCCESS
} from 'src/api/item.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { getSmallImg, useMixPagination, numFormat } from 'src/util/'

import { ChartFrame, NButton, NTable, ResultFrame } from 'src/components/'
import {
  ItemDeleteCatalogDialog,
  ItemRenameCatalog
} from 'src/components/pages/item/'

export default defineComponent({
  name: 'CatalogListTable',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NButton,
    ItemDeleteCatalogDialog
  },
  emits: ['emitDownload'],
  injects: ['showDialog', 'refresh'],
  setup(_, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const emitDownload = (type) => {
      emit('download', type)
    }
    const resize = () => {
      //
    }
    const state = reactive({
      chartId: 'catalog',
      market: route.query?.Cpage || 'rakuten',
      checked: [],
      checkedName: [],
      isOrderStatus: false,
      isActive: false,
      showDialog: inject('showDialog'),
      refresh: inject('refresh'),
      tableName: [
        // image
        {
          label: $t('$itemImg'),
          width: 80,
          render(h, scope) {
            const img = scope.item_image ? scope.item_image : ''
            const url = getSmallImg(state.market, img)
            return h('img', {
              src: url,
              style:
                'width:auto; height:auto; max-width:60px; max-height:60px; vertical-align:middle;'
            })
          }
        },
        // catalogTitle
        {
          label: $t('$folderName'),
          width: 375,
          prop: 'catalog_title',
          render(h, scope) {
            const props = `${scope.catalog_id} ${scope.catalog_title}`
            return h('div', [
              h('span', { id: scope.catalog_id }, scope.catalog_title + ' '),
              h(ItemRenameCatalog, {
                name: props
              })
            ])
          }
        },
        // countItem
        {
          label: $t('$amountItem'),
          minWidth: 70,
          prop: 'item_count'
        },
        // countShop
        {
          label: $t('$amountShop'),
          minWidth: 90,
          prop: 'shop_count'
        },
        // averagePrice
        {
          label: $t('$price3'),
          width: 'auto',
          minWidth: 80,
          render(h, scope) {
            return h(<span>{numFormat(scope.avg_price)}</span>)
          }
        },
        // sales
        {
          label: $t('$lastSaleAll2'),
          minWidth: 210,
          children: [
            {
              label: $t('$7days'),
              fitColumn: true,
              children: [
                {
                  label: $t('$sales'),
                  width: 'auto',
                  fitColumn: true,
                  render(h, scope) {
                    return h(
                      <span>{numFormat((scope.last_7_sales * 1) / 1000)}</span>
                    )
                  }
                }
              ],
              width: 'auto'
            },
            {
              label: $t('$14days'),
              children: [
                {
                  label: $t('$sales'),
                  fixed: false,
                  width: 'auto',
                  fitColumn: true,
                  render(h, scope) {
                    return h(
                      <span>{numFormat((scope.last_14_sales * 1) / 1000)}</span>
                    )
                  }
                }
              ],
              fitColumn: true,
              width: 'auto'
            },
            {
              label: $t('$30days'),
              children: [
                {
                  label: $t('$sales'),
                  width: 'auto',
                  fitColumn: true,
                  render(h, scope) {
                    return h(
                      <span>{numFormat((scope.last_30_sales * 1) / 1000)}</span>
                    )
                  }
                }
              ],
              fitColumn: true,
              width: 'auto'
            }
          ]
        },
        // operation
        {
          label: $t('$operation'),
          width: 180,
          fixed: 'right',
          render(h, scope) {
            return h('div', { class: 'text-center aj_addBorderLeft' }, [
              h(
                ElTooltip,
                {
                  content: $t('$gotoItemInCatalog'),
                  effect: 'light',
                  offset: 1,
                  transition: ''
                },
                () => [
                  h(
                    NButton,
                    {
                      colorType: 'orange',
                      class: 'q-mr-xs',
                      style: 'color: white;display: inline-block;',
                      onClick(event) {
                        linkTo(
                          'itemListItem',
                          {
                            catalogId: scope.catalog_id,
                            catalogTitle: scope.catalog_title
                          },
                          {
                            Cpage: state.market,
                            catalogId: scope.catalog_id
                          }
                        )
                      }
                    },
                    () => $t('$itemOmit')
                  )
                ]
              ),
              h(
                ElTooltip,
                {
                  content: $t('$gotoItemTrend'),
                  effect: 'light',
                  offset: 1,
                  transition: ''
                },
                () => [
                  h(
                    NButton,
                    {
                      colorType: 'orange',
                      class: 'q-mr-xs',
                      style: 'color: white;display: inline-block;',
                      onClick(event) {
                        linkTo(
                          'itemTrend',
                          {
                            catalogId: scope.catalog_id,
                            catalogTitle: scope.catalog_title
                          },
                          { Cpage: state.market, catalogId: scope.catalog_id }
                        )
                      }
                    },
                    () => $t('$trendOmit')
                  )
                ]
              ),
              h(
                ElTooltip,
                {
                  content: $t('$gotoItemTrack'),
                  effect: 'light',
                  offset: 1,
                  transition: ''
                },
                () => [
                  h(
                    NButton,
                    {
                      colorType: 'orange',
                      class: 'q-mr-xs',
                      style:
                        state.market === 'amazon'
                          ? 'color: white;display: none;'
                          : 'color: white;display: inline-block;',
                      onClick(event) {
                        linkTo(
                          'itemTrack',
                          {
                            catalogId: scope.catalog_id,
                            catalogTitle: scope.catalog_title
                          },
                          { Cpage: state.market, catalogId: scope.catalog_id }
                        )
                      }
                    },
                    () => $t('$trackOmit')
                  )
                ]
              )
            ])
          }
        },
        // selector Checkbox
        {
          headerRender(h) {
            const vnode = h('div', [
              h('input', {
                type: 'checkbox',
                onChange(event) {
                  selectAllCheckBox(event.srcElement.checked)
                },
                class: 'all-check',
                style:
                  'margin-right: 4px; vertical-align: -0.06em; transform: scale(1.4);'
              }),
              h('span', $t('$choose'))
            ])
            return vnode
          },
          label: $t('$choose'),
          fixed: 'right',
          width: 90,
          render(h, scope) {
            const vnode = h('input', {
              type: 'checkbox',
              onChange(event) {
                selectEachCheckBox(
                  scope.catalog_id,
                  scope.catalog_title,
                  event.srcElement.checked
                )
              },
              value: scope.catalog_id,
              class: 'each-check',
              style: 'transform: scale(1.4);'
            })
            return vnode
          }
        }
      ]
    })
    // end of state

    const showOrder = () => {
      state.isOrderStatus = !state.isOrderStatus
      state.isActive = !state.isActive
      if (!state.isActive) {
        document.activeElement.blur()
      }
      if (state.isOrderStatus) {
        state.tableName.unshift({
          label: '',
          width: 50,
          render(h, scope) {
            return h('div', {}, [
              h('div', {
                class: 'move move-top-button',
                catalog_id: scope.catalog_id,
                title: $t('$toTop'),
                style: 'background-image:url(button-group2.png)',
                onClick: () => handleOrder(scope.catalog_id, 'top')
              }),
              h('div', {
                class: 'move move-up-button',
                catalog_id: scope.catalog_id,
                title: $t('$upOne'),
                style: 'background-image:url(button-group2.png)',
                onClick: () => handleOrder(scope.catalog_id, 'up')
              }),
              h('div', {
                class: 'move move-bottom-button',
                catalog_id: scope.catalog_id,
                title: $t('$toTheEnd'),
                style: 'background-image:url(button-group2.png)',
                onClick: () => handleOrder(scope.catalog_id, 'bottom')
              }),
              h('div', {
                class: 'move move-down-button',
                catalog_id: scope.catalog_id,
                title: $t('$downOne'),
                style: 'background-image:url(button-group2.png)',
                onClick: () => handleOrder(scope.catalog_id, 'down')
              })
            ])
          }
        })
      } else {
        state.tableName.shift()
      }
    }
    const handleOrder = (id, order) => {
      const params = {
        market: state.market,
        catalog_id: id,
        order_type: order
      }
      orderCatalog(params)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            state.refresh = true
          } else {
            ElMessage.error($t('$operationIncomplete'))
          }
        })
        .catch((res) => {
          errorHandler(res)
        })
    }
    const errorHandler = (res) => {
      if (!res) {
        ElMessage.error($t('$catchError'))
      }
    }
    const selectAllCheckBox = (checked) => {
      if (checked) {
        checkAllCheckbox()
      } else {
        clearAllCheckbox()
      }
    }
    const selectEachCheckBox = (id, name, checked) => {
      if (checked) {
        checkCheckbox(id, name)
      } else {
        clearCheckbox(id, name)
      }
    }
    const checkAllCheckbox = () => {
      state.checked = []
      state.checkedName = []
      for (const element of tableData.value) {
        state.checked.push(element?.catalog_id)
        state.checkedName.push(element?.catalog_title)
      }
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = true
      }
    }
    const clearAllCheckbox = () => {
      state.checked = []
      state.checkedName = []
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = false
      }
      const el2 = document.getElementsByClassName('all-check')
      for (const element2 of el2) {
        element2.checked = false
      }
    }
    const checkCheckbox = (id, name) => {
      state.checked.push(id)
      state.checkedName.push(name)
    }
    const clearCheckbox = (id, name) => {
      const index = state.checked.indexOf(id)
      state.checked.splice(index, 1)
      const index2 = state.checkedName.indexOf(name)
      state.checkedName.splice(index2, 1)
    }
    const openDialog = () => {
      if (state.checked.length > 0) {
        //   const today = dayjs()
        //   const thirtyDaysAgo = today.subtract(30, 'day')

        //   const errorID = []
        //   const errorName = []
        //   let nextStep = 0
        //   state.checked.forEach((item, index) => {
        //     const params = {
        //       market: state.market,
        //       catalog_id: item
        //     }
        //     getItemList(params).then((res) => {
        //       if (res.data.code === RESPONSE_CODE_SUCCESS) {
        //         const list = res.data.data.list
        //         let count = 0
        //         list.forEach((item2, index2) => {
        //           const noticeDate = new Date(item2.notice_date)
        //           if (thirtyDaysAgo < noticeDate) {
        //             count++
        //           }
        //         })
        //         if (count > 0) {
        //           ElMessage.error(
        //             $t('$deleteCatalogError', {
        //               catalog: state.checkedName[index],
        //               count
        //             })
        //           )
        //           errorID.push(state.checked[index])
        //           errorName.push(state.checkedName[index])
        //           nextTick(() => {
        //             if (errorID?.length > 0) {
        //               errorID.forEach((string) => {
        //                 state.checked = state.checked.filter(
        //                   (item) => item !== string
        //                 )
        //               })
        //             }
        //             if (errorName?.length > 0) {
        //               errorName.forEach((string) => {
        //                 state.checkedName = state.checkedName.filter(
        //                   (item) => item !== string
        //                 )
        //               })
        //             }
        //             nextTick(() => {
        //               if (state.checked?.length > 0) {
        //                 nextStep++
        //               } else {
        //                 clearAllCheckbox()
        //               }
        //             })
        //           })
        //         } else {
        //           state.showDialog = true
        //         }
        //       }
        //     })
        //   })
        //   nextTick(() => {
        //     if (nextStep > 0) {
        state.showDialog = true
        //   }
        // })
      } else {
        ElMessage.error($t('$checkboxIsEmpty'))
      }
    }
    const resultFunction = (data) => {
      clearAllCheckbox()
      state.refresh = false
      moveToTop()
      store.commit('item/setNoticeItemCount', resData.value.notice_item_count)
      store.commit('item/setNoticeItemLimit', resData.value.notice_item_limit)

      if (route.query.catalogName) {
        const result = data.filter((data) =>
          data.catalog_title.includes(route.query.catalogName)
        )
        return result
      } else {
        return data
      }
    }
    const count = computed(() => {
      return store.state.item.count
    })
    const limit = computed(() => {
      return store.state.item.limit
    })
    const linkTo = (name, state, query) => {
      router.push({ name, state, query })
    }
    const moveToTop = () => {
      const scrollHeight = curPage.value > 1 ? 340 : 0
      window.scrollTo({
        top: scrollHeight,
        behavior: 'smooth'
      })
    }
    watch(
      () => state.refresh,
      (newVal) => {
        if (newVal) {
          queryData(curPage.value, true)
        }
      }
    )
    const params = {
      market: state.market,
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
      apiFunc: getCatalogList,
      resultFunc: resultFunction,
      params
    })
    return {
      resize,
      emitDownload,
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      count,
      limit,
      queryData,
      openDialog,
      showOrder,
      linkTo,
      NButton,
      ItemRenameCatalog,
      clearAllCheckbox,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped>
:deep(.el-table th.el-table__cell) {
  padding: 4px 0;
}

:deep(.el-pagination) {
  margin-top: 0;
  padding-bottom: 8px;
  padding-top: 8px;
}

.btn.active {
  background-color: #337ab7;
  color: #fff;
}

:deep(.el-message) {
  z-index: 2004 !important;
}
</style>
