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
        {{$t('$keywordSearchResult')}}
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
            :total="parseInt(totalNum)"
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

import {getSeoKeywords, SEO_URL } from 'src/api/seo'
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
import KeywordRegisterDialog from 'src/components/pages/seo/KeywordRegisterDialog.vue'

export default defineComponent({
  inheritAttrs: false,
  name: 'SearchItemTable',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NButton,
    KeywordRegisterDialog
  },
  emits: ['updateState', 'setRecommendKeywords'],
  props: {
    keywordItemInfo: {
      type: Array,
      required: true
    },
    params: {
      type: Object,
      required: true
    }
  },
  setup(props, { emit }) {
    const route = useRoute()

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
      chartId: 'keywordSearchSeo',
      keywordItemInfo: [],
      tableName: [],
      compareRef: null,
      chartContainerRefs: {},
      editingRows: {},
      dialogRef: null,
    })
    const getRequestParams= inject('requestParams');

    // download file
    const handleDownload = (type) =>{
      const requestParams=getRequestParams()
      delete requestParams.page
      delete requestParams.page_size
      const params = {
        ...requestParams,
        dl_type: type
      }
      NDownLoad(params, SEO_URL.GET_SEO_KEYWORDS, type)
    }

    state.tableName.push(
      {
        label: $t('$keyword'),
        width: 90,
        fixed: 'left',
        prop: 'keyword',
        render(h, scope) {
          return h('span', {}, scope.keyword);
        }
      },
      {
        width: 80,
        fixed: 'left',
        prop: 'item_image',
        render(h, scope) {
          if(!scope || !scope.item_info){
            return
          }
          const img=scope.item_info.item_image ? scope.item_info.item_image : '';
          const url = getSmallImg(state.market, img)
          return h(() => [
            h('img', {
              src: url,
              class: 'search-image img-pointer',
              onClick: () => {
                state.compareRef.addItem(scope)
              }
            })
          ])
        }
      },
      {
        label: $t('$trendLine'),
        minWidth: 90,
        render(h, scope) {
          return h('div', {
            ref: (el) => {
              if(!el) {
                return
              }
              if(!scope || !scope.item_info){
                return
              }
              const uniqueItemCode= scope.item_info.unique_item_code ? scope.item_info.unique_item_code : '';
              const myChart = echarts.init(el);
              const {
                dates,
                series
              } = transformData(state.keywordItemInfo, uniqueItemCode)
              const option = {
                tooltip: {
                  trigger: 'axis',
                  confine:true,
                  textStyle:{align:'left'},
                  formatter: (params) => {
                    const dateStr = $t('$daysAgo',{num : params[0].name})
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
              height: '100px',
              margin: '0 auto'
            }
          })
        }
      },
      {
        label: $t('$category'),
        minWidth: 110,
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
        label: $t('$itemCount'),
        minWidth: 55,
        prop: 'item_count',
        fitColumn: true,
        sortable: 'custom',
        align: 'right',
        render(_, scope) {
          return numFormat(scope.item_count)
        }
      },
    )

    const getAllAuth = (auth) => {
      return store.getters['example/getAllAuth'](auth)
    }

    // pagination callback
    const resultFunction = (data) => {
      emit('setRecommendKeywords',resData.value.recommend_keywords)
      state.keywordItemInfo = data
      return data
    }
    // pagination param
    const mixParams = {
      cancelMountedQuery: true,
      step: 1,
      params: getRequestParams(),
      apiFunc: getSeoKeywords,
      resultFunc: resultFunction
    }

    // Handle current change
    function handleCurrentChange() {
      const element = document.getElementById(state.chartId+'Frame')
      element.scrollIntoView()
    }
    const getSortParams = (prop,order)=>{
      return {
        sort_type : prop,
        order_type : order === 'descending' ? 'desc' : 'asc'
      }
    }

    // pagination query function
    const fetchItemData = async (info) => {
      // 1.deal sort param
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
      // 2.build request params
      const requestParams= getRequestParams()
      mixParams.params = {
        ...requestParams,
        ...sortParams
      }
      // 3.request
      queryData(1, true)
    }
    const transformData = (keywordItemInfo, uniqueItemCode) => {
      if (!keywordItemInfo || !keywordItemInfo.length) {
        return {
          dates: [],
          series: []
        }
      }
      const selectedItem = keywordItemInfo.find((item) => {
        if(!item || !item.item_info){
          return false
        }
        return item.item_info.unique_item_code === uniqueItemCode
      })
      if (!selectedItem) {
        return {
          dates: [],
          series: []
        };
      }
      const dates = selectedItem.trend.map(t => t.day)
      const series = [{
        name: selectedItem.item_info.item_title,
        type: 'line',
        data: selectedItem.trend.map(t => t.sales)
      }]

      return {
        dates,
        series,
        fetchItemData
      }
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
      handleDownload,
      fetchItemData,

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

:deep(.el-table .el-table__row) {
  overflow: visible;
}

:deep(.el-table .el-table__cell) {
  overflow: visible;
}

:deep(.el-table .cell) {
  overflow: visible;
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
