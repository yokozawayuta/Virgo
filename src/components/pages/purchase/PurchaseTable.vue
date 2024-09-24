<template>
  <ResultFrame>
    <ChartFrame>
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10"/>
        仕入れリスト一覧
      </template>
      <template #btns>
        <div class="q-mr-xs">
          <NButton colorType="white" class="btn" @click="handleDownload('xls')">
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-md">
          <NButton colorType="white" class="btn" @click="handleDownload('csv')" >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            CSV DL
          </NButton>
        </div>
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
import {defineComponent, reactive, toRefs, ref} from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'
import { NDownLoad } from 'src/util/download'
import { useMixPagination } from 'src/util/mixPagination.js'

import {ChartFrame, NButton, NTable, ResultFrame} from 'src/components/'

import { PURCHASE_URL, getPurchaseList } from '@/api/purchase.js'

export default defineComponent({
  inheritAttrs: false,
  name: 'PurchaseTable',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NButton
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
      order: 'descending'
    })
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
      isShow : false
    })
    state.tableName.push(
      {
        label: 'JAN',
        width: 120,
        fixed: 'left',
        sortable: 'custom',
        render(h, scope) {
          return ""
        }
      },{
        label: '仕入可否',
        width: 40,
        fixed: 'left',
        render(h, scope) {
          return h('span',{class: scope.isPurchase === 1 ? 'postage-yellowish-red' :'postage-gray'},scope.isPurchase === 1 ? '可' : '否')
        }
      },{
        label: $t('$itemName'),
        width: 220,
        fixed: 'left',
        render(h, scope) {
          return ''
        }
      },{
        label: '推奨発注数',
        width: 90,
        fixed: 'left',
        sortable: 'custom',
        render(h, scope) {
          return ''
        }
      },{
        label: '推奨単価',
        width: 90,
        fixed: 'left',
        sortable: 'custom',
        render(h, scope) {
          return ''
        }
      },{
        label: $t('$rakuten'),
        headerRender(h, _) {
          return h('span', {},
          [
            h('span', {}, $t('$rakuten'))
          ])
        },
        children: [
          {
            label: 'ジャンル',
            width: 100,
            prop: 'avg_rank',
            sortable: 'custom',
            align: 'right',
            headerRender(h) {
              return (
                <div>
                  <span> {'ジャンル'}</span>
                  <Tooltip msg={'ジャンル'}></Tooltip>
                </div>
              )
            },
            render(_, scope) {
              return scope.avg_rank
            }
          },
          {
            label: $t('$itemName'),
            width: 100,
            prop: 'seo_avg_rank',
            sortable: 'custom',
            align: 'right',
            headerRender(h) {
              return (
                <div>
                  <span> {$t('$itemName')}</span>
                  <Tooltip msg={'tip'}></Tooltip>
                </div>
              )
            },
            render(_, scope) {
              return scope.seo_avg_rank

            }
          }
        ]
      },{
        label: $t('$yahoo'),
        headerRender(h, _) {
          return h('span', {},
          [
            h('span', {}, $t('$yahoo'))
          ])
        },
        children: [
          {
            label: 'ジャンル',
            width: 100,
            prop: 'avg_rank',
            sortable: 'custom',
            align: 'right',
            headerRender(h) {
              return (
                <div>
                  <span> {'ジャンル'}</span>
                  <Tooltip msg={'ジャンル'}></Tooltip>
                </div>
              )
            },
            render(_, scope) {
              return scope.avg_rank
            }
          },
          {
            label: $t('$itemName'),
            width: 100,
            prop: 'seo_avg_rank',
            sortable: 'custom',
            align: 'right',
            headerRender(h) {
              return (
                <div>
                  <span> {$t('$itemName')}</span>
                  <Tooltip msg={'tip'}></Tooltip>
                </div>
              )
            },
            render(_, scope) {
              return scope.seo_avg_rank

            }
          }
        ]
      },{
        label: $t('$amazon'),
        headerRender(h, _) {
          return h('span', {},
          [
            h('span', {}, $t('$amazon'))
          ])
        },
        children: [
          {
            label: 'ジャンル',
            width: 100,
            prop: 'avg_rank',
            sortable: 'custom',
            align: 'right',
            headerRender(h) {
              return (
                <div>
                  <span> {'ジャンル'}</span>
                  <Tooltip msg={'ジャンル'}></Tooltip>
                </div>
              )
            },
            render(_, scope) {
              return scope.avg_rank
            }
          },
          {
            label: $t('$itemName'),
            width: 100,
            prop: 'seo_avg_rank',
            sortable: 'custom',
            align: 'right',
            headerRender(h) {
              return (
                <div>
                  <span> {$t('$itemName')}</span>
                  <Tooltip msg={'tip'}></Tooltip>
                </div>
              )
            },
            render(_, scope) {
              return scope.seo_avg_rank

            }
          }
        ]
      }
    )

    // download file
    const handleDownload = (type)=>{
      const requestParams=emit('getRequestParams')
      requestParams.dl_type=type

      NDownLoad(requestParams, PURCHASE_URL.GETPURCHASELIST, type)
    }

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
    const fetchItemData = async (params) => {
      mixParams.params = {
        ...params
      }
      queryData(1, true)
    }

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
      fetchItemData,
      handleDownload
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
  padding: 4px 12px;
  background: #fff;
  cursor: pointer;
  border: 1px solid #DCDFE6;
  border-radius: 4px;
}

:deep(.group-btn) {
  padding: 4px 12px;
  background: #fff;
  cursor: pointer;
  border: 1px solid #DCDFE6;
  border-radius: 4px;
  display: flex;
  align-items: center;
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
  display: inline-block;
  padding: 0 2px;
}

:deep(.postage-red) {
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
