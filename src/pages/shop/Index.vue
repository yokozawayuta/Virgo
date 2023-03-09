<template>
  <div>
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
              buttonLabel="検索"
              @click="handleValue"
              style="width: 248px"
              placeholder="ショップ名を入力"
            ></NInputWithBtn>
          </el-col>
          <el-col :span="8" class="minWidth">
            <span class="label">ショップ追跡 </span>
            <NInputWithBtn
              buttonLabel="追加"
              @click="handleValue"
              style="width: 248px"
              placeholder="ショップURLを入力"
            ></NInputWithBtn>
          </el-col>
          <el-col :span="8" class="b-flex">
            <NButton colorType="green" class="btnMargin2" style="width: 149px">
              <q-icon name="fas fa-search"></q-icon>ショップ検索
            </NButton>
            <NButton class="btnMargin">改名追跡中リスト</NButton>
            <NButton class="btnMargin">価格追跡中リスト</NButton>
          </el-col>
        </el-row>
      </ConditionFrame>
      <ResultFrame>
        <div class="b-flex">
          <div
            :class="[tab === 'maker' ? 'active' : '', 'tab']"
            @click="switchTab('maker')"
          >
            <q-icon name="fas fa-cubes"></q-icon>
            販売サマリー
          </div>
          <div
            :class="[tab === 'shop' ? 'active' : '', 'tab']"
            @click="switchTab('shop')"
          >
            <q-icon name="fas fa-chart-line"></q-icon>
            広告・施策状況
          </div>
        </div>
        <ChartFrame>
          <template #title>
            <q-icon name="fas fa-list"></q-icon>&nbsp;追加済みショップ(9/50)
          </template>
          <template #btns>
            <NButton colorType="white" class="btnMargin"> 並替 </NButton>
            <NButton colorType="white" class="btnMargin">
              <q-icon name="fas fa-download"></q-icon>XLS DL
            </NButton>
            <NButton colorType="white" class="btnMargin">
              <q-icon name="fas fa-download"></q-icon>CSV DL</NButton
            >
            <NButton colorType="white" class="btnMargin lastMargin">削除</NButton>
          </template>

          <template #content>
            <NTable
              :tableName="tableName"
              :tableData="result"
              v-loading="loading"
            ></NTable>
          </template>
        </ChartFrame>
      </ResultFrame>
    </div>

    <Compare></Compare>
  </div>
</template>
<script>
import ConditionFrame from 'src/components/ConditionFrame'
import NInputWithBtn from 'src/components/NInputWithBtn'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import Compare from '../shop/compare/Compare'
import NTable from 'src/components/NTable'
import ToolTip from 'src/components/Tooltip'
import { numFormat } from 'src/util/numFormat.js'
import { noticeList } from 'src/api/shopIndex.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { useRouter } from 'vue-router'
export default {
  name: 'Index',
  components: {
    ConditionFrame,
    NInputWithBtn,
    NButton,
    ResultFrame,
    ChartFrame,
    NTable,
    Compare
  },
  setup() {
    const handleValue = function (v) {
      console.log(v)
    }
    const tab = 'maker'

    const tableName = [
      {
        label: 'ショップ名',
        width: 400,
        render(h, row) {
          return h(
            <div>
              <a href={row.shop_url}>{row.shop_title}</a>
              <NButton colorType="orange">比较</NButton>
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
        prop: 'shopName',
        width: 100,
        renderHeader() {
          return (
            <div>
              <span>最近10日</span>
              <br />
              <span>売上情勢</span>
            </div>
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

    const { loading, result } = useMixPagination({
      step: 10,
      apiFunc: noticeList,
      params: {}
    })
    const route = useRouter()
    const breadCrumb = [
      route.currentRoute.value.query?.Cpage || 'rakuten',
      'ショップ分析 ',
      ' ショップ一覧'
    ]
    return {
      handleValue,
      tab,
      tableName,
      colorExplosive,
      numFormat,
      loading,
      result,
      breadCrumb
    }
  }
}
</script>
<style>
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

.color-blue {
  color: #208ee3;
}
.color-orange {
  color: #ff9000;
}

.color-red {
  color: #ff0000;
}

.mainBox {
  border: 1px solid transparent;
  padding: 0 20px 20px 20px;
  background: white;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
}
</style>
