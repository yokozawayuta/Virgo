<template>
  <ResultFrame>
    <ChartFrame>
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ $t('$purchaseList') }}
      </template>
      <template #btns>
        <div class="q-mr-xs"></div>
        <div class="q-mr-md"></div>
      </template>
      <template #content>
        <div class="table-content" v-loading2="loading">
          <NTable
            border
            stripe
            scrollbar-always-on
            :tableData="tableData"
            :tableName="tableName"
            :multipleSelect="true"
            :defaultSort="defaultSort"
            @changeSort="fetchItemData($event)"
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
            @click="handleCurrentChange"
          />
        </div>
      </template>
    </ChartFrame>
  </ResultFrame>
</template>
<script>
import { defineComponent, reactive, toRefs, ref, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'

import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'
import { useMixPagination } from 'src/util/mixPagination.js'

import { ChartFrame, NTable, ResultFrame } from 'src/components/'

import { getPurchaseList } from '@/api/purchase.js'

export default defineComponent({
  inheritAttrs: false,
  name: 'PurchaseTable',
  components: {
    ResultFrame,
    ChartFrame,
    NTable
  },
  emits: ['getRequestParams'],
  props: {
    params: {
      type: Object,
      required: true
    }
  },
  setup(_, { emit }) {
    const route = useRoute()
    const defaultSort = ref({
      prop: 'jan',
      order: null
    })
    const orderMap = {
      ascending: 'asc',
      descending: 'desc'
    }
    const resize = () => {
      const size = document.documentElement.offsetWidth / 5.6
      state.formSize = size
    }
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      chartId: '',
      tableName: [],
      myCurPage: 1,
      compareRef: null,
      isShow: false
    })

    const canPurchaseNum = {
      NOTFOUND: -1,
      NO_PURCHASE: 0,
      CAN_PURCHASE: 1
    }

    const initTableName = () => {
      state.tableName = []
      state.tableName.push(
        {
          label: 'JAN',
          minWidth: 65,
          width: 132,
          fixed: 'left',
          prop: 'jan',
          align: 'left',
          sortable: 'custom',
          render(h, scope) {
            return scope.jan
          }
        },
        {
          label: $t('$purchaseJudgement'),
          width: 60,
          fixed: 'left',
          prop: 'can_purchase',
          sortable: 'custom',
          render(h, scope) {
            return h(
              'span',
              {
                class:
                  scope.can_purchase === canPurchaseNum.CAN_PURCHASE
                    ? 'postage-green'
                    : scope.can_purchase === canPurchaseNum.NO_PURCHASE
                      ? 'postage-red'
                      : ''
              },
              scope.can_purchase === canPurchaseNum.CAN_PURCHASE
                ? $t('$yes')
                : scope.can_purchase === canPurchaseNum.NO_PURCHASE
                  ? $t('$no')
                  : ''
            )
          }
        },
        {
          label: $t('$itemName'),
          minWidth: 120,
          fixed: 'left',
          align: 'left',
          render(h, scope) {
            return h(
              'span',
              {
                style: 'font-size: 13px;',
                title: !('name' in scope) ? 'none' : scope.name
              },
              trim(!('name' in scope) ? $t('$noItem') : scope.name, 48)
            )
          }
        },
        {
          label: $t('$recPurchaseNum'),
          width: 55,
          fixed: 'left',
          prop: 'rec_purchase_num',
          sortable: 'custom',
          align: 'right',
          render(h, scope) {
            const comma = scope.rec_purchase_num
              ? Number(scope.rec_purchase_num).toLocaleString()
              : '--'
            return comma
          }
        },
        {
          label: $t('$recPrice'),
          width: 70,
          fixed: 'left',
          prop: 'rec_price',
          sortable: 'custom',
          align: 'right',
          render(h, scope) {
            const comma = scope.rec_price
              ? Number(scope.rec_price).toLocaleString()
              : '--'
            return comma
          }
        },
        {
          label: $t('$rakuten'),
          headerRender(h, _) {
            return h('span', {}, [h('span', {}, $t('$rakuten'))])
          },
          children: [
            {
              label: $t('$category'),
              minWidth: 120,
              prop: $t('$category'),
              align: 'left',
              headerRender(h) {
                return (
                  <div>
                    <span> {$t('$category')}</span>
                    <Tooltip msg={$t('$category')}></Tooltip>
                  </div>
                )
              },
              render(h, scope) {
                const text = scope['1'] ? scope['1'].cid_path_name : ''
                const trimmedText = decoration(trim(text, 45))

                return h(
                  'span',
                  {
                    style: 'font-size: 13px;',
                    title: text
                  },
                  trimmedText.map((part) =>
                    h(
                      'span',
                      {
                        style: part.isDecorated
                          ? 'display: inline-block; color: orange; margin: 0 4px;'
                          : ''
                      },
                      part.text
                    )
                  )
                )
              }
            }
          ]
        },
        {
          label: $t('$yahoo'),
          headerRender(h, _) {
            return h('span', {}, [h('span', {}, $t('$yahoo'))])
          },
          children: [
            {
              label: $t('$category'),
              minWidth: 120,
              prop: $t('$category'),
              align: 'left',
              headerRender(h) {
                return (
                  <div>
                    <span> {$t('$category')}</span>
                    <Tooltip msg={$t('$category')}></Tooltip>
                  </div>
                )
              },
              render(h, scope) {
                const text = scope['2'] ? scope['2'].cid_path_name : ''
                const trimmedText = decoration(trim(text, 45))
                return h(
                  'span',
                  {
                    style: 'font-size: 13px;',
                    title: text
                  },
                  trimmedText.map((part) =>
                    h(
                      'span',
                      {
                        style: part.isDecorated
                          ? 'display: inline-block; color: orange; margin: 0 4px;'
                          : ''
                      },
                      part.text
                    )
                  )
                )
              }
            }
          ]
        },
        {
          label: $t('$amazon'),
          headerRender(h, _) {
            return h('span', {}, [h('span', {}, $t('$amazon'))])
          },
          children: [
            {
              label: $t('$category'),
              minWidth: 120,
              prop: $t('$category'),
              align: 'left',
              headerRender(h) {
                return (
                  <div>
                    <span> {$t('$category')}</span>
                    <Tooltip msg={$t('$category')}></Tooltip>
                  </div>
                )
              },
              render(h, scope) {
                const text = scope['3'] ? scope['3'].cid_path_name : ''
                const trimmedText = decoration(trim(text, 45))
                return h(
                  'span',
                  {
                    style: 'font-size: 13px;',
                    title: text
                  },
                  trimmedText.map((part) =>
                    h(
                      'span',
                      {
                        style: part.isDecorated
                          ? 'display: inline-block; color: orange; margin: 0 4px;'
                          : ''
                      },
                      part.text
                    )
                  )
                )
              }
            }
          ]
        }
      )
    }

    onMounted(() => {
      initTableName()
    })

    const resultFunction = (data) => {
      return data
    }
    const mixParams = {
      cancelMountedQuery: true,
      step: 1,
      apiFunc: getPurchaseList,
      resultFunc: resultFunction
    }
    const {
      loading,
      curPage,
      pageSize,
      result: tableData,
      totalNum,
      resData,
      queryData
    } = useMixPagination(mixParams)

    // pagination query function
    const fetchItemData = async (sort) => {
      // 1.edit defaultSort
      if (sort.prop) {
        defaultSort.value.prop = sort.prop
      }
      if (sort.order) {
        defaultSort.value.order = sort.order
      }
      // 2.get param by callback function and query api
      emit('getRequestParams', {
        callback: (param) => {
          // set params
          mixParams.params = {
            order_type: orderMap[defaultSort.value.order] || null,
            sort_type: defaultSort.value.prop,
            ...param
          }
          // query Api
          queryData(1, true)
        }
      })

      ElMessage.success($t('$searchAndDownload'))
    }

    const trim = (str, length) => {
      if (str) {
        if (str.length > length) {
          const trimmedString = str.substr(0, length)
          return trimmedString + '...'
        } else {
          return str
        }
      } else {
        return str
      }
    }

    const decoration = (str) => {
      if (!str) return []

      const parts = str.split(/(»)/).map((part) => {
        if (part === '»') {
          return {
            text: part,
            isDecorated: true
          }
        }
        return {
          text: part,
          isDecorated: false
        }
      })

      return parts
    }

    const langStore = useStore()
    watch(
      () => langStore.state.lang.language,
      (newVal) => {
        initTableName()
      }
    )

    return {
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      defaultSort,
      queryData,
      resize,
      ...toRefs(state),
      fetchItemData
    }
  }
})
</script>
<style lang="scss" scoped>
:deep(.el-table th.el-table__cell) {
  padding: 4px 0;
}

