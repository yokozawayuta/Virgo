<template>
  <div class="report-frame" v-loading="loading">
    <div class="b-flex b-space-between b-align-center">
      <strong>{{ reportTitleVal }}</strong>

      <NButton
        v-if="emptyReport"
        colorType="orange"
        @click="() => setVisible('settingVisible', true)"
      >
        レポート設定
      </NButton>

      <q-icon name="fas fa-cog" class="setting-icon" v-else>
        <q-menu :offset="[100, 10]">
          <q-list class="mlist">
            <q-item
              clickable
              v-close-popup
              class="mqitem"
              @click="() => fetchCondition()"
            >
              <span>設定を変更</span>
            </q-item>
            <q-item
              clickable
              v-close-popup
              class="mqitem"
              @click="() => setVisible('copyVisible', true)"
            >
              <span>複製</span>
            </q-item>
            <q-item
              clickable
              v-close-popup
              class="mqitem"
              @click="() => setVisible('renameVisible', true)"
            >
              <span>名前を変更</span>
            </q-item>
            <q-item
              clickable
              v-close-popup
              class="mqitem"
              @click="() => fetchReportData('download', 'xls')"
            >
              <span>XLS DL</span>
            </q-item>
            <q-item
              clickable
              v-close-popup
              class="mqitem"
              @click="() => fetchReportData('download', 'csv')"
            >
              <span>CSV DL</span>
            </q-item>
            <q-item
              clickable
              v-close-popup
              class="mqitem block-box"
              @click="() => setVisible('deleteVisible', true)"
            >
              <span>ダッシュボー</span>
              <br />
              <span>ドから削除</span>
            </q-item>
          </q-list>
        </q-menu>
      </q-icon>
    </div>

    <div class="report-container-div" v-if="!authError">
      <!-- chart -->
      <ShopCategoryChart
        :key="reportType + key"
        v-if="reportType === 1 && Object.keys(data).length > 0"
        :emptyReport="emptyReport"
        :data="data"
        :reportId="reportId || reportType + (fakeDateType === 'day' ? '1' : '')"
        ref="ref1Chart"
      ></ShopCategoryChart>
      <TitleTrack
        :key="reportType + key"
        v-if="reportType === 7 && Object.keys(data).length > 0"
        :emptyReport="emptyReport"
        :data="data"
      ></TitleTrack>
      <PriceTrack
        :key="reportType + key"
        v-if="reportType === 8 && Object.keys(data).length > 0"
        :emptyReport="emptyReport"
        :data="data"
      ></PriceTrack>
      <GrownShop
        v-if="reportType === 2 && Object.keys(data).length > 0"
        :emptyReport="emptyReport"
        :data="data"
      ></GrownShop>
    </div>

    <div
      class="report-container-div b-flex b-align-center b-justify-center"
      v-else
    >
      選択された設定が権限ありません。
    </div>

    <el-dialog
      v-model="settingVisible"
      title="設定を変更"
      :append-to-body="true"
      class="report-dialog"
    >
      <!-- put 《condition》 here!!!!!!!!!-->
      <ShopCategoryCondition
        :key="reportType + 'Condition' + key"
        v-if="reportType === 1"
        :defaultCondition="defaultCondition"
        :emptyReport="emptyReport"
        :fakeDateType="fakeDateType"
        ref="ref1"
      ></ShopCategoryCondition>
      <TitleTrackCondition
        v-if="reportType === 7 || reportType === 8"
        :defaultCondition="defaultCondition"
        :reportType="reportType"
        :ref="'ref' + reportType"
      ></TitleTrackCondition>
      <GrownShopCondition
        v-if="reportType === 2"
        :defaultCondition="defaultCondition"
        :ref="'ref' + reportType"
      ></GrownShopCondition>
      <template #footer>
        <div class="b-flex b-justify-center">
          <NButton
            @click="() => setVisible('confirmVisible', true)"
            colorType="blue"
          >
            設定
          </NButton>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="copyVisible"
      title="このレポートを複製"
      :append-to-body="true"
      class="report-dialog"
    >
      <div class="blod-text">新規レポート名</div>
      <NInput v-model="copyReportTitle"></NInput>

      <template #footer>
        <div class="b-flex b-justify-end">
          <NButton
            @click="() => setReport('copy')"
            colorType="blue"
            class="q-mr-xs"
          >
            複製する
          </NButton>
          <NButton
            @click="() => setVisible('copyVisible', false)"
            colorType="white"
          >
            キャンセル
          </NButton>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="renameVisible"
      title="このレポートの名前を変更"
      :append-to-body="true"
      class="report-dialog"
    >
      <div class="blod-text">新規レポート名</div>
      <NInput v-model="renameReportTitleVal" :maxlength="50"></NInput>

      <template #footer>
        <div class="b-flex b-justify-end">
          <NButton
            @click="() => setReport('rename')"
            colorType="blue"
            class="q-mr-xs"
          >
            名前を変更
          </NButton>
          <NButton
            @click="() => setVisible('renameVisible', false)"
            colorType="white"
          >
            キャンセル
          </NButton>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="deleteVisible"
      :title="'レポート「' + reportTitleVal + '」を削除しますか？'"
      :append-to-body="true"
      class="report-dialog"
    >
      <div class="blod-text">このレポートを削除しようとしています</div>
      <div class="blod-text">この操作は元に戻せません</div>

      <template #footer>
        <div class="b-flex b-justify-end">
          <NButton
            @click="() => deleteReport()"
            colorType="blue"
            class="q-mr-xs"
          >
            レポートを削除
          </NButton>
          <NButton
            @click="() => setVisible('deleteVisible', false)"
            colorType="white"
          >
            キャンセル
          </NButton>
        </div>
      </template>
    </el-dialog>

    <NDialog
      v-model="apiDialogVisible"
      style="width: 360px"
      :show-close="false"
      top="30vh"
      :append-to-body="true"
      class="report-ndialog"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <template #header>
        <div class="dialog-title">{{ apiDialogHeader }}</div>
      </template>
      <div class="dialog-text" v-if="Array.isArray(apiDialogMsg)">
        <p v-for="item in apiDialogMsg" :key="item">{{ item }}</p>
      </div>
      <div class="dialog-text" v-else>{{ apiDialogMsg }}</div>
      <template #footer>
        <div class="dialog-footer b-flex b-justify-center">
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

    <NDialog
      v-model="confirmVisible"
      style="width: 360px"
      :show-close="false"
      top="30vh"
      :append-to-body="true"
      class="report-ndialog"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div>設定を保存しますか？</div>
      <template #footer>
        <div class="dialog-footer b-flex b-justify-center">
          <NButton
            colorType="orange"
            style="width: 120px; color: black"
            @click="() => setVisible('confirmVisible', false)"
          >
            Cancel
          </NButton>
          <NButton
            colorType="orange"
            style="width: 120px; color: black"
            @click="() => setReport('set')"
            class="q-ml-xs"
          >
            OK
          </NButton>
        </div>
      </template>
    </NDialog>
  </div>
