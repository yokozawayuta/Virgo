<template>
  <ResultFrame>
    <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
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
    </ChartFrame>
  </ResultFrame>
</template>

<script>
import { defineComponent, nextTick, reactive, toRefs } from 'vue'
import ResultFrame from 'src/components/ResultFrame'
// import ChartFrame from 'src/components/ChartFrame'
import ChartFrame from 'src/pages/item/component/ChartFrame'
import NTable from 'src/components/NTable.vue'
import { numFormat } from 'src/util/numFormat.js'
import { $t } from 'src/boot/i18n'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { getItemFolderListFolder } from 'src/api/item.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { useRouter } from 'vue-router'

export default defineComponent({
  name: 'FolderList',
  components: {
    ResultFrame,
    ChartFrame,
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
  emits: ['download', 'chartSearch'],
  setup(props, { emit }) {
    const route = useRouter()
    function resize() {
      nextTick(() => {
        // console.log('screen is resized')
      })
    }
    function emitDownload(type) {
      emit('download', type)
    }
    const state = reactive({
      chartId: '',
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tableName: [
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
        // 直近の売上
        {
          label: $t('$lastSaleAll2'),
          children: [
            {
              label: $t('$7days'),
              fitColumn: true,
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_7_sales',
                  width: 100,
                  fitColumn: true
                }
              ],
              width: 100
            },
            {
              label: $t('$14days'),
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_14_sales',
                  children: [],
                  fixed: false,
                  width: 100,
                  fitColumn: true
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
                  prop: 'last_30_sales',
                  width: 100,
                  fitColumn: true
                }
              ],
              fitColumn: true,
              width: 100
            }
          ]
        },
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
        {
          label: $t('$choose'),
          width: 111,
          minWidth: 111,
          render(h, scope) {
            const vnode = <input type="checkbox" value={scope.catalog_id} />
            return h(vnode)
          }
        }
      ],
      tmpData: [],
      validate: true,
      sampleFlag: true
    })
    const params = {
      market: 'rakuten',
      catalog_id: 0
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
      // CheckBox,
      queryData,
      resize,
      emitDownload,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped></style>
