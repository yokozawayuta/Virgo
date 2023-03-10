<template>
  <div class="index">
    <div class="breadCrumb">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0"> > </span>
        <span>{{ item }}</span>
      </template>
    </div>

    <div class="mainBox" v-loading="loading">
      <ConditionFrame icon="fas fa-sliders-h">
        <el-row>
          <el-col :span="8" class="minWidth">
            <span class="label">追跡中から検索</span>
            <NInputWithBtn
              v-model="shopName"
              buttonLabel="検索"
              @click="handlefilterNoticeShop"
              style="width: 248px"
              placeholder="ショップ名を入力"
            ></NInputWithBtn>
          </el-col>
          <el-col :span="8" class="minWidth">
            <span class="label">ショップ追跡 </span>
            <NInputWithBtn
              v-model="shopUrl"
              buttonLabel="追加"
              @click="showAddNoticeShopDialog"
              style="width: 248px"
              placeholder="ショップURLを入力"
            ></NInputWithBtn>
          </el-col>
          <el-col :span="8" class="b-flex">
            <NButton colorType="green" class="btnMargin2" style="width: 149px">
              <a :href="url.url3"> <q-icon name="fas fa-search"></q-icon>ショップ検索 </a>
            </NButton>
            <NButton class="btnMargin"><a :href="url.url4">改名追跡中リスト</a></NButton>
            <NButton class="btnMargin"><a :href="url.url5">価格追跡中リスト</a></NButton>
          </el-col>
        </el-row>
      </ConditionFrame>
      <ResultFrame>
        <div class="b-flex">
          <div :class="['tab2', 'active2']">
            <a :href="url.url1">
              <q-icon name="fas fa-cubes"></q-icon>
              販売サマリー
            </a>
          </div>
          <div :class="['tab2', 'noborderLeft']">
            <a :href="url.url2">
              <q-icon name="fas fa-chart-line"></q-icon>
              広告・施策状況
            </a>
          </div>
        </div>
        <ChartFrame>
          <template #title>
            <q-icon name="fas fa-list"></q-icon>&nbsp;追加済みショップ(9/50)
          </template>
          <template #btns>
            <NButton colorType="white" class="btnMargin"> 並替 </NButton>
            <NButton colorType="white" class="btnMargin" @click="download('is_csv')">
              <q-icon name="fas fa-download"></q-icon>XLS DL
            </NButton>
            <NButton colorType="white" class="btnMargin" @click="download('is_xls')">
              <q-icon name="fas fa-download"></q-icon>CSV DL</NButton
            >
            <NButton
              colorType="white"
              class="btnMargin lastMargin"
              @click="deleteNoticeShop"
              >削除</NButton
            >
          </template>

          <template #content>
            <NTable
              :tableName="tableName"
              :tableData="result"
              :multipleSelect="false"
              @checkSelect="deleteNoticeShop"
              v-loading="loading"
            ></NTable>
          </template>
        </ChartFrame>
      </ResultFrame>
    </div>

    <Compare></Compare>

    <NDialog v-model="dialogShow" style="width: 360px" :show-close="false" top="30vh">
      <template #header>
        <div class="dialogTitle">要注意!</div>
      </template>
      <div class="dialogText">
        <p>既に9店舗が登録されており、</p>
        <p>残り41店舗を追加することができます。</p>
        <p style="marign-bottom: none">
          ショップ分析に追加登録しますか？<br />
          (追加後30日間は一覧から削除できません。)
        </p>
        <div class="dialogFooter" style="margin-bottom: 1.75em">
          <NButton
            colorType="orange"
            style="width: 120px; color: black"
            @click="cancelDialog('dialogShow')"
          >
            Cancel
          </NButton>
          <NButton
            colorType="orange"
            style="width: 120px; color: black"
            @click="addNoticeShop"
            class="q-ml-md"
          >
            OK
          </NButton>
        </div>
      </div>
    </NDialog>

    <NDialog v-model="apiDialogShow" style="width: 360px" :show-close="false" top="30vh">
      <template #header>
        <div class="dialogTitle">{{ apiDialogHeader }}</div>
      </template>
      <div class="dialogText">{{ apiDialogMsg }}</div>
      <template #footer>
        <div class="dialogFooter">
          <NButton
            colorType="orange"
            style="width: 120px; color: black"
            @click="apiDialogBtnFunc"
          >
            OK
          </NButton>
        </div>
      </template>
    </NDialog>
  </div>