</template>

<script>
import { computed, toRefs, reactive, onMounted } from 'vue'

import {
  setReport as setReportApi,
  DASHBOARDURL,
  deleteReport as deleteReportApi,
  getReportConfig,
  getReportData,
  copyReport as copyReportApi,
  updateReportTitle as renameReportApi
} from 'src/api/dashboard.js'
import { NDownLoad } from 'src/util/index.js'

import { NButton, NInput, NDialog } from 'src/components/index.js'

import {
  TitleTrack,
  PriceTrack,
  TitleTrackCondition,
  GrownShop,
  GrownShopCondition,
  ShopCategoryChart,
  ShopCategoryCondition
} from './dashboard.js'
import fakeData from './fakeData.json'

export default {
  name: 'Report',
  components: {
    NButton,
    NInput,
    NDialog,
    TitleTrack,
    PriceTrack,
    GrownShop,
    GrownShopCondition,
    TitleTrackCondition,
    ShopCategoryChart,
    ShopCategoryCondition
  },
  emits: ['refresh'],
  props: {
    reportId: {
      default: ''
    },
    reportTitle: {
      default: ''
    },
    reportType: {
      required: true,
      default: 1
    },
    fakeDateType: {
      default: ''
    }
  },
  setup(props, { emit }) {
    const type2TitleMap = {
      1: '【ショップ・市場比較】',
      2: '【成長ショップ】',
      3: '【競合比較】',
      4: '【ジャンル変動】',
      5: '【最近のヒット商品】',
      6: '【新ランク入り商品】',
      7: '【改名追跡】',
      8: '【価格追跡】'
    }

    // 如果传入reportId 就是有条件已生成的report 否则就是一个空report
    const emptyReport = computed(() => {
      if (!props.reportId) {
        return true
      } else {
        return false
      }
    })

    const state = reactive({
      copyReportTitle: '',
      reportTitleVal: '',
      renameReportTitleVal: '',
      defaultCondition: {}, // ######
      data: {}, // ######
      loading: false, // #######
      ref1: null,
      ref1Chart: null,
      ref2: null,
      ref7: null,
      ref8: null,
      key: 1,
      authError: false
    })

    // dialog--start
    const dialogState = reactive({
      settingVisible: false,
      confirmVisible: false,
      renameVisible: false,
      copyVisible: false,
      deleteVisible: false,
      apiDialogVisible: false,
      apiDialogHeader: '',
      apiDialogMsg: '',
      apiDialogBtnFunc: null
    })
    function setVisible(key, status) {
      dialogState[key] = status
    }

    async function setReport(type) {
      let params = null
      switch (type) {
        case 'copy':
          params = {
            report_id: props.reportId,
            report_title: state.copyReportTitle,
            report_type: props.reportType
          }
          break

        case 'rename':
          params = {
            report_id: props.reportId,
            report_title: state.renameReportTitleVal,
            report_type: props.reportType
          }
          break

        case 'set':
          params = {
            ...state['ref' + props.reportType].condition,
            report_id: emptyReport.value ? null : props.reportId,
            report_type: props.reportType
          }
          break
      }
      let finalSetReportApi
      if (type === 'copy') {
        finalSetReportApi = copyReportApi
      } else if (type === 'set') {
        finalSetReportApi = setReportApi
      } else {
        finalSetReportApi = renameReportApi
      }

      const res = await finalSetReportApi(params)
      const { code, data = {} } = res.data || {}
      if (code === 20000) {
        dialogState.apiDialogHeader = ''
        switch (type) {
          case 'copy':
            dialogState.apiDialogMsg = '変更完了しました。'
            break

          case 'rename':
            dialogState.apiDialogMsg = 'レポート名が変更されました'
            break

          case 'set':
            dialogState.apiDialogMsg = '変更完了しました。'
            break
        }
        dialogState.apiDialogBtnFunc = () => {
          setVisible('apiDialogVisible', false)
          setVisible('confirmVisible', false)
          setVisible('copyVisible', false)
          setVisible('settingVisible', false)
          setVisible('renameVisible', false)
          // 刷新页面
          if (emptyReport.value) {
            state['ref' + props.reportType]?.reset()
          }
          if (!emptyReport.value) {
            switch (type) {
              case 'copy':
                emit('refresh', {
                  type: 'copy',
                  reportId: data.report_id,
                  reportTitle: state.copyReportTitle,
                  reportType: props.reportType
                })
                break

              case 'rename':
                state.reportTitleVal = state.renameReportTitleVal
                break
              case 'set':
                fetchReportData('search')
                break
            }
          }
        }
        setVisible('apiDialogVisible', true)
      }
    }

    async function fetchReportData(type, info) {
      let params = null
      let res = null
      switch (type) {
        case 'download':
          params = {
            report_id: props.reportId,
            report_type: props.reportType,
            dl_type: info
          }
          NDownLoad(params, DASHBOARDURL.GETREPORTDATA, info)
          break

        case 'search':
          params = {
            report_id: props.reportId,
            report_type: props.reportType
          }
          state.loading = true

          try {
            res = await getReportData(params)
            if (res.data.code === 20000) {
              state.data = res.data.data
              state.key++
            }
          } catch {
            if (res.data.code === 60001) {
              state.authError = true
            }
          } finally {
            state.loading = false
          }
          break
      }
    }

    function fetchFakeReportData(type) {
      state.data = fakeData[type].data
      if (type * 1 === 2) {
        state.data.list = []
        for (let i = 1; i <= 100; i++) {
          state.data.list.push({
            rk: i,
            shop_title: 'shop' + i,
            platform_shop_code: 'aaaaaa',
            shop_url: '',
            sales: 139000,
            sales_rise: 136000,
            num: 130,
            sales_rise_rate: 45.3333,
            sales_share: 0.12,
            sales_share_growth: 5.65
          })
        }
      }
    }

    async function deleteReport() {
      const params = {
        report_id: props.reportId,
        report_type: props.reportType
      }
      const res = await deleteReportApi(params)
      const { data = {} } = res.data || {}

      if (data.success) {
        dialogState.apiDialogHeader = ''
        dialogState.apiDialogMsg = '削除されました'
        dialogState.apiDialogBtnFunc = () => {
          setVisible('apiDialogVisible', false)
          emit('refresh', { type: 'delete', reportId: props.reportId })
        }
        setVisible('apiDialogVisible', true)
        setVisible('deleteVisible', true)
      }
    }

    async function fetchCondition() {
      const params = {
        report_id: props.reportId,
        report_type: props.reportType
      }

      const res = await getReportConfig(params)
      const { code, data = {} } = res.data || {}
      if (code === 20000) {
        state.defaultCondition = data
        setVisible('settingVisible', true)
      }
    }

    function init() {
      if (emptyReport.value) {
        state.reportTitleVal = type2TitleMap[props.reportType]
      } else {
        state.reportTitleVal = props.reportTitle
      }
      state.renameReportTitleVal = state.reportTitleVal
      state.copyReportTitle = state.reportTitleVal + 'のコピー'
      if (emptyReport.value) {
        fetchFakeReportData(
          props.reportType + (props.fakeDateType === 'day' ? '1' : '')
        )
      } else {
        fetchReportData('search')
      }
    }

    function resize() {
      // console.log(state['ref' + props.reportType].resize())
      if (state['ref' + props.reportType + 'Chart']) {
        state['ref' + props.reportType + 'Chart'].resize()
      }

      // #######
    }
    onMounted(() => {
      init()
    })

    return {
      ...toRefs(state),
      ...toRefs(dialogState),
      emptyReport,

      setVisible,
      setReport,
      fetchReportData,
      deleteReport,
      fetchCondition,
      resize
    }
  }
}
</script>
<style lang="scss" scoped>
.report-frame {
  padding: 10px 15px 20px 15px;
  // margin: 15px 20px 20px 15px;
  background-color: #fff;
  border: 0px solid transparent;
  border-radius: 4px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  strong {
    font-size: 20px;
    color: #434343;
  }
  .setting-icon {
    font-size: 20px;
    &:hover {
      cursor: pointer;
    }
  }
}

.q-menu {
  .block-box {
    display: block;
  }
  .mqitem {
    padding: 4px 20px;
    font-size: 14px;
    width: 180px;
    min-height: unset;
    line-height: unset !important;
  }
  .mqitem:hover {
    background-color: rgba(13, 84, 172);
    color: #fff;
    a {
      color: #fff;
    }
  }
}
.report-container-div {
  height: calc(100% - 30px);
  position: relative;
}
</style>
