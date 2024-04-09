<template>
  <div class="main-box">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form
        label-width="120px"
        label-position="left"
        class="shop-form"
        :model="ruleForm"
        :rules="rules"
        ref="formRef"
      >
        <el-form-item :label="$t('$shop_detail_1')" prop="date">
          <NDatePicker v-model="dateStart"></NDatePicker>
          〜
          <NDatePicker v-model="dateEnd"></NDatePicker>
        </el-form-item>
        <div class="b-flex">
          <NButton colorType="blue" @click="submitForm">
            {{ $t('$shop_detail_2') }}
          </NButton>
        </div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <ChartFrame @download="download">
        <template #title>
          <div class="title">
            <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
            {{ $t('$shop_detail_3') }}
          </div>
        </template>
        <template #content>
          <NTable
            :tableName="tableName"
            :tableData="tableData"
            border
            class="table-main"
            v-loading2="loading"
          >
            <template #empty>
              <div style="color: #000">
                {{ $t('$scale_table9') }}
              </div>
            </template>
          </NTable>
        </template>
      </ChartFrame>
    </ResultFrame>
  </div>
</template>
<script>
// ショップ分析詳細 => 広告解析
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { cloneDeep, debounce } from 'lodash'

import { shopAdsAnalysis, MARKETING_URL } from 'src/api/marketing.js'
import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import store from 'src/store/index.js'
import {
  dateIsSameOrBefore,
  dayRangInMonth,
  filterParams
} from 'src/util/diff.js'
import { NDownLoad } from 'src/util/download'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import NTable from 'src/components/NTable'
import ResultFrame from 'src/components/ResultFrame'
import Tooltip from 'src/components/Tooltip'
import NDatePicker from 'src/components/form/NDatePicker'

import { colorExplosive } from '../commonJs/colorExplosive.js'
import { disabledDate, initDate } from '../commonJs/date.js'
import AdIcon from '../component/adIcon/AdIcon.vue'
import RakutenPlanIcon from '../component/rakutenPlanIcon/RakutenPlanIcon'

