<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form
      class="shop-form"
      label-position="left"
      label-width="70px"
      :model="ruleForm"
      :rules="rules"
      ref="formRef"
    >
      <el-form-item prop="Col.prop" :label="$t('$category')">
        <CategoryCascadeSales
          :cidPath="cidPath"
          :platform_shop_codes="[platform_shop_code]"
          @callback="getCategory"
          v-if="showCategory"
        ></CategoryCascadeSales>
      </el-form-item>
      <el-form-item :label="$t('$trackType')">
        <NSelect
          v-model="type"
          :dataList="typeList"
          class="select-Width1"
        ></NSelect>
      </el-form-item>
      <el-form-item :label="$t('$logDate')" prop="date">
        <NDatePicker v-model="dateStart" :clearable="false"></NDatePicker>
        <span class="b-margin10">〜</span>
        <NDatePicker v-model="dateEnd" :clearable="false"></NDatePicker>
      </el-form-item>
      <span @click="submitForm" class="shop-search">
        {{ $t('$search') }}
      </span>
    </el-form>
  </ConditionFrame>
  <div class="margin-collapse"></div>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      class="n-margin-bottom20"
      @download="getData('download', $event)"
    >
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ tableTitle }}
      </template>
      <template #content>
        <div class="table-content" v-loading2="loading">
          <NTable
            border
            :tableName="tableName"
            :tableData="tableData"
            :defaultSort="defaultSort"
            :headerMethod="headerMethod"
            @changeSort="getData('order', $event)"
          ></NTable>
        </div>
        <div class=".shop-pagination-content">
          <el-pagination
            background
            layout="prev, pager, next"
            :total="totalNum"
            v-model:current-page="curPage"
            :pageSize="pageSize"
            class="b-justify-end q-mt-md"
          />
        </div>
        <div class="margin-collapse"></div>
      </template>
    </ChartFrame>
    <ItemCompare
      :isShop="true"
      ref="compareRef"
      @compare="goToCompare"
    ></ItemCompare>
    <ItemNoticePanel
      v-if="tableData.length > 0"
      class="notice-track2"
    ></ItemNoticePanel>
  </ResultFrame>
</template>
<script>
import { computed, nextTick, reactive, ref, toRefs } from 'vue'
import { useRouter } from 'vue-router'

import dayjs from 'dayjs'
import { debounce } from 'lodash'

import { getTrack } from 'src/api/shop/shop.js'
import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import store from 'src/store/index.js'
import {
  dateIsSameOrBefore,
  dayRangInMonth,
  getHtml,
  setShopSession
} from 'src/util/diff'
import { NDownLoad } from 'src/util/download'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { numFormat } from 'src/util/numFormat'

import ChartFrame from 'src/components/ChartFrame'
import ConditionFrame from 'src/components/ConditionFrame'
import NTable from 'src/components/NTable'
import ResultFrame from 'src/components/ResultFrame'
import Tooltip from 'src/components/Tooltip'
import CategoryCascadeSales from 'src/components/categorySales.vue'
import NDatePicker from 'src/components/form/NDatePicker.vue'
import NSelect from 'src/components/form/NSelect.vue'
import { ItemNoticePanel } from 'src/components/pages/item/'