:deep(.el-table th .cell) {
  line-height: 110% !important;
  padding: 0 6px !important;
}

:deep(.el-pagination) {
  margin-top: 0;
  padding-bottom: 8px;
  padding-top: 8px;
}

:deep(.el-form-item__label) {
  font-weight: bold;
  line-height: 250%;
}

:deep(.el-select .el-input__wrapper) {
  width: 240px;
}

:deep(.el-form-item) {
  margin-bottom: 8px;
}

:deep(.el-table .cell) {
  color: #333 !important;
  padding: 0 12px !important;
}

:deep(.el-table .cell a) {
  color: #3a6fab;
}

:deep(.el-table .cell .genre) {
  line-height: 1.4286;
}

:deep(.el-table .cell .genre-text) {
  color: $grey-10 !important;
}

:deep(.el-table .el-table__cell .el-popper .el-popper__arrow) {
  display: block !important;
}

:deep(.search-image) {
  height: 60px !important;
  vertical-align: middle;
  width: 60px;
  width: auto;
}

:deep(.register-btn) {
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  cursor: pointer;
  padding: 4px 12px;
}

:deep(.group-btn) {
  align-items: center;
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  padding: 4px 12px;
}

:deep(.group-btn-container) {
  display: flex;
  justify-content: center;
}

:deep(.postage-blue) {
  display: inline-block;
  padding: 0 2px;
}

:deep(.postage-green) {
  background-color: #f47459;
  display: inline-block;
  padding: 0 2px;
}

:deep(.postage-red) {
  background-color: #7e84a3;
  display: inline-block;
  padding: 0 2px;
}

:deep(.postage-yellow) {
  background-color: #f0ad4e;
  color: #fff;
  display: inline-block;
  padding: 0 2px;
}
</style>