</template>
<script>
import ConditionFrame from 'src/components/ConditionFrame'
import NInputWithBtn from 'src/components/NInputWithBtn'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import Compare from '../compare/Compare'
import NTable from 'src/components/NTable'
import NDialog from 'src/components/NDialog'
import Chart from './Chart'
import ToolTip from 'src/components/Tooltip'
import { numFormat } from 'src/util/numFormat.js'
import {
  noticeList,
  addNoticeShop as addNoticeShopApi,
  dlDataByHref
} from 'src/api/shopIndex.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { useRouter } from 'vue-router'
import { reactive, toRefs } from 'vue'
export default {
  name: 'Index',
  components: {
    ConditionFrame,
    NInputWithBtn,
    NButton,
    ResultFrame,
    ChartFrame,
    NTable,
    NDialog,
    Compare
  },
  setup() {
    const state = reactive({
      shopName: '',
      shopUrl: ''
    })

    const dialogState = reactive({
      dialogShow: false,
      apiDialogShow: false
    })

    const apiDialogState = reactive({
      apiDialogHeader: '',
      apiDialogMsg: '',
      apiDialogBtnFunc: null
    })

    function filterNoticeShop(result) {
      if (state.shopName) {
        result = result.filter((shop) => shop.shop_title.includes(state.shopName))
      }
      return result
    }

    function format(result) {
      result.forEach(item => {
        item.all_item_num = numFormat(item.all_item_num)
        item.ranking_item_num = numFormat(item.ranking_item_num)
        item.sales_7 = numFormat(item.sales_7 * 1 / 1000)
        item.num_7 = numFormat(item.num_7)
        item.sales_14 = numFormat(item.sales_14 * 1 / 1000)
        item.num_14 = numFormat(item.num_14)
        item.sales_30 = numFormat(item.sales_30 * 1 / 1000)
        item.num_30 = numFormat(item.num_30)
      })
      return result
    }

    function resultFunc(result) {
      result = filterNoticeShop(result)
      result = format(result)
      return result
    }

    function handlefilterNoticeShop() {
      queryData(1, true)
    }

    function showAddNoticeShopDialog() {
      if (state.shopUrl === '') {
        apiDialogState.apiDialogHeader = '警告'
        apiDialogState.apiDialogMsg = '追跡したいショップのURLを入力して下さい'
        apiDialogState.apiDialogBtnFunc = () => {
          cancelDialog('apiDialogShow')
        }
        dialogState.apiDialogShow = true
      } else {
        dialogState.dialogShow = true
      }
    }
    function addNoticeShop() {
      addNoticeShopApi({ shopUrl: state.shopUrl, enabled_type: 0 }).then((res) => {
        if (res.ok) {
          apiDialogState.apiDialogHeader = ''
          apiDialogState.apiDialogMsg = '追跡に成功しました！'
          apiDialogState.apiDialogBtnFunc = () => {
            queryData(1, true)
            cancelDialog('apiDialogShow')
          }
          dialogState.apiDialogShow = true
        } else {
          apiDialogState.apiDialogHeader = '警告'
          apiDialogState.apiDialogMsg = res.msg
          apiDialogState.apiDialogBtnFunc = () => {
            cancelDialog('apiDialogShow')
          }
          dialogState.apiDialogShow = true
        }
      })
      cancelDialog('dialogShow')
    }

    function cancelDialog(dialog) {
      dialogState[dialog] = false
    }

    function download(type) {
      dlDataByHref({ shopUrl: state.shopUrl, [type]: 1 })
    }

    function deleteNoticeShop(value) {
      console.log(value)
    }

    const tableName = [
      {
        label: 'ショップ名',
        width: 'auto',
        render(h, row) {
          return h(
            <div
              style="width: 100%; display: flex; align-items: center; white-space: break-spaces;"
            >
              <a href={row.shop_url} style="display: block;width: 80%;">{row.shop_title}</a>
              <NButton colorType="orange" style="float:right">
                比较
              </NButton>
            </div>
          )
        }
      },
      {
        prop: 'main_category',
        width: 100,
        label: '',
        children: [],
        headerRender() {
          return (
            <div>
              <span>ジャンル</span>
              <ToolTip msg="ショップで取扱われている主な商品のジャンルです。"></ToolTip>
            </div>
          )
        }
      },
      {
        width: 100,
        headerRender() {
          return (
            <div>
              <span>上昇</span>
              <br />
              <span>指数</span>
              <ToolTip msg="上昇指数は、前月の1日から楽天の最新更新日までの期間に、売上指数が急激に上がった日の数値が確認できます。"></ToolTip>
            </div>
          )
        },
        render(h, row) {
          return (
            <div class={colorExplosive(row.explosive_index)}>{row.explosive_index}</div>
          )
        }
      },
      { label: '上昇時間', prop: 'explosive_date', width: 100 },
      { label: '商品数', prop: 'all_item_num', width: 100 },
      {
        prop: 'ranking_item_num',
        width: 100,
        headerRender() {
          return (
            <div>
              <span>ランク入り</span>
              <span>商品数</span>
            </div>
          )
        }
      },
      {
        label: '直近売上指数（千円）',
        children: [
          {
            label: '7日',
            children: [
              {
                prop: 'sales_7',
                width: 100,
                headerRender() {
                  return (
                    <div>
                      <span>売上</span>
                      <ToolTip msg="楽天のランキング順位、レビュー数、価格、トレンドから算出した過去７日間の売上推定値です"></ToolTip>
                    </div>
                  )
                }
              }
            ],
            width: 100
          },
          {
            label: '14日',
            children: [
              {
                prop: 'sales_14',
                width: 100,
                headerRender() {
                  return (
                    <div>
                      <span>売上</span>
                      <ToolTip msg="楽天のランキング順位、レビュー数、価格、トレンドから算出した過去14日間の売上推定値です"></ToolTip>
                    </div>
                  )
                }
              }
            ],
            width: 100
          },
          {
            label: '30日',
            children: [
              {
                prop: 'sales_30',
                width: 100,
                headerRender() {
                  return (
                    <div>
                      <span>売上</span>
                      <ToolTip msg="楽天のランキング順位、レビュー数、価格、トレンドから算出した過去30日間の売上推定値です"></ToolTip>
                    </div>
                  )
                }
              }
            ],
            width: 100
          }
        ],
        width: 300
      },
      { label: '追加時間', prop: 'add_date', width: 100 },
      {
        width: 200,
        renderHeader() {
          return (
            <div>
              <span>最近10日</span>
              <br />
              <span>売上情勢</span>
            </div>
          )
        },
        render() {
          return (
            <div><Chart></Chart></div>
          )
        }
      },
      {
        label: '操作',
        prop: 'add_date',
        width: 100,
        render() {
          return (
            <div>
              <NButton colorType="white">详细</NButton>
            </div>
          )
        }
      },
      { width: 100, type: 'selection' }
    ]

    function colorExplosive(number) {
      if (number < 2) return ''
      else if (number >= 2 && number < 5) {
        return 'color-blue'
      } else if (number >= 5 && number < 10) {
        return 'color-orange'
      } else {
        return 'color-red'
      }
    }

    const { loading, result, queryData } = useMixPagination({
      step: 10,
      apiFunc: noticeList,
      params: {},
      resultFunc
    })
    const route = useRouter()
    const breadCrumb = [
      route.currentRoute.value.query?.Cpage || 'rakuten',
      'ショップ分析 ',
      ' ショップ一覧'
    ]

    const url = {
      url1: `${process.env.BASEURL}/shop?type=1`,
      url2: `${process.env.BASEURL}/marketing?type=2`,
      url3: `${process.env.BASEURL}/shop/search`,
      url4: `${process.env.BASEURL}/shop/itemListTrack?type=price`,
      url5: `${process.env.BASEURL}/shop/itemListTrack?type=title`
    }
    return {
      tableName,
      colorExplosive,
      numFormat,
      loading,
      result,
      breadCrumb,
      url,
      handlefilterNoticeShop,
      showAddNoticeShopDialog,
      addNoticeShop,
      cancelDialog,
      download,
      deleteNoticeShop,
      ...toRefs(state),
      ...toRefs(apiDialogState),
      ...toRefs(dialogState)
    }
  }
}
</script>
<style lang="scss" scoped>
.label {
  font-weight: bold;
  margin-right: 5px;
}
.minWidth {
  min-width: 470px;
}
.btnMargin {
  margin-left: 3px;
}

.btnMargin2 {
  margin-right: 14px;
}

.lastMargin {
  margin-right: 15px;
}

.mainBox {
  border: 1px solid transparent;
  padding: 0 20px 20px 20px;
  background: white;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
}

.index {
  :deep(.header) {
    border-radius: 3px 3px 0 0;
  }
}

.dialogTitle {
  width: 100%;
  text-align: center;
}
.dialogText {
  color: black;
  font-size: 12px;
}
.dialogFooter {
  width: 100%;
  display: flex;
  justify-content: center;
}
</style>
