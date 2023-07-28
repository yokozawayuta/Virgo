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
      :collapse="true"
    >
      <template #title>
        <q-icon
          name="fa fa-fw aj_panel-header-icon-primary fa-th-list"
        ></q-icon>
        {{ tableTitle }}
      </template>
      <template #content>
        <div class="table-content" v-loading="loading">
          <NTable
            border
            :tableName="tableName"
            :tableData="tableData"
            :headerMethod="headerMethod"
          >
            <template #empty>
              {{ $t('$noData') }}
            </template>
          </NTable>
        </div>
        <div class=".shop-pagination-contentt">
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
  </ResultFrame>
</template>
<script>
import { computed, reactive, toRefs } from 'vue'
import { useRouter } from 'vue-router'

import dayjs from 'dayjs'
import { debounce } from 'lodash'

import { getTrack } from 'src/api/shop/shop.js'
import { $t } from 'src/boot/i18n'
import { dateIsSameOrBefore, dayRangInMonth, getHtml } from 'src/util/diff'
import { NDownLoad } from 'src/util/download'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { numFormat } from 'src/util/numFormat'

import ChartFrame from 'src/components/ChartFrame'
import ConditionFrame from 'src/components/ConditionFrame'
import NTable from 'src/components/NTable'
import ResultFrame from 'src/components/ResultFrame'
import Tooltip from 'src/components/Tooltip.vue'
import NDatePicker from 'src/components/form/NDatePicker.vue'
import NSelect from 'src/components/form/NSelect.vue'

import HtmlText from '../component/htmlText.vue'
import { getCompareShop } from '../list/compare/compare'
export default {
  //   路由接收参数 platform_shop_code, type, date_start, date_end,unique_item_code
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NTable,
    NSelect,
    NDatePicker
  },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      typeList: [
        { label: $t('$price2'), value: 'price' },
        { label: $t('$shop_change_name'), value: 'title' },
        { label: $t('$point'), value: 'point' }
      ],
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
      isSuperdeal: route.currentRoute.value.query?.is_superdeal || '',
      type: route.currentRoute.value.query?.type || 'price',
      unique_item_code: route.currentRoute.value.query.unique_item_code
        ? decodeURIComponent(route.currentRoute.value.query.unique_item_code)
        : '',
      platform_shop_code: route.currentRoute.value.query.platform_shop_code
        ? decodeURIComponent(route.currentRoute.value.query.platform_shop_code)
        : '',
      cidPath: route.currentRoute.value.query.cid_path
        ? decodeURIComponent(route.currentRoute.value.query.cid_path)
        : '',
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
    }, 1000)
    const now = new Date()
    if (
      !state.dateStart ||
      new Date(state.dateStart).getTime() <
        new Date(getCompareShop('shop-dateRange').dayRange.start).getTime() ||
      new Date(state.dateStart).getTime() >
        new Date(getCompareShop('shop-dateRange').dayRange.end).getTime()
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
        new Date(getCompareShop('shop-dateRange').dayRange.end).getTime() ||
      new Date(state.dateEnd).getTime() <
        new Date(getCompareShop('shop-dateRange').dayRange.start).getTime()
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
      date_end: state.dateEnd || '',
      track_type: state.type,
      is_superdeal: state.isSuperdeal || '',
      unique_item_codes: state.unique_item_code ? [state.unique_item_code] : [],
      platform_shop_codes: state.platform_shop_code
        ? [state.platform_shop_code]
        : [],
      cid_path: state.cidPath,
      market: state.market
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
              return <img src={scope.item_image} width="60" height="60" />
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
          // {
          //   label: $t('$confirmItem'),
          //   width: 100,
          //   render(h, scope) {
          //     return (
          //       <span>{$t('$confirmItem')}</span>
          //     )
          //   }
          // },
          {
            label: $t('$category'),
            minWidth: 200,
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
                              goToPath(item)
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
            width: 120,
            prop: 'pre_price',
            fitColumn: true
          },
          {
            label: $t('$newPrice'),
            width: 120,
            prop: 'after_price',
            fitColumn: true,
            render(h, scope) {
              return (
                <span class="table-price">
                  {scope.after_price}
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
            prop: 'update_date',
            minWidth: 100
          }
        ]
      } else if (params.track_type === 'title') {
        state.tableName = [
          // img 商品名 单品确认 category 旧商品名， 現在価格 日期
          {
            label: $t('$itemName'),
            width: 80,
            render(h, scope) {
              return <img src={scope.item_image} width="60" height="60" />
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
                    <HtmlText
                      text={getHtml(scope.pre_title, scope.after_title, 'new')}
                    ></HtmlText>
                  </a>
                </div>
              )
            }
          },
          // {
          //   label: $t('$confirmItem'),
          //   width: 100,
          //   render(h, scope) {
          //     return (
          //       <span>{$t('$confirmItem')}</span>
          //     )
          //   }
          // },
          {
            label: $t('$category'),
            minWidth: 150,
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
                              goToPath(item)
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
            minWidth: 300,
            prop: 'pre_title',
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
            width: 100,
            prop: 'price',
            fitColumn: true
          },
          {
            label: $t('$AdjustDate'),
            prop: 'update_date',
            width: 100
          }
        ]
      } else {
        state.tableName = [
          // img 商品名 category 日期
          {
            label: $t('$itemName'),
            width: 80,
            render(h, scope) {
              return <img src={scope.item_image} width="60" height="60" />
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
            label: $t('$category'),
            minWidth: 200,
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
                              goToPath(item)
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
            width: 120,
            fitColumn: true,
            prop: 'pre_point',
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
            width: 120,
            prop: 'after_point',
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
            prop: 'update_date',
            with: 100
          }
        ]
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
      apiFunc: getTrack,
      params,
      resultFunc: formatter
    })
    function formatter(data) {
      data.forEach((item, index) => {
        item.item_image = getSmallImg(state.market, item.item_image)
        item.price = numFormat(item.price)
        item.pre_price = numFormat(item.pre_price)
        item.after_price = numFormat(item.after_price)
      })
      return data
    }
    function getData(type, info) {
      if (type === 'download') {
        NDownLoad(
          { ...params, dl_type: info },
          '/marketing/get-track-data',
          info
        )
      } else if (type === 'search') {
        params.date_start = state.dateStart
        params.date_end = state.dateEnd
        params.track_type = state.type
        params.is_superdeal = state.isSuperdeal
        queryData(1, true)
        getTableName()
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
    function goToPath(code) {
      params.cid_path = code
      queryData(1, true)
    }
    return {
      ...toRefs(state),
      loading,
      curPage,
      pageSize,
      tableData,
      tableTitle,
      totalNum,
      resData,
      getData,
      headerMethod,
      rules,
      submitForm
    }
  }
}
</script>
