<template>
  <div class="report-frame" v-loading="loading">
    <div class="b-flex b-space-between b-align-center">
      <strong>{{ reportTitleVal }}</strong>

      <NButton
        v-if="emptyReport"
        colorType="orange"
        @click="() => setVisible('settingVisible', true)"
      >
        {{ $t('$dashboard_reportFrame_1') }}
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
              <span>{{ $t('$dashboard_reportFrame_2') }}</span>
            </q-item>
            <q-item
              clickable
              v-close-popup
              class="mqitem"
              @click="() => setVisible('copyVisible', true)"
            >
              <span>{{ $t('$dashboard_reportFrame_3') }}</span>
            </q-item>
            <q-item
              clickable
              v-close-popup
              class="mqitem"
              @click="() => setVisible('renameVisible', true)"
            >
              <span>{{ $t('$dashboard_reportFrame_4') }}</span>
            </q-item>
            <q-item
              clickable
              v-close-popup
              class="mqitem"
              v-if="
                !authError &&
                !getAllAuthPro('CsvDownloadForbidden') &&
                reportType != 9
              "
              @click="() => fetchReportData('download', 'xls')"
            >
              <div class="b-flex b-align-center">
                <q-icon name="fas fa-download" style="font-size: 13px"></q-icon>
                <span>&nbsp;XLS DL</span>
              </div>
            </q-item>
            <q-item
              clickable
              v-close-popup
              class="mqitem"
              v-if="
                !authError &&
                !getAllAuthPro('CsvDownloadForbidden') &&
                reportType != 9
              "
              @click="() => fetchReportData('download', 'csv')"
            >
              <div class="b-flex b-align-center">
                <q-icon name="fas fa-download" style="font-size: 13px"></q-icon>
                <span>&nbsp;CSV DL</span>
              </div>
            </q-item>
            <q-item
              clickable
              v-close-popup
              class="mqitem block-box"
              @click="() => setVisible('deleteVisible', true)"
            >
              <span>{{ $t('$dashboard_reportFrame_5') }}</span>
              <br />
              <span>{{ $t('$dashboard_reportFrame_6') }}</span>
            </q-item>
          </q-list>
        </q-menu>
      </q-icon>
    </div>

    <div class="report-container-div" v-if="!authError">
      {{}}
      <!-- chart -->
      <ShopCategoryChart
        :key="reportType + key"
        v-if="reportType === 1 && Object.keys(data).length > 0"
        :emptyReport="emptyReport"
        :data="data"
        :reportId="reportId || reportType + (fakeDateType === 'day' ? '1' : '')"
        ref="ref1Chart"
        @refresh="() => key++"
      ></ShopCategoryChart>
      <ShopCompetitionDay
        :key="reportType + key"
        v-if="reportType === 3 && Object.keys(data).length > 0"
        :emptyReport="emptyReport"
        :data="data"
        :reportId="reportId || reportType + (fakeDateType === 'day' ? '1' : '')"
        ref="ref3Chart"
        @refresh="() => key++"
      ></ShopCompetitionDay>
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
        :key="reportType + key"
        v-if="reportType === 2 && Object.keys(data).length > 0"
        :emptyReport="emptyReport"
        :data="data"
      ></GrownShop>

      <NewRankOrHotItemChart
        :key="reportType + key"
        v-if="
          (reportType === 5 || reportType === 6) && Object.keys(data).length > 0
        "
        :emptyReport="emptyReport"
        :data="data"
        :reportType="reportType"
      ></NewRankOrHotItemChart>

      <CategoryGrowthChart
        :key="reportType + key"
        v-if="reportType === 4 && Object.keys(data).length > 0"
        :emptyReport="emptyReport"
        :data="data"
      ></CategoryGrowthChart>
      <AnalyzeShop
        :key="reportType + key"
        v-if="reportType === 9"
        :isMain="isMain"
        :fakeDateType="fakeDateType"
      />
      <AIAnalyzeShop
        :key="reportType + key"
        v-if="reportType === 10"
        :isMain="isMain"
        :fakeDateType="fakeDateType"
      />
      <AIAnalyzeItem
        :key="reportType + key"
        v-if="reportType === 11"
        :isMain="isMain"
        :fakeDateType="fakeDateType"
      />
    </div>

    <div
      class="report-container-div b-flex b-align-center b-justify-center"
      v-else
    >
      {{ $t('$dashboard_reportFrame_7') }}
    </div>

    <el-dialog
      v-model="settingVisible"
      :title="$t('$dashboard_reportFrame_2')"
      :append-to-body="true"
      class="report-dialog"
    >
      <!-- put 《condition》 here!!!!!!!!!-->
      <ShopCategoryCondition
        v-if="reportType === 1 && settingVisible"
        :defaultCondition="defaultCondition"
        :emptyReport="emptyReport"
        :fakeDateType="fakeDateType"
        ref="ref1"
      ></ShopCategoryCondition>
      <TitleTrackCondition
        v-if="(reportType === 7 || reportType === 8) && settingVisible"
        :defaultCondition="defaultCondition"
        :reportType="reportType"
        :ref="'ref' + reportType"
      ></TitleTrackCondition>
      <GrownShopCondition
        v-if="reportType === 2 && settingVisible"
        :defaultCondition="defaultCondition"
        :ref="'ref' + reportType"
      ></GrownShopCondition>
      <ShopCompetitionCondition
        v-if="reportType === 3 && settingVisible"
        :defaultCondition="defaultCondition"
        :emptyReport="emptyReport"
        :fakeDateType="fakeDateType"
        :ref="'ref' + reportType"
      ></ShopCompetitionCondition>

      <NewRankOrHotItemCondition
        v-if="(reportType === 5 || reportType === 6) && settingVisible"
        :defaultCondition="defaultCondition"
        :reportType="reportType"
        :ref="'ref' + reportType"
      ></NewRankOrHotItemCondition>

      <CategoryGrowthCondition
        v-if="reportType === 4 && settingVisible"
        :defaultCondition="defaultCondition"
        :ref="'ref' + reportType"
      ></CategoryGrowthCondition>
      <AnalyzeShopCondition
        v-if="reportType === 9 && settingVisible"
        :defaultCondition="defaultCondition"
        :ref="'ref' + reportType"
      />
      <AIAnalyzeShopCondition
        v-if="reportType === 10 && settingVisible"
        :defaultCondition="defaultCondition"
        :ref="'ref' + reportType"
      />
      <AIAnalyzeItemCondition
        v-if="reportType === 11 && settingVisible"
        :defaultCondition="defaultCondition"
        :ref="'ref' + reportType"
      />
      <template #footer>
        <div class="b-flex b-justify-center">
          <NButton
            @click="() => setVisible('confirmVisible', true)"
            colorType="blue"
          >
            {{ $t('$dashboard_reportFrame_8') }}
          </NButton>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="copyVisible"
      :title="$t('$dashboard_reportFrame_9')"
      :append-to-body="true"
      class="report-dialog"
    >
      <div class="blod-text">{{ $t('$dashboard_reportFrame_10') }}</div>
      <NInput v-model="copyReportTitle"></NInput>

      <template #footer>
        <div class="b-flex b-justify-end">
          <NButton
            @click="() => debounceSetReport('copy')"
            colorType="blue"
            class="q-mr-xs"
          >
            {{ $t('$dashboard_reportFrame_11') }}
          </NButton>
          <NButton
            @click="() => setVisible('copyVisible', false)"
            colorType="white"
          >
            {{ $t('$dashboard_reportFrame_12') }}
          </NButton>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="renameVisible"
      :title="$t('$dashboard_reportFrame_13')"
      :append-to-body="true"
      class="report-dialog"
    >
      <div class="blod-text">{{ $t('$dashboard_reportFrame_10') }}</div>
      <NInput v-model="renameReportTitleVal" :maxlength="50"></NInput>

      <template #footer>
        <div class="b-flex b-justify-end">
          <NButton
            @click="() => debounceSetReport('rename')"
            colorType="blue"
            class="q-mr-xs"
          >
            {{ $t('$dashboard_reportFrame_4') }}
          </NButton>
          <NButton
            @click="() => setVisible('renameVisible', false)"
            colorType="white"
          >
            {{ $t('$dashboard_reportFrame_12') }}
          </NButton>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="deleteVisible"
      :title="$t('$dashboard_reportFrame_14', { value: reportTitleVal })"
      :append-to-body="true"
      class="report-dialog"
    >
      <div class="blod-text">{{ $t('$dashboard_reportFrame_15') }}</div>
      <div class="blod-text">{{ $t('$dashboard_reportFrame_16') }}</div>

      <template #footer>
        <div class="b-flex b-justify-end">
          <NButton
            @click="() => deleteReport()"
            colorType="blue"
            class="q-mr-xs"
          >
            {{ $t('$dashboard_reportFrame_17') }}
          </NButton>
          <NButton
            @click="() => setVisible('deleteVisible', false)"
            colorType="white"
          >
            {{ $t('$dashboard_reportFrame_12') }}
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
      <div>{{ $t('$dashboard_reportFrame_18') }}</div>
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
            @click="() => debounceSetReport('set')"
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

