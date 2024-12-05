<template>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      @download="emitDownload"
      :collapse="false"
    >
      <template #title>
        <font-awesome-icon
          :icon="['fas', 'th-list']"
          class="b-mr-10"
        />
        {{$t('$registerKeyword')}}
      </template>
      <template #btns>
        <div class="q-mr-xs" v-if="getAllAuth('Download')">
          <NButton
            colorType="white"
            class="btn"
            @click="handleDownload('xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-md" v-if="getAllAuth('Download')">
          <NButton
            colorType="white"
            class="btn"
            @click="handleDownload('csv')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            CSV DL
          </NButton>
        </div>
        <div class="q-mr-md">
          <NButton colorType="white" @click="openDialog()">
            <q-icon name="fas fa-minus-circle"></q-icon>
            {{ $t('$delete') }}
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
  <DeleteItemDialog
    ref="deleteItemDialog"
    :checked="checked"
    @deleteItem="deleteItem"
  />
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  ref,
  onMounted
} from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { getSeoTrackKeywords, SEO_URL , deleteSeoKeyword} from 'src/api/seo'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { NDownLoad } from 'src/util/download'
import { useMixPagination } from 'src/util/mixPagination.js'
import { numFormat } from 'src/util/numFormat'

import {
  ChartFrame,
  NButton,
  NTable,
  ResultFrame,
  Tooltip
} from 'src/components/'
import DeleteItemDialog from 'src/components/pages/seo/SeoDeleteItemDialog.vue'
export default defineComponent({
  inheritAttrs: false,
  name: 'SearchItemTable',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NButton,
    DeleteItemDialog
  },
  emits: ['download'],
  props: {
    uniqueItemCode: {
      type: String,
      required: true
    }
  },
  setup(props, { emit }) {
    // const router = useRouter()
    const route = useRoute()
    const emitDownload = (type) => {
      emit('download', type)
    }
    const resize = () => {
      const size = document.documentElement.offsetWidth / 5.6
      state.formSize = size
    }
    const defaultSort = ref({
      prop: 'last_30_sales',
      order: 'descending'
    })
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      keywordRegisterInfo: [],
      chartId: 'keywordRegister',
      tableName: [],
      compareRef: null,
      deleteItemDialog: null,
      checked: [],
      params:{
        market:route.query?.Cpage || 'rakuten',
        unique_item_code: (props.uniqueItemCode==='') ? (route.query?.unique_item_code || '') : props.uniqueItemCode,
        sort_type:defaultSort.value.prop,
        order_type:'desc',
      }
    })

    state.tableName.push(
      {
        label: $t('$keyword'),
        width: 120,
        fixed: 'left',
        prop: 'keyword',
        render(h, scope) {
          return h('span', {}, scope.keyword)
        }
      },
      {
        label: $t('$itemCount'),
        width: 100,
        fixed: 'left',
        prop: 'item_image',
        render(h, scope) {
          return h('span', {}, scope.item_count);
        }
      },
      {
        label: $t('$lastSaleAll'),
        prop: 'last_total',
        children: [
          {
            label: $t('$7days'),
            headerRender(h, _) {
              const oneWeek = () => {
                switch (state.market) {
                  case 'rakuten':
                    return $t('$salesDescription', {
                      market: $t('$rakuten'),
                      date: '7'
                    })
                  case 'yahoo':
                    return $t('$salesDescription', {
                      market: $t('$yahoo'),
                      date: '7'
                    })
                  default:
                    return $t('$salesDescription', {
                      market: $t('$amazon'),
                      date: '7'
                    })
                }
              }
              return (
                'span',
                {},
                [
                  h('span', {}, $t('$7days')),
                  h(Tooltip, {
                    msg: oneWeek()
                  })
                ]
              )
            },
            children: [
              {
                label: $t('$sales'),
                width: 70,
                prop: 'last_7_sales',
                align: 'right',
                sortable: 'custom',
                fitColumn: true,
                render(_, scope) {
                  return numFormat((scope.last_7_sales * 1) / 1000)
                }
              },
              {
                label: $t('$quantity'),
                width: 70,
                prop: 'last_7_num',
                sortable: 'custom',
                align: 'right',
                fitColumn: true,
                render(_, scope) {
                  return numFormat(scope.last_7_num)
                }
              }
            ]
          },
          {
            label: $t('$14days'),
            headerRender(h, _) {
              const oneWeek = () => {
                switch (state.market) {
                  case 'rakuten':
                    return $t('$salesDescription', {
                      market: $t('$rakuten'),
                      date: '14'
                    })
                  case 'yahoo':
                    return $t('$salesDescription', {
                      market: $t('$yahoo'),
                      date: '14'
                    })
                  default:
                    return $t('$salesDescription', {
                      market: $t('$amazon'),
                      date: '14'
                    })
                }
              }
              return (
                'span',
                {},
                [
                  h('span', {}, $t('$14days')),
                  h(Tooltip, {
                    msg: oneWeek()
                  })
                ]
              )
            },
            children: [
              {
                label: $t('$sales'),
                width: 70,
                prop: 'last_14_sales',
                align: 'right',
                sortable: 'custom',
                fitColumn: true,
                render(_, scope) {
                  return numFormat((scope.last_14_sales * 1) / 1000)
                }
              },
              {
                label: $t('$quantity'),
                width: 70,
                prop: 'last_14_num',
                sortable: 'custom',
                align: 'right',
                fitColumn: true,
                render(_, scope) {
                  return numFormat(scope.last_14_num)
                }
              }
            ]
          },
          {
            label: $t('$30days'),
            headerRender(h, _) {
              const oneMonth = () => {
                switch (state.market) {
                  case 'rakuten':
                    return $t('$salesDescription', {
                      market: $t('$rakuten'),
                      date: '30'
                    })
                  case 'yahoo':
                    return $t('$salesDescription', {
                      market: $t('$yahoo'),
                      date: '30'
                    })
                  default:
                    return $t('$salesDescription', {
                      market: $t('$amazon'),
                      date: '30'
                    })
                }
              }
              return h('span', {}, [
                h('span', {}, $t('$30days')),
                h(Tooltip, {
                  msg: oneMonth()
                })
              ])
            },
            children: [
              {
                label: $t('$sales'),
                width: 70,
                prop: 'last_30_sales',
                sortable: 'custom',
                align: 'right',
                fitColumn: true,
                render(_, scope) {
                  return numFormat((scope.last_30_sales * 1) / 1000)
                }
              },
              {
                label: $t('$quantity'),
                width: 70,
                align: 'right',
                prop: 'last_30_num',
                sortable: 'custom',
                fitColumn: true,
                render(_, scope) {
                  return numFormat(scope.last_30_num)
                }
              }
            ]
          }
        ]
      },
      {
        label: $t('$trackingDays'),
        width: 50,
        prop: 'track_days',
        fitColumn: true,
        sortable: 'custom',
        align: 'right',
        render(_, scope) {
          return numFormat(scope.track_days)
        }
      },
      {
        headerRender(h) {
          const vnode = h('div', [
            h('input', {
              type: 'checkbox',
              id: 'checkAll',
              onChange(event) {
                selectAllCheckBox(event.srcElement.checked)
              },
              class: 'all-check',
              style:
                'margin-right: 4px; vertical-align: -0.06em; transform: scale(1.4);'
            }),
            h(
              'label',
              {
                for: 'checkAll'
              },
              $t('$choose')
            )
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
                scope.id,
                scope.keyword,
                event.srcElement.checked
              )
            },
            value: scope.id,
            class: 'each-check',
            style: 'transform: scale(1.4);'
          })
          return vnode
        }
      }
    )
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

      for (const element of tableData.value) {
        state.checked.push(element?.id)
      }
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = true
      }
    }
    const clearAllCheckbox = () => {
      state.checked = []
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
      let count = 0
      tableData.value.forEach((item) => {
        count++
      })
      if (state.checked.length === count) {
        const el2 = document.getElementsByClassName('all-check')
        for (const element2 of el2) {
          element2.checked = true
        }
      }
    }
    const clearCheckbox = (id, name) => {
      const index = state.checked.indexOf(id)
      state.checked.splice(index, 1)
      const el2 = document.getElementsByClassName('all-check')
      for (const element2 of el2) {
        element2.checked = false
      }
    }
    const openDialog = () => {
      if (state.checked.length === 0) {
        ElMessage.error($t('$checkboxIsEmpty'))
        return
      }
      state.deleteItemDialog.openDialog($t('$deleteSeoKeyWordItem'))
    }
    const deleteItem = async ()=>{
      try{
        const res = await deleteSeoKeyword({
          seo_keyword_ids :state.checked
        })
        if (res.data.code === 20000 && res.data.data.result==='success') {
          ElMessage.success($t('$deleteItemComplete'))
          state.checked=[]
          fetchItemData()
        }else{
          ElMessage.error($t('$deleteCatalogFailed'))
        }
      }catch{
        ElMessage.error($t('$deleteCatalogFailed'))
      }
    }
    const getAllAuth = (auth) => {
      return store.getters['example/getAllAuth'](auth)
    }

    // TODO: Handle current change
    function handleCurrentChange() {
      const element = document.getElementById(state.chartId+'Frame')
      element.scrollIntoView()
    }

    const handleDownload = (type)=>{
      const param = {
        ...state.params,
        dl_type: type
      }
      NDownLoad(param, SEO_URL.GET_SEO_TRACK_KEYWORDS, type)
    }

    // sort request
    const fetchItemData = async (info) => {
      // change default sort
      if(info){
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
      }
      // get sort param
      const sortParams={
        sort_type : defaultSort.value.prop,
        order_type : defaultSort.value.order === 'descending' ? 'desc' : 'asc'
      }
      mixParams.params={
        ...state.params,
        ...sortParams
      }
      // request api
      queryData(1,true)
    }
    onMounted(() => {
      queryData(1,true)
    })

    const resultFunction = (data) => {
      return data
    }
    const mixParams = {
      cancelMountedQuery: true,
      step: 1,
      params: state.params,
      apiFunc: getSeoTrackKeywords,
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

    return {
      resize,
      emitDownload,
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      queryData,
      getAllAuth,
      ...toRefs(state),
      handleCurrentChange,
      handleDownload,
      defaultSort,
      fetchItemData,
      openDialog,
      deleteItem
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
  display: flex;
  align-items: center;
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