export default {
  name: 'ShopAds',
  components: {
    ConditionFrame,
    ResultFrame,
    NTable,
    ChartFrame,
    NDatePicker,
    NButton
  },
  props: {},
  setup() {
    const route = useRoute()
    // 如过没有shopcode 转调至error
    if (route.query.platform_shop_codes) {
      router.push({ name: '404' })
    }
    const state = reactive({
      ...initDate(route.query?.Cpage || 'rakuten'),
      market: route.query?.Cpage || 'rakuten',
      platform_shop_code: decodeURIComponent(route.query.platform_shop_code),
      tableData: [],
      tableName: [],
      loading: false,
      ruleForm: {
        dateStart: '',
        dateEnd: ''
      },
      formRef: null
    })
    if (store.getters['item/getShopDetailTime'].length > 0) {
      const [startTime, endTime] = store.getters['item/getShopDetailTime']
      state.dateStart = startTime
      state.dateEnd = endTime
    }
    const validatePass = (rule, value, callback) => {
      if (!state.dateStart || !state.dateEnd) {
        callback(new Error($t('$compare_info7')))
      } else {
        const flag1 = dateIsSameOrBefore(state.dateStart, state.dateEnd)
        if (!flag1) {
          callback(new Error($t('$compare_info7')))
          return
        }
        const flag2 = dayRangInMonth(state.dateStart, state.dateEnd, 2)
        if (!flag2) {
          callback(new Error($t('$compare_info5')))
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
          store.commit('item/setShopDetailDayTime', [
            state.dateStart,
            state.dateEnd
          ])
          getData()
        } catch (error) {}
      }
    }, 1000)
    const tableNameList = [
      {
        label: $t('$shop_detail_1'),
        prop: 'date',
        minWidth: 50
      },
      {
        width: 100,
        align: 'right',
        headerRender() {
          let msg
          if (state.market === 'rakuten') {
            msg = $t('$shop_detail_54')
          } else {
            msg = $t('$shop_detail_5')
          }
          return (
            <div class="render-header-row ">
              <div class="render-header-right">
                <span>{$t('$scale_bar2')}</span>
                <span>{$t('$stat_k_money_unit')}</span>
              </div>
              <Tooltip msg={msg}></Tooltip>
            </div>
          )
        },
        prop: 'sales'
      },
      {
        headerRender() {
          return (
            <div class="render-header-row ">
              <div class="render-header-right">
                <span>{$t('$shop_list_48')}</span>
                <span>{$t('$shop_list_49')}</span>
              </div>
              <Tooltip msg={$t('$shop_detail_7')}></Tooltip>
            </div>
          )
        },
        width: 70,
        fitColumn: true,
        render(h, row) {
          if (row.explosive_index >= 2) {
            return (
              <span
                class="click-span"
                onClick={() => jumpToShopItemList(row.date)}
              >
                {$t('$shop_detail_8')}(
                <span class={colorExplosive(row.explosive_index)}>
                  {row.explosive_index}
                </span>
                )
              </span>
            )
          } else {
            return (
              <span
                class="click-span"
                onClick={() => jumpToShopItemList(row.date)}
              >
                {$t('$shop_detail_9')}
              </span>
            )
          }
        }
      },
      {
        label: $t('$shop_detail_10'),
        prop: 'date',
        minWidth: 70,
        fitColumn: true,
        render(h, row) {
          if (row.rakuten_event && row.rakuten_event.length > 0) {
            const result = []
            row.rakuten_event.forEach((item) => {
              result.push(
                <RakutenPlanIcon
                  type={item.type}
                  title={item.title}
                ></RakutenPlanIcon>
              )
            })
            return <div>{result}</div>
          }
        }
      },
      {
        label: $t('$shop_detail_11'),
        minWidth: 130,
        render(h, row) {
          const result = []
          Object.keys(row.shop_ad || {}).forEach((key) => {
            result.push(
              <AdIcon
                type={key}
                value={row.shop_ad[key]}
                onClick={() => jumpToAds(row.date, 'shop', key)}
                style="cursor:pointer"
              ></AdIcon>
            )
          })
          return <div>{result}</div>
        }
      },
      {
        label: $t('$shop_detail_12'),
        minWidth: 130,
        render(h, row) {
          const result = []
          Object.keys(row.item_ad || {}).forEach((key) => {
            result.push(
              <AdIcon
                type={key}
                value={row.item_ad[key]}
                onClick={() => jumpToAds(row.date, 'item', key)}
                style="cursor:pointer"
              ></AdIcon>
            )
          })
          return <div>{result}</div>
        }
      },
      {
        label: $t('$shop_detail_13'),
        width: 80,
        align: 'right',
        fitColumn: true,
        headerRender() {
          return (
            <div class="render-header-right">
              <span>{$t('$itemName')}</span>
              <span>{$t('$shop_list_37')}</span>
            </div>
          )
        },
        render(h, row) {
          return (
            <span
              class="click-span"
              onClick={() => jumpToTrack(row.date, 'title')}
            >
              {row.title_change_count}
            </span>
          )
        }
      },
      {
        label: $t('$shop_detail_14'),
        width: 80,
        align: 'right',
        fitColumn: true,
        headerRender() {
          return (
            <div class="render-header-right">
              <span>{$t('$price2')}</span>
              <span>{$t('$shop_list_37')}</span>
            </div>
          )
        },
        render(h, row) {
          return (
            <span
              class="click-span"
              onClick={() => jumpToTrack(row.date, 'price')}
            >
              {row.price_change_count}
            </span>
          )
        }
      },
      {
        minWidth: 100,
        align: 'right',
        render(h, row) {
          return (
            <span
              class="click-span"
              onClick={() => jumpToTrack(row.date, 'point')}
            >
              {row.point_change_count}
            </span>
          )
        },
        headerRender() {
          if (state.market === 'rakuten') {
            return (
              <div class="render-header-row ">
                <div class="render-header-right">
                  <span>{$t('$point')}</span>
                  <span>{$t('$shop_list_491')}</span>
                </div>
                <Tooltip msg={$t('$shop_detail_16')}></Tooltip>
              </div>
            )
          } else {
            return (
              <div class="render-header-row ">
                <div class="render-header-right">
                  <span>{$t('$point')}</span>
                  <span>{$t('$shop_list_491')}</span>
                </div>
              </div>
            )
          }
        }
      },
      {
        minWidth: 100,
        align: 'right',
        render(h, row) {
          return (
            <span
              class="click-span"
              onClick={() => jumpToTrack(row.date, 'point', 1)}
            >
              {row.super_deal}
            </span>
          )
        },
        headerRender() {
          return (
            <div class="render-header-row ">
              <div class="render-header-right">
                <span>{$t('$shop_detail_171')}</span>
                <span>{$t('$shop_detail_172')}</span>
              </div>
              <Tooltip msg={$t('$shop_detail_18')}></Tooltip>
            </div>
          )
        }
      },
      {
        align: 'right',
        prop: 'shop_point',
        minWidth: 70,
        headerRender() {
          return (
            <div class="render-header-row ">
              <div class="render-header-right">
                <span>{$t('$shop_list_30')}</span>
                <span>{$t('$point')}</span>
              </div>
            </div>
          )
        }
      },
      {
        align: 'right',
        minWidth: 90,
        headerRender() {
          return (
            <div class="render-header-row ">
              <div class="render-header-right">
                <span>{$t('$shop_detail_201')}</span>
                <span>{$t('$shop_list_28')}</span>
              </div>
            </div>
          )
        },
        render(h, row) {
          return (
            <span
              class="click-span"
              onClick={() => jumpToTrack(row.date, 'rank')}
            >
              {row.new_item_count}
            </span>
          )
        }
      }
    ]

    function getTableName() {
      state.tableName = cloneDeep(tableNameList)
      if (state.market === 'yahoo') {
        state.tableName.splice(3, 1)
        state.tableName.splice(8, 2)
      }
    }
    getTableName()

    function format(result) {
      result.forEach((item) => {
        item.sales = numFormat(item.sales / 1000)
        item.title_change_count = numFormat(item.title_change_count)
        item.price_change_count = numFormat(item.price_change_count)
        item.point_change_count = numFormat(item.point_change_count)
        item.new_item_count = numFormat(item.new_item_count)
        item.super_deal = numFormat(item.super_deal)
        item.shop_point = numFormat(item.shop_point)
      })
      return result
    }

    function getData() {
      const params = {
        market: state.market,
        date_start: state.dateStart,
        date_end: state.dateEnd,
        platform_shop_code: state.platform_shop_code
      }
      state.loading = true
      shopAdsAnalysis(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.tableData = format(res.data.data.list)
          }
        })
        .catch(() => {})
        .finally(() => {
          state.loading = false
        })
    }

    onMounted(() => {
      getData()
    })

    function download(type) {
      const params = {
        market: state.market,
        date_start: state.dateStart,
        date_end: state.dateEnd,
        platform_shop_code: state.platform_shop_code,
        dl_type: type
      }
      NDownLoad(params, MARKETING_URL.SHOPADANALYSIS, type)
    }

    function jumpToTrack(date, type, superDeal) {
      const params = {
        Cpage: state.market,
        date,
        type,
        platform_shop_code: encodeURIComponent(state.platform_shop_code)
      }
      if (superDeal) {
        params.is_superdeal = 1
      }
      router.push({ name: 'marketTrack', query: filterParams({ ...params }) })
    }

    function jumpToShopItemList(date) {
      const params = {
        Cpage: state.market,
        date,
        platform_shop_code: encodeURIComponent(state.platform_shop_code)
      }
      router.push({
        name: 'analysisItemList',
        query: filterParams({ ...params })
      })
    }

    function jumpToAds(date, type, adType) {
      const params = {
        Cpage: state.market,
        date,
        type: adType,
        platform_shop_code: encodeURIComponent(state.platform_shop_code)
      }
      if (type === 'shop') {
        router.push({
          name: 'analysisShopAd',
          query: filterParams({ ...params })
        })
      } else {
        router.push({
          name: 'analysisItemAd',
          query: filterParams({ ...params })
        })
      }
    }

    return {
      ...toRefs(state),
      getData,
      download,
      disabledDate,
      rules,
      submitForm
    }
  }
}
</script>
