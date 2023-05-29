<template>
  <div class="main-box">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form label-width="120px" label-position="left" class="shop-form">
        <el-form-item label="日時">
          <NDatePicker v-model="dateStart" :disabled-date="disabledDate"></NDatePicker>
          ~
          <NDatePicker v-model="dateEnd" :disabled-date="disabledDate"></NDatePicker>
        </el-form-item>
        <div class="b-flex"><NButton colorType="blue" @click="getData">検索</NButton></div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <ChartFrame @download="download">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-list"></q-icon>
           リスト
        </div>
      </template>
        <template #content>
          <NTable :tableName="tableName" :tableData="tableData" border v-loading="loading">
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
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import { reactive, toRefs, onMounted } from 'vue'
import { colorExplosive } from '../commonJs/colorExplosive.js'
import RakutenPlanIcon from '../component/rakutenPlanIcon/RakutenPlanIcon'
import AdIcon from '../component/adIcon/AdIcon.vue'
import { cloneDeep } from 'lodash'
import { numFormat } from 'src/util/numFormat.js'
import { shopAdsAnalysis, MARKETING_URL } from 'src/api/marketing.js'
import { useRoute } from 'vue-router'
import router from 'src/router/index.js'
import { NDownLoad } from 'src/util/download'
import NTable from 'src/components/NTable'
import ChartFrame from 'src/components/ChartFrame'
import NDatePicker from 'src/components/form/NDatePicker'
import NButton from 'src/components/NButton'
import { disabledDate, initDate } from '../commonJs/date.js'
import { filterParams } from 'src/util/diff.js'
import Tooltip from 'src/components/Tooltip'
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
      ...initDate(),
      market: route.query?.Cpage || 'rakuten',
      platform_shop_code: decodeURIComponent(route.query.platform_shop_code),
      tableData: [],
      tableName: [],
      loading: false
    })

    const tableNameList = [
      {
        label: '日時',
        prop: 'date',
        width: 'auto'
      },
      {
        width: 150,
        headerRender() {
          return (
            <div>
              <span>売上指数（千円）</span>
              <Tooltip msg="Yahooのランキング順位、レビュー数、価格、トレンドから算出した過去の売上推定値です"></Tooltip>
            </div>
          )
        },
        prop: 'sales'
      },
      {
        headerRender() {
          return (
            <div>
              <span>上昇指数</span>
              <Tooltip msg="上昇指数は、過去7日間の売上指数の平均値と該当日の売上指数の比率が確認できます。"></Tooltip>
            </div>
          )
        },
        width: 150,
        render(h, row) {
          if (row.explosive_index >= 2) {
            return (
              <span class="click-span" onClick={() => jumpToShopItemList(row.date) }>
                上昇(
                <span class={colorExplosive(row.explosive_index)}>
                  {row.explosive_index}
                </span>
                )
              </span>
            )
          } else {
            return <span class="click-span" onClick={() => jumpToShopItemList(row.date) }>詳細</span>
          }
        }
      },
      {
        label: '楽天企画',
        prop: 'date',
        width: 150,
        fitColumn: true,
        render(h, row) {
          if (row.rakuten_event && row.rakuten_event.length > 0) {
            const result = []
            row.rakuten_event.forEach(item => {
              result.push(<RakutenPlanIcon
                type={item.type}
                title={item.title}
              ></RakutenPlanIcon>)
            })
            return (
              <div style="display:flex">{result}</div>
            )
          }
        }
      },
      {
        label: 'ショップ広告',
        prop: 'date',
        width: 150,
        fitColumn: true,
        render(h, row) {
          const result = []
          Object.keys(row.shop_ad || {}).forEach((key) => {
            result.push(<AdIcon type={key} value={row.shop_ad[key]} onClick={() => jumpToAds(row.date, 'shop', key)} style="cursor:pointer"></AdIcon>)
          })
          return <div style="display:flex">{result}</div>
        }
      },
      {
        label: '商品広告',
        prop: 'date',
        width: 150,
        fitColumn: true,
        render(h, row) {
          const result = []
          Object.keys(row.item_ad || {}).forEach((key) => {
            result.push(<AdIcon type={key} value={row.item_ad[key]} onClick={() => jumpToAds(row.date, 'item', key)} style="cursor:pointer"></AdIcon>)
          })
          return <div style="display:flex">{result}</div>
        }
      },
      {
        label: '商品名変更数',
        width: 150,
        render(h, row) {
          return <span class="click-span" onClick={() => jumpToTrack(row.date, 'title')}>{row.title_change_count}</span>
        }
      },
      {
        label: '価格変更数',
        width: 150,
        render(h, row) {
          return <span class="click-span" onClick={() => jumpToTrack(row.date, 'price')}>{row.price_change_count}</span>
        }
      },
      {
        width: 150,
        render(h, row) {
          return <span class="click-span" onClick={() => jumpToTrack(row.date, 'point')}>{row.point_change_count}</span>
        },
        headerRender() {
          if (state.market === 'rakuten') {
            return (
              <div>
                <span>ポイント変更数</span>
                <Tooltip msg="ポイントを変更した商品数です。(スーパーDEALによる変更も含む)"></Tooltip>
              </div>
            )
          } else {
            return <span>ポイント変更数</span>
          }
        }
      },
      {
        width: 150,
        render(h, row) {
          return <span class="click-span" onClick={() => jumpToTrack(row.date, 'point', 1)}>{row.super_deal}</span>
        },
        headerRender() {
          return (
            <div>
              <span>スーパーDEAL</span>
              <Tooltip msg="スーパーDEALとなった商品数です"></Tooltip>
            </div>
          )
        }
      },
      {
        label: 'ショップポイント',
        prop: 'shop_point',
        width: 150
      },
      {
        label: '新ランク入り商品数',
        width: 150,
        render(h, row) {
          return <span class="click-span" onClick={() => jumpToTrack(row.date, 'rank')}>{row.new_item_count}</span>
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
      shopAdsAnalysis(params).then(res => {
        if (res.data.code === 20000) {
          state.tableData = format(res.data.data.list)
        }
      }).finally(() => {
        state.loading = false
      })
    }

    onMounted(() => { getData() })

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
      router.push({ name: 'track', query: filterParams({ ...params }) })
    }

    function jumpToShopItemList(date) {
      const params = {
        Cpage: state.market,
        date,
        platform_shop_code: encodeURIComponent(state.platform_shop_code)
      }
      router.push({ name: 'AnalysisItemList', query: filterParams({ ...params }) })
    }

    function jumpToAds(date, type, adType) {
      const params = {
        Cpage: state.market,
        date,
        type: adType,
        platform_shop_code: encodeURIComponent(state.platform_shop_code)
      }
      if (type === 'shop') {
        router.push({ name: 'AnalysisShopAd', query: filterParams({ ...params }) })
      } else {
        router.push({ name: 'AnalysisItemAd', query: filterParams({ ...params }) })
      }
    }

    return {
      ...toRefs(state),
      getData,
      download,
      disabledDate
    }
  }
}
</script>
<style lang="scss" scoped></style>
