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
        {{$t('$trackingList')}}
        <el-tooltip
          class="box-item"
          :content="$t('$trackingTip')"
          placement="bottom"
          effect="light"
          :offset="1"
        >
          {{$t('$item')}}({{ totalItemNum }}/{{ seoItemLimit }})&nbsp;&nbsp;{{$t('$keyword')}}({{ totalKeywordNum }}/{{ seoKeywordLimit }})
        </el-tooltip>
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
  <KeywordRegisterDialog
    ref="dialogRef"
    @search="search"
  />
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
  inject
} from 'vue'
import { useRoute } from 'vue-router'

import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'

import { updateSeoGroup, SEO_URL, getSeoItems , deleteSeoItems} from 'src/api/seo'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { NDownLoad } from 'src/util/download'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { numFormat } from 'src/util/numFormat'

import {
  ChartFrame,
  NButton,
  NTable,
  ResultFrame,
  Tooltip
} from 'src/components/'
import {
  Vhtml
} from 'src/components/pages/item/'
import KeywordRegisterDialog from 'src/components/pages/seo/KeywordRegisterDialog.vue'
import DeleteItemDialog from 'src/components/pages/seo/SeoDeleteItemDialog.vue'
export default defineComponent({
  inheritAttrs: false,
  name: 'SearchItemTable',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NButton,
    KeywordRegisterDialog,
    DeleteItemDialog
  },
  emits: ['search', 'updateState'],
  props: {
    params: {
      type: Object,
      required: true
    }
  },
  setup(props, { emit }) {
    const route = useRoute()
    const defaultSort = ref({
      prop: 'last_30_sales',
      order: 'descending'
    })
    const resize = () => {
      const size = document.documentElement.offsetWidth / 5.6
      state.formSize = size
    }
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      chartId: 'searchSeo',
      tableName: [],
      myCurPage: 1,
      compareRef: null,
      chartContainerRefs: {},
      editingRows: {},
      dialogRef: null,
      deleteItemDialog: null,
      seoItemLimit: 0,
      totalItemNum :0,
      seoKeywordLimit :0,
      totalKeywordNum :0,
      trackedItems : [],
      checked: [],
      checkedName: [],
      isShow : false
    })
    const getRequestParams= inject('requestParams');
    const setTrackedItems= inject('setTrackedItems')
    const getKeywordElements = (h,keywords,url) =>{
      const elements=keywords.map(
        keyword =>
        h('div', { class: 'keyword-item' }, keyword)
      )
      if(keywords.length >= 5){
        elements.push( h('a',
          {href: url,target: '_blank',class: 'shop-hover-underline'},
            [h(Vhtml, { msg: '...'+$t('$seeMore')})]
          )
        )
      }
      return elements
    }
    const getMarketTxt =()=>{
      switch (state.market) {
        case 'rakuten':
          return $t('$rakuten')
        case 'yahoo':
          return $t('$yahoo')
        default:
          return $t('$amazon')
      }
    }
    state.tableName.push(
      {
        label: $t('$registerKeyword'),
        width: 100,
        fixed: 'left',
        render(h, scope) {
          const uniqueItemCode = scope.unique_item_code
          const market = state.market
          const keywords = scope.top5_keywords || []
          const url = `${process.env.BASEURL}/v/seo/keyword-register?unique_item_code=${encodeURIComponent(scope?.unique_item_code)}`
          return h('div', [
            h('div', {
              class: 'keywords-display'
            },
            getKeywordElements(h,keywords,url)
            ),
            h('button', {
              class: 'register-btn',
              onClick: () => {
                state.dialogRef.openDialog({
                  market,
                  uniqueItemCode
                })
              }
            }, [
              h('i', { class: 'fas fa-plus', style: { marginRight: '8px' } }),
              $t('$register')
            ])
          ])
        }
      },
      {
        width: 80,
        fixed: 'left',
        prop: 'item_image',
        render(h, scope) {
          const img = scope.item_image ? scope.item_image : ''
          const url = getSmallImg(state.market, img)
          return h(() => [
            h('img', {
              src: url,
              class: 'search-image img-pointer'
            })
          ])
        }
      },
      {
        label: $t('$itemName'),
        width: 'auto',
        fixed: 'left',
        prop: 'item_title',
        minWidth: 100,
        render(h, scope) {
          const trimmed =
            scope?.item_title?.length > 60
              ? scope.item_title.substring(0, 60) + '...'
              : scope.item_title

          const url = `${process.env.BASEURL}/v/seo/keyword-register?unique_item_code=${encodeURIComponent(scope?.unique_item_code)}`

          return h('div', {
            style: {
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              alignItems: 'center'
            }
          }, [
            h(
              'a',
              {
                href: url,
                target: '_blank',
                class: 'shop-hover-underline',
                title: scope?.item_title
              },
              [
                h(Vhtml, {
                  msg: trimmed
                })
              ]
            ),
            h(
              'button',
              {
                class: 'register-btn',
                style: {
                  textAlign: 'center',
                  marginTop: '8px'
                },
                onClick: () => {
                  window.open(url, '_blank');
                },
              },
              [
                h('i', { class: 'fas fa-chart-bar', style: { marginRight: '8px' } }),
                $t('$detail')
              ]
            )
          ])
        }
      },
      {
        label: $t('$trendLine'),
        minWidth: 155,
        headerRender(h) {
          return (
            <div>
              <span> {$t('$trendLine')}</span>
              <Tooltip msg={$t('$trendLineToolTip',{
                market : getMarketTxt()
              })}></Tooltip>
            </div>
          )
        },
        render(h, scope) {
          return h('div', {
            ref: (el) => {
              if(!el) {
                return
              }
              const myChart = echarts.init(el);
              const {
                dates,
                series
              } = transformData(state.trackedItems, scope.unique_item_code)

              const option = {
                tooltip: {
                  trigger: 'axis',
                  confine:true,
                  textStyle:{align:'left'},
                  formatter: (params) => {
                    const dateStr = params[0].axisValue
                    const data = params[0].data ?? 0
                    const dataStr = $t('$salesIndexUnitOfYen')+ ':' +data
                    return `<div >
                      <div style="font-weight: 700;">${dateStr}:</div>
                      <div >${dataStr}</div>
                    </div>`
                  }
                },
                xAxis: {
                  type: 'category',
                  data: dates,
                  axisLine: {
                    show: false
                  },
                  axisLabel: {
                    show: false
                  },
                  splitLine: {
                    show: false
                  },
                  axisTick: {
                    show: false
                  }
                },
                yAxis: {
                  type: 'value',
                  axisLine: {
                    show: false
                  },
                  axisLabel: {
                    show: false
                  },
                  splitLine: {
                    show: false
                  },
                  axisTick: {
                    show: false
                  }
                },
                series
              }
              myChart.setOption(option)
            },
            style: {
              width: '150px',
              height: '150px',
              margin: '0 auto'
            }
          })
        }
      },
      {
        label: $t('$category'),
        minWidth: 90,
        prop: 'index',
        render(h, scope) {
          const html = () => {
            if (scope.category) {
              return Object.keys(scope?.category)?.map((item, index) =>
                h('span', { key: index }, [
                  index > 0 ? h('span', { class: 'red' }, ' » ') : '',
                  h(
                    'span',
                    {
                      class: 'genre-text'
                    },
                    scope?.category[item]
                  )
                ])
              )
            }
          }
          return h('div', { class: 'table-category genre' }, [h(html)])
        }
      },
      {
        label: $t('$group'),
        width: '160px',
        render(h, scope) {
          const uniqueItemCode = scope.unique_item_code
          return h('div', {
            class: 'group-btn-container',
          }, [
            state.editingRows[uniqueItemCode]
              ? h('div', [
                h('input', {
                  class: 'group-input',
                  style: {
                    width: '100px',
                    padding: '8px',
                    fontSize: '14px',
                    borderRadius: '4px',
                    border: '1px solid #ccc'
                  },
                  value: scope.group || '',
                  onInput: (event) => {
                    state.group = event.target.value
                  }
                }),
                h('button', {
                  class: 'group-submit-btn',
                  style: {
                    marginTop: '8px',
                    padding: '8px',
                    fontSize: '14px',
                    borderRadius: '4px',
                    backgroundColor: '#007bff',
                    color: '#fff',
                    border: 'none',
                    cursor: 'pointer'
                  },
                  onClick: () => {
                    updateGroup(uniqueItemCode, scope)
                  }
                }, $t('$register'))
              ])
            : h('div', {
              style: {
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              },
            },
            [
              h('span', {
                class: 'group-label',
                style: {
                  fontSize: '14px',
                  padding: '8px'
                }
              }, scope.group),
              h('button', {
                class: 'group-btn',
                onClick: () => {
                  toggleEdit(uniqueItemCode)
                }
              }, [
                h('i', { class: 'fas fa-pencil-alt', style: { marginRight: '8px' } }),
                $t('$group')
              ])
            ])
          ])
        }
      },
      {
        label: $t('$price2'),
        minWidth: 40,
        prop: 'price',
        sortable: 'custom',
        align: 'right',
        render(_, scope) {
          return numFormat(scope.price)
        }
      },
      {
        label: $t('$lastSaleAll'),
        prop: 'last_total',
        children: [
          {
            label: $t('$30days'),
            headerRender(h, _) {
              return h('span', {}, [
                h('span', {}, $t('$30days')),
                h(Tooltip, {
                  msg: $t('$salesDescription', {
                      market: getMarketTxt(),
                      date: '30'
                    })
                })
              ])
            },
            children: [
              {
                label: $t('$averageRank'),
                width: 120,
                prop: 'avg_rank',
                sortable: 'custom',
                align: 'right',
                headerRender(h) {
                  return (
                    <div>
                      <span> {$t('$averageRank')}</span>
                      <Tooltip msg={$t('$averageRankToolTip')}></Tooltip>
                    </div>
                  )
                },
                render(_, scope) {
                  return scope.avg_rank
                }
              },
              {
                label: $t('$averageDisplayRank'),
                width: 105,
                prop: 'seo_avg_rank',
                sortable: 'custom',
                align: 'right',
                headerRender(h) {
                  return (
                    <div>
                      <span> {$t('$averageDisplayRank')}</span>
                      <Tooltip msg={$t('$averageDisplayRankToolTip')}></Tooltip>
                    </div>
                  )
                },
                render(_, scope) {
                  return scope.seo_avg_rank

                }
              },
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
        label: $t('$reviewNum2'),
        minWidth: 55,
        prop: 'review_num',
        fitColumn: true,
        sortable: 'custom',
        align: 'right',
        render(_, scope) {
          return numFormat(scope.review_num)
        }
      },
      {
        label: $t('$rpp'),
        minWidth: 40,
        prop: 'is_rpp',
        fitColumn: true,
        sortable: 'custom',
        align: 'right',
        render(h, scope) {
          return h('div', {}, [
            h(
              'span',
              {
                class:
                  scope.is_rpp === 2
                    ? 'postage-red'
                    : 'postage-green'
              },
              scope.is_rpp === 2
                ? $t('$noRpp')
                : $t('$hasRpp')
            )
          ])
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
        width: 70,
        render(h, scope) {
          const vnode = h('input', {
            type: 'checkbox',
            onChange(event) {
              selectEachCheckBox(
                scope.unique_item_code,
                scope.item_title,
                event.srcElement.checked
              )
            },
            value: scope.unique_item_code,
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
      state.checkedName = []

      for (const element of tableData.value) {
        state.checked.push(element?.unique_item_code)
        state.checkedName.push(element?.item_title)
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
      const index2 = state.checkedName.indexOf(name)
      state.checkedName.splice(index2, 1)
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
      state.deleteItemDialog.openDialog($t('$deleteSeoItem'))
    }
    const deleteItem = async ()=>{
      try{
        const res = await deleteSeoItems({
          market :state.market,
          unique_item_codes :state.checked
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

    const search = () => {
      emit('search')
    }
    // download file
    const handleDownload = (type)=>{
      const requestParams=getRequestParams()
      delete requestParams.page
      delete requestParams.page_size
      requestParams.dl_type=type

      NDownLoad(requestParams, SEO_URL.GET_SEO_ITEMS, type)
    }
    // sort param
    const getSortParams = (prop,order)=>{
      return {
        sort_type : prop,
        order_type : order === 'descending' ? 'desc' : 'asc'
      }
    }
    // pagination query function
    const fetchItemData = async (info) => {
      let sortParams = {}
      if(info){
        sortParams = getSortParams(info.prop,info.order)
        emit('updateState',{
          sortType : sortParams.sort_type,
          sortOder : sortParams.order_type,
        })
        defaultSort.value.prop=info.prop
        defaultSort.value.order=info.order
      }else{
        sortParams=getSortParams(defaultSort.value.prop,defaultSort.value.order)
      }

      const requestParams= getRequestParams()
      mixParams.params = {
        ...requestParams,
        ...sortParams
      }
      queryData(props.params.page, true)
    }

    // Handle current change
    function handleCurrentChange() {
      const element = document.getElementById(state.chartId+'Frame')
      element.scrollIntoView()
    }
    const transformData = (trackedItems, uniqueItemCode) => {
      if (!trackedItems || !trackedItems.length) {
        return {
          dates: [],
          series: []
        };
      }

      const selectedItem = trackedItems.find(item => item.unique_item_code === uniqueItemCode)
      if (!selectedItem) {
        return {
          dates: [],
          series: []
        };
      }

      const dates = selectedItem.trend.map(t => t.date)
      const series = [{
        name: selectedItem.item_title,
        type: 'line',
        data: selectedItem.trend.map(t => t.sales)
      }]

      return {dates,series}
    }

    const updateGroup = async (uniqueItemCode, scope) => {
      try {
        const response = await updateSeoGroup({
          market: state.market,
          unique_item_code: uniqueItemCode,
          group: state.group || scope.group
        })
        scope.group = response.data.data.group
        toggleEdit(uniqueItemCode);
      } catch (error) {
        console.error(error);
      }
    }

    const toggleEdit = (uniqueItemCode) => {
      state.editingRows[uniqueItemCode] = !state.editingRows[uniqueItemCode];
    }
    const resultFunction = (data) => {
      emit('updateState',{
        page : curPage.value
      })
      setTrackedItems(data)
      state.trackedItems=data
      state.seoItemLimit  = resData.value.seo_item_limit
      state.totalItemNum = resData.value.total_num
      state.seoKeywordLimit = resData.value.seo_keyword_limit
      state.totalKeywordNum = resData.value.total_keyword_num
      return data
    }

    const mixParams = {
      cancelMountedQuery: true,
      step: 1,
      params: getRequestParams(),
      apiFunc: getSeoItems,
      resultFunc: resultFunction,
      openDialog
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
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      defaultSort,
      queryData,
      getAllAuth,
      ...toRefs(state),
      handleCurrentChange,
      updateGroup,
      toggleEdit,
      search,
      handleDownload,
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