import HtmlText from '../component/htmlText.vue'
import { getLocal } from '../list/compare/compare'
import ItemCompare from '../list/compare/itemCompare.vue'
export default {
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NTable,
    NSelect,
    NDatePicker,
    CategoryCascadeSales,
    ItemCompare,
    ItemNoticePanel
  },
  setup() {
    const route = useRouter()
    const state = reactive({
      compareRef: null,
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      typeList: [
        { label: $t('$price2'), value: 'price' },
        { label: $t('$shop_change_name'), value: 'title' },
        { label: $t('$shop_rank'), value: 'rank' },
        { label: $t('$shop_new_item'), value: 'new_item' },
        { label: $t('$point'), value: 'point' }
      ],
      showCategory: true,
      date: route.currentRoute.value.query?.date || '',
      dateStart: route.currentRoute.value.query?.date_start
        ? route.currentRoute.value.query?.date_start
        : route.currentRoute.value.query?.date
        ? route.currentRoute.value.query?.date
        : '',
      dateEnd: route.currentRoute.value.query?.date_end
        ? route.currentRoute.value.query?.date_end
        : route.currentRoute.value.query?.date
        ? route.currentRoute.value.query?.date
        : '',
      type: route.currentRoute.value.query?.type || 'title',
      platform_shop_code: route.currentRoute.value.query.platform_shop_code
        ? decodeURIComponent(route.currentRoute.value.query.platform_shop_code)
        : '',
      unique_item_code: route.currentRoute.value.query.unique_item_code
        ? decodeURIComponent(route.currentRoute.value.query.unique_item_code)
        : '',
      cidPath: route.currentRoute.value.query.cid_path
        ? decodeURIComponent(route.currentRoute.value.query.cid_path)
        : '',
      is_superdeal: route.currentRoute.value.query?.is_superdeal || '',
      adsType: route.currentRoute.value.query?.type || 'price',
      ruleForm: {
        dateStart: '',
        dateEnd: ''
      },
      formRef: null
    })
    const validatePass = (rule, value, callback) => {
      if (!state.dateStart || !state.dateEnd) {
        callback(new Error($t('$compare_info7')))
      } else {
        const flag1 = dateIsSameOrBefore(state.dateStart, state.dateEnd)
        if (!flag1) {
          callback(new Error($t('$compare_info7')))
          return
        }
        const flag2 = dayRangInMonth(state.dateStart, state.dateEnd, 14)
        if (!flag2) {
          callback(new Error($t('$compare_info6')))
          return
        }
        callback()
      }
    }
    const rules = reactive({
      date: [
        {
          validator: validatePass,
          trigger: 'blur'
        }
      ]
    })
    const submitForm = debounce(async () => {
      if (state.formRef) {
        try {
          await state.formRef.validate()
          getData('search', '')
        } catch (error) {}
      }
    }, 500)
    if (state.market === 'yahoo') {
      state.typeList.splice(3, 1)
    }
    const defaultSort = ref({
      prop: 'update_date',
      order: 'descending'
    })
    const now = new Date()
    if (
      new Date(state.dateStart).getTime() >
        new Date(
          getLocal(state.market + 'shop-dateRange')?.dayRange?.end
        ).getTime() ||
      new Date(state.dateStart).getTime() <
        new Date(
          getLocal(state.market + 'shop-dateRange')?.dayRange?.start
        ).getTime()
    ) {
      state.dateStart = getLocal(
        state.market + 'shop-dateRange'
      )?.dayRange?.start
      state.dateEnd = getLocal(state.market + 'shop-dateRange')?.dayRange?.end
    }
    if (
      !state.dateStart ||
      new Date(state.dateStart).getTime() <
        new Date(
          getLocal(state.market + 'shop-dateRange').dayRange.start
        ).getTime() ||
      new Date(state.dateStart).getTime() >
        new Date(
          getLocal(state.market + 'shop-dateRange').dayRange.end
        ).getTime()
    ) {
      state.dateStart = dayjs(
        new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)
      ).format('YYYY-MM-DD')
      if (
        new Date(state.dateStart).getTime() > new Date(state.dateEnd).getTime()
      ) {
        state.dateEnd = state.dateStart
      }
    }
    if (
      !state.dateEnd ||
      new Date(state.dateEnd).getTime() >
        new Date(
          getLocal(state.market + 'shop-dateRange').dayRange.end
        ).getTime() ||
      new Date(state.dateEnd).getTime() <
        new Date(
          getLocal(state.market + 'shop-dateRange').dayRange.start
        ).getTime()
    ) {
      state.dateEnd = dayjs(now.getTime() - 3600 * 24 * 2 * 1000).format(
        'YYYY-MM-DD'
      )
      if (
        new Date(state.dateStart).getTime() > new Date(state.dateEnd).getTime()
      ) {
        state.dateEnd = state.dateStart
      }
    }
    const params = reactive({
      date_start: state.dateStart,
      date_end: state.dateEnd,
      cid_path: state.cidPath,
      track_type: state.type,
      unique_item_codes: state.unique_item_code ? [state.unique_item_code] : [],
      platform_shop_codes: state.platform_shop_code
        ? [state.platform_shop_code]
        : [],
      market: state.market,
      is_superdeal: state.is_superdeal,
      sort_type: 'update_date',
      order_type: 'desc'
    })
    getTableName()
    function getTableName() {
      if (params.track_type === 'price') {
        state.tableName = [
          // img 商品名 单品确认 category 旧价格 新价格 日期
          {
            label: $t('$itemName'),
            width: 80,
            render(h, scope) {
              return (
                <div class="img-div">
                  <img
                    class="img-pointer"
                    src={scope.item_image}
                    width="60"
                    height="60"
                    onClick={() => addItem(scope)}
                  />
                </div>
              )
            }
          },
          {
            label: $t('$itemName'),
            width: 'auto',
            minWidth: 300,
            render(h, scope) {
              return (
                <div class="table-title">
                  <a
                    target="_blank"
                    href={scope.item_url}
                    v-html={scope.item_title}
                  ></a>
                </div>
              )
            }
          },
          {
            label: $t('$confirmItem'),
            minWidth: 100,
            fitColumn: true,
            render(h, scope) {
              return (
                <span
                  class="shop-hover-underline"
                  onClick={() => {
                    goToPath('confirm', scope)
                  }}
                >
                  {$t('$confirmItem')}
                </span>
              )
            }
          },
          {
            label: $t('$category'),
            width: 180,
            render(h, scope) {
              return h(
                <div class="table-category">
                  {scope?.category
                    ? Object.keys(scope?.category)?.map((item, index) => (
                        <span>
                          {' '}
                          {index > 0 ? <span class="red">»</span> : ''}{' '}
                          <span
                            class="table-title"
                            onClick={() => {
                              goToPath('goBack', item)
                            }}
                          >
                            {scope?.category[item]}
                          </span>
                        </span>
                      ))
                    : ''}
                </div>
              )
            }
          },
          {
            label: $t('$oldPrice'),
            width: 150,
            prop: 'pre_price',
            align: 'right',
            fitColumn: true,
            render(h, scope) {
              return (
                <span class="table-price">{numFormat(scope.pre_price)}</span>
              )
            }
          },
          {
            label: $t('$newPrice'),
            width: 150,
            prop: 'after_price',
            fitColumn: true,
            align: 'right',
            render(h, scope) {
              return (
                <span class="table-price">
                  {numFormat(scope.after_price)}
                  <i
                    class={
                      scope.after_price > scope.pre_price
                        ? 'fa fa-2x fa-arrow-up up-icon'
                        : 'fa fa-2x fa-arrow-down down-icon'
                    }
                  ></i>
                </span>
              )
            }
          },
          {
            label: $t('$AdjustDate'),
            headerRender(h, scope) {
              return (
                <div>
                  <span>{$t('$AdjustDate')}</span>
                  <Tooltip msg="価格が変更された日"></Tooltip>
                </div>
              )
            },
            prop: 'update_date',
            width: 200,
            sortable: 'custom'
          }
        ]
      } else if (params.track_type === 'title') {
        state.tableName = [
          // img 商品名 单品确认 category 旧商品名， 現在価格 日期
          {
            label: $t('$itemName'),
            width: 80,
            render(h, scope) {
              return (
                <img
                  class="img-pointer"
                  src={scope.item_image}
                  width="60"
                  height="60"
                  onClick={() => addItem(scope)}
                />
              )
            }
          },
          {
            label: $t('$shop_tableName16'),
            width: 'auto',
            minWidth: 300,
            render(h, scope) {
              return (
                <div class="table-title">
                  <a target="_blank" href={scope.item_url}>
                    <HtmlText
                      text={getHtml(scope.pre_title, scope.after_title, 'new')}
                    ></HtmlText>
                  </a>
                </div>
              )
            }
          },
          {
            label: $t('$confirmItem'),
            width: 100,
            render(h, scope) {
              return (
                <span
                  class="shop-hover-underline"
                  onClick={() => {
                    goToPath('confirm', scope)
                  }}
                >
                  {$t('$confirmItem')}
                </span>
              )
            }
          },
          {
            label: $t('$category'),
            width: 180,
            render(h, scope) {
              return h(
                <div class="table-category">
                  {scope?.category
                    ? Object.keys(scope?.category)?.map((item, index) => (
                        <span>
                          {' '}
                          {index > 0 ? <span class="red">»</span> : ''}{' '}
                          <span
                            class="table-title"
                            onClick={() => {
                              goToPath('goBack', item)
                            }}
                          >
                            {scope?.category[item]}
                          </span>
                        </span>
                      ))
                    : ''}
                </div>
              )
            }
          },
          {
            label: $t('$shop_old_item_name'),
            width: 'auto',
            minWidth: 300,
            render(h, scope) {
              return h(
                <HtmlText
                  text={getHtml(scope.pre_title, scope.after_title, 'pre')}
                ></HtmlText>
              )
            }
          },
          {
            label: $t('$shop_now_item_price'),
            width: 150,
            align: 'right',
            prop: 'price',
            fitColumn: true
          },
          {
            label: $t('$AdjustDate'),
            headerRender(h, scope) {
              return (
                <div>
                  <span>{$t('$AdjustDate')}</span>
                  <Tooltip msg="商品名が変更された日"></Tooltip>
                </div>
              )
            },
            prop: 'update_date',
            width: 200,
            sortable: 'custom'
          }
        ]
      } else if (params.track_type === 'point') {
        state.tableName = [
          // img 商品名 category 日期
          {
            label: $t('$itemName'),
            width: 80,
            render(h, scope) {
              return (
                <img
                  class="img-pointer"
                  src={scope.item_image}
                  width="60"
                  height="60"
                  onClick={() => addItem(scope)}
                />
              )
            }
          },
          {
            label: $t('$itemName'),
            width: 'auto',
            minWidth: 300,
            render(h, scope) {
              return (
                <div class="table-title">
                  <a
                    target="_blank"
                    href={scope.item_url}
                    v-html={scope.item_title}
                  ></a>
                </div>
              )
            }
          },
          {
            label: $t('$confirmItem'),
            minWidth: 100,
            fitColumn: true,
            render(h, scope) {
              return (
                <span
                  class="shop-hover-underline"
                  onClick={() => {
                    goToPath('confirm', scope)
                  }}
                >
                  {$t('$confirmItem')}
                </span>
              )
            }
          },
          {
            label: $t('$category'),
            width: 180,
            render(h, scope) {
              return h(
                <div class="table-category">
                  {scope?.category
                    ? Object.keys(scope?.category)?.map((item, index) => (
                        <span>
                          {' '}
                          {index > 0 ? <span class="red">»</span> : ''}{' '}
                          <span
                            class="table-title"
                            onClick={() => {
                              goToPath('goBack', item)
                            }}
                          >
                            {scope?.category[item]}
                          </span>
                        </span>
                      ))
                    : ''}
                </div>
              )
            }
          },
          {
            label: $t('$shop_tableName7'),
            width: 150,
            prop: 'pre_point',
            align: 'right',
            fitColumn: true,
            render(h, scope) {
              return (
                <span>
                  <span class={scope.point_flag === 1 ? 'isSuperdeal' : ''}>
                    {scope.pre_point ? scope.pre_point : ''}
                  </span>
                </span>
              )
            }
          },
          {
            label: $t('$shop_tableName8'),
            width: 150,
            prop: 'after_point',
            align: 'right',
            fitColumn: true,
            headerRender(h, scope) {
              return h(
                <span>
                  <span>{$t('$shop_tableName8')}</span>
                  <Tooltip msg={$t('$shop_point_tooltip')}></Tooltip>
                </span>
              )
            },
            render(h, scope) {
              return (
                <span>
                  <span class={scope.point_flag === 2 ? 'isSuperdeal' : ''}>
                    {scope.after_point ? scope.after_point : ''}
                  </span>
                </span>
              )
            }
          },
          {
            label: $t('$AdjustDate'),
            headerRender(h, scope) {
              return (
                <div>
                  <span>{$t('$AdjustDate')}</span>
                  <Tooltip msg="ポイントが変更された日"></Tooltip>
                </div>
              )
            },
            width: 200,
            prop: 'update_date',
            fitColumn: true,
            sortable: 'custom'
          }
        ]
      } else {
        let msg = ''
        if (params.track_type === 'new_item') {
          msg = '初回取得日'
        } else if (params.track_type === 'rank') {
          msg = 'ランク入り日'
        }
        state.tableName = [
          // img 商品名 category 日期
          {
            label: $t('$itemName'),
            width: 80,
            render(h, scope) {
              return (
                <img
                  class="img-pointer"
                  src={scope.item_image}
                  width="60"
                  height="60"
                  onClick={() => addItem(scope)}
                />
              )
            }
          },
          {
            label: $t('$itemName'),
            width: 'auto',
            minWidth: 300,
            render(h, scope) {
              return (
                <div class="table-title">
                  <a target="_blank" href={scope.item_url}>
                    {' '}
                    {scope.item_title}
                  </a>
                </div>
              )
            }
          },
          {
            label: $t('$category'),
            width: 180,
            render(h, scope) {
              return h(
                <div class="table-category">
                  {scope?.category
                    ? Object.keys(scope?.category)?.map((item, index) => (
                        <span>
                          {' '}
                          {index > 0 ? <span class="red">»</span> : ''}{' '}
                          <span
                            class="table-title"
                            onClick={() => {
                              goToPath('goBack', item)
                            }}
                          >
                            {scope?.category[item]}
                          </span>
                        </span>
                      ))
                    : ''}
                </div>
              )
            }
          },
          {
            label: $t('$price2'),
            width: 150,
            prop: 'price',
            fitColumn: true
          },
          {
            label: $t('$logDate'),
            headerRender(h, scope) {
              return h(
                <span>
                  <span>{$t('$logDate')}</span>
                  <Tooltip msg={msg}></Tooltip>
                </span>
              )
            },
            width: 200,
            prop: 'update_date',
            fitColumn: true,
            sortable: 'custom'
          }
        ]
      }
    }
    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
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
      apiFunc: getTrack,
      params,
      resultFunc: formatter,
      cancelMountedQuery: true
    })
    function formatter(data) {
      data.forEach((item, index) => {
        item.item_image = getSmallImg(state.market, item.item_image)
        item.price = numFormat(item.price)
      })
      return data
    }
    function getData(type, info) {
      if (type === 'order') {
        params.sort_type = info.prop
        params.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
        queryData(1, true)
      } else if (type === 'download') {
        NDownLoad(
          { ...params, dl_type: info },
          '/marketing/get-track-data',
          info
        )
      } else if (type === 'search') {
        params.date_start = state.dateStart
        params.date_end = state.dateEnd
        params.track_type = state.type
        params.cid_path = state.cidPath
        getTableName()
        queryData(1, true)
      }
    }
    function getCategory(category, title, flag) {
      state.cidPath = category
      if (flag) {
        getData('search', '')
      }
    }
    const tableTitle = computed(() => {
      const length = tableData.value.length || 0
      if (length > 0) {
        return $t('$shop_table_title', {
          value: totalNum.value,
          value1: (curPage.value - 1) * pageSize.value + 1,
          value2:
            curPage.value * pageSize.value > totalNum.value
              ? totalNum.value
              : curPage.value * pageSize.value
        })
      } else {
        return ''
      }
    })
    function headerMethod({ row, column, rowIndex, columnIndex }) {
      if (row[0].level === 1) {
        row[0].colSpan = 0
        row[1].colSpan = 2
        if (columnIndex === 0) {
          return { display: 'none' }
        }
      }
    }
    function goToPath(type, code) {
      if (type === 'confirm') {
        setShopSession(code.unique_item_code, code.item_title)
        router.push({
          name: 'marketTrack',
          query: {
            Cpage: state.market,
            date: state.date,
            platform_shop_code: encodeURIComponent(state.platform_shop_code),
            type: params.track_type,
            unique_item_code: encodeURIComponent(code.unique_item_code),
            date_start: params.date_start,
            date_end: params.date_end,
            cid_path: params.cid_path ? encodeURIComponent(params.cid_path) : ''
          }
        })
      } else if (type === 'goBack') {
        params.cid_path = code
        state.showCategory = false
        state.cidPath = code
        nextTick(() => {
          state.showCategory = true
        })
        queryData(1, true)
      }
    }
    function addItem(row) {
      state.compareRef.addItem(row)
    }
    function goToCompare() {
      router.push({
        name: 'shopItemCompare',
        query: {
          platform_shop_code:
            route.currentRoute.value.query?.platform_shop_code,
          Cpage: route.currentRoute.value.query?.Cpage
        }
      })
    }
    return {
      ...toRefs(state),
      getAllAuthPro,
      loading,
      getCategory,
      curPage,
      pageSize,
      tableData,
      tableTitle,
      totalNum,
      resData,
      getData,
      headerMethod,
      defaultSort,
      rules,
      submitForm,
      goToCompare
    }
  }
}
</script>
<style lang="scss" scoped>
.notice-track2 {
  left: 11px !important;
  top: 530px !important;
}
</style>