import dayjs from 'dayjs'
import { debounce } from 'quasar'

import {
  setReport as setReportApi,
  DASHBOARDURL,
  deleteReport as deleteReportApi,
  getReportConfig,
  getReportData,
  copyReport as copyReportApi,
  updateReportTitle as renameReportApi
} from 'src/api/dashboard.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { NDownLoad } from 'src/util/index.js'

import { NButton, NInput, NDialog } from 'src/components/index.js'

import {
  TitleTrack,
  PriceTrack,
  TitleTrackCondition,
  GrownShop,
  GrownShopCondition,
  ShopCategoryChart,
  ShopCategoryCondition,
  NewRankOrHotItemCondition,
  NewRankOrHotItemChart,
  CategoryGrowthChart,
  CategoryGrowthCondition,
  AnalyzeShop,
  AnalyzeShopCondition,
  AIAnalyzeShop,
  AIAnalyzeShopCondition,
  AIAnalyzeItem,
  AIAnalyzeItemCondition
} from './dashboard.js'
import fakeData from './fakeData.json'
import ShopCompetitionCondition from './shopCompetition/shopCompetitionCondition.vue'
import ShopCompetitionDay from './shopCompetition/shopCompetitionDay.vue'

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
    ShopCategoryCondition,
    ShopCompetitionDay,
    ShopCompetitionCondition,
    NewRankOrHotItemCondition,
    NewRankOrHotItemChart,
    CategoryGrowthChart,
    CategoryGrowthCondition,
    AnalyzeShop,
    AnalyzeShopCondition,
    AIAnalyzeShop,
    AIAnalyzeShopCondition,
    AIAnalyzeItem,
    AIAnalyzeItemCondition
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
    },
    isMain: {
      type: Boolean
    }
  },
  setup(props, { emit }) {
    const type2TitleMap = {
      1: '【 ' + $t('$dashboard_report_1') + '】',
      2: '【 ' + $t('$dashboard_report_2') + '】',
      3: '【 ' + $t('$dashboard_report_3') + '】',
      4: '【 ' + $t('$dashboard_report_4') + '】',
      5: '【 ' + $t('$dashboard_report_5') + '】',
      6: '【 ' + $t('$dashboard_report_6') + '】',
      7: '【 ' + $t('$dashboard_report_7') + '】',
      8: '【 ' + $t('$dashboard_report_8') + '】',
      9: '【 ' + $t('$dashboard_report_11') + '】'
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
      ref3Chart: null,
      ref2: null,
      ref3: null,
      ref5: null,
      ref4: null,
      ref6: null,
      ref7: null,
      ref8: null,
      ref9: null,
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

      try {
        const res = await finalSetReportApi(params)
        const { code, data = {} } = res.data || {}
        if (code === 20000) {
          dialogState.apiDialogHeader = ''
          switch (type) {
            case 'copy':
              dialogState.apiDialogMsg = $t('$dashboard_reportFrame_19')
              break

            case 'rename':
              dialogState.apiDialogMsg = $t('$dashboard_reportFrame_20')
              break

            case 'set':
              dialogState.apiDialogMsg = $t('$dashboard_reportFrame_19')
              break
          }
          dialogState.apiDialogBtnFunc = () => {
            setVisible('apiDialogVisible', false)
            setVisible('confirmVisible', false)
            setVisible('copyVisible', false)
            setVisible('settingVisible', false)
            setVisible('renameVisible', false)
            // 刷新页面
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
                  state.renameReportTitleVal = state.reportTitleVal
                  state.copyReportTitle =
                    state.reportTitleVal + $t('$dashboard_reportFrame_22')
                  break
                case 'set':
                  fetchReportData('search')
                  state.reportTitleVal =
                    state['ref' + props.reportType].condition.report_title
                  state.renameReportTitleVal = state.reportTitleVal
                  state.copyReportTitle =
                    state.reportTitleVal + $t('$dashboard_reportFrame_22')
                  break
              }
            }
          }
          setVisible('apiDialogVisible', true)
        }
      } catch {
        setVisible('confirmVisible', false)
      }
    }

    const debounceSetReport = debounce((type) => {
      setReport(type)
    }, 500)

    async function fetchReportData(type, info) {
      let params = null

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

          getReportData(params)
            .then((res) => {
              if (res.data.code === 20000) {
                state.authError = false
                state.data = res.data.data
                state.key++
              }
            })
            .catch((res) => {
              if (res.response.data.code === 60001) {
                state.authError = true
              }
            })
            .finally(() => {
              state.loading = false
            })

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

      if (type * 1 === 5) {
        const lastDay = new Date().setDate(new Date().getDate() - 1)
        const last7Day = new Date().setDate(new Date().getDate() - 7)
        const rkDate = dayjs(
          new Date().setDate(new Date().getDate() - 3)
        ).format('YYYY-MM-DD')
        state.data.info.date_range =
          dayjs(last7Day).format('YYYY/M/DD') +
          '~' +
          dayjs(lastDay).format('YYYY/M/DD')
        state.data.list = []
        for (let i = 0; i < 300; i++) {
          state.data.list.push({
            market: 'Rakuten',
            unique_item_code: 'xx',
            item_image: '~assets/img/sample_img_4@1x.png',
            item_title:
              'ノートパソコン 新品 Microsoft TFZ-00011 Surface Go 2 LTE m3 8GB 128GB プラチナ ノートpc ノート パソコン',
            item_url: 'xx',
            cid_path: 'xxx',
            cid_name: 'ノートPC',
            platform_shop_code: 'xx',
            shop_title: 'shop' + i,
            shop_url: 'xx',
            free_postage: 'xx',
            sold_out: 'xx',
            point: '10',
            price: 104184,
            last_7_days_sales_index: 23094000,
            last_7_days_sales_num: 'xx',
            review_num: 1,
            review_rate: 4,
            rank_date: rkDate
          })
        }
      }
      if (type * 1 === 6) {
        const lastDay = new Date().setDate(new Date().getDate() - 1)
        const last7Day = new Date().setDate(new Date().getDate() - 7)
        const rkDate = dayjs(
          new Date().setDate(new Date().getDate() - 3)
        ).format('YYYY-MM-DD')
        state.data.info.date_range =
          dayjs(last7Day).format('YYYY/M/DD') +
          '~' +
          dayjs(lastDay).format('YYYY/M/DD')
        state.data.list = []
        for (let i = 0; i < 300; i++) {
          state.data.list.push({
            market: 'Rakuten',
            unique_item_code: 'xx',
            item_image: '~assets/img/sample_img_4@1x.png',
            item_title:
              '進撃の巨人 アクリルピクチャースタンド Vol.2 02 ハンジ＆リヴァイ＆エルヴィン[カナリア]《03月予約》',
            item_url: 'xx',
            cid_path: 'xxx',
            cid_name: 'その他',
            platform_shop_code: 'xx',
            shop_title: 'shop' + i,
            shop_url: 'xx',
            free_postage: 'xx',
            sold_out: 'xx',
            point: '1',
            price: 1534,
            last_7_days_sales_index: 456000,
            last_7_days_sales_num: 'xx',
            review_num: 1,
            review_rate: 4.3,
            rank_date: rkDate
          })
        }
      }

      if (type * 1 === 4) {
        state.data.list = []
        for (let i = 0; i < 50; i++) {
          state.data.list.push({
            rk: i + 1,
            cid_path: '1#0@1#1001242',
            cid_path_title: 'ウェブカメラ',
            sales_growth: 51618000, // 单位 元
            sales_growth_rate: 4.1427,
            sales: 64078000 // 单位 元 & stat版可以查看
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
        dialogState.apiDialogMsg = $t('$dashboard_reportFrame_21')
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
      state.copyReportTitle =
        state.reportTitleVal + $t('$dashboard_reportFrame_22')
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
      window.addEventListener('resize', () => {
        setTimeout(() => {
          resize()
        }, 50)
      })
    })

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    return {
      ...toRefs(state),
      ...toRefs(dialogState),
      emptyReport,

      setVisible,
      setReport,
      fetchReportData,
      deleteReport,
      fetchCondition,
      resize,
      debounceSetReport,
      getAllAuthPro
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
  height: calc(100% - 50px);
  position: relative;
}
</style>
