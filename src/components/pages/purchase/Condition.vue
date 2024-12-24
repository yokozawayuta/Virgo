<template>
  <div class="pur">
    <div class="pur__ttl">
      <span class="pur__ttl__txt">
        {{ $t('$conditionTitle1') }}
      </span>
      <a class="pur__ttl__help" @click="openDialog()">
        {{ $t('$forFirstTimeUsing') }}
      </a>
    </div>
    <div class="pur__cond">
      <el-form :model="purchase" label-position="left">
        <el-row justify="start">
          <el-col :span="24" class="pur__cond__num">
            <!-- 最低仕入れ数量 -->
            <el-form-item
              :label="$t('$recommendedPurchaseMin')"
              prop="recommendedPurchaseMin"
              class="pur__cond__num__form"
            >
              <NInput
                v-model="recommendedPurchaseMin"
                @input="formatterNum('recommendedPurchaseMin')"
                name="recommendedPurchaseMin"
                class="input"
                :class="isLockSetting ? 'is-disabled' : ''"
                :disabled="isLockSetting"
              />
              <span class="unit">
                {{ $t('$unitPieces') }}
              </span>
            </el-form-item>
            <!-- 販売店舗数上限 -->
            <el-form-item
              :label="$t('$competitorStoreMax')"
              prop="competitorStoreMax"
              class="pur__cond__num__form"
            >
              <NInput
                v-model="competitorStoreMax"
                @input="formatterNum('competitorStoreMax')"
                name="competitorStoreMax"
                class="input"
                :class="isLockSetting ? 'is-disabled' : ''"
                :disabled="isLockSetting"
              />
              <span class="unit">
                {{ $t('$unitShops') }}
              </span>
            </el-form-item>
            <!-- Amazon直販割合 -->
            <el-form-item
              :label="$t('$amazonDirectSalesRatio')"
              prop="amazonDirectSalesRatio"
              class="pur__cond__num__form"
            >
              <NInput
                v-model="amazonDirectSalesRatio"
                @input="formatterNum('amazonDirectSalesRatio')"
                name="amazonDirectSalesRatio"
                class="input"
                :class="isLockSetting ? 'is-disabled' : ''"
                :disabled="isLockSetting"
              />
              <span class="unit">
                {{ $t('$unitPercent') }}
              </span>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 期間指定 -->
        <el-row justify="start">
          <el-col class="pur__cond__btn">
            <div class="label_period">{{ $t('$periodDesignation') }}</div>

            <el-tooltip
              class="box-item"
              effect="dark"
              :content="tooltipContent"
              placement="top"
            >
              <span class="help_icon">?</span>
            </el-tooltip>
            <el-form-item>
              <el-date-picker
                id="start_date"
                v-model="date_start"
                name="start_date"
                v-bind="$attrs"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                :clearable="false"
                :editable="false"
                :disabled-date="disabledDatePurchase"
                :disabled="isLockSetting"
                @change="checkPurchasePeriod('start')"
              />
            </el-form-item>
            <span class="period-separator">〜</span>
            <el-form-item>
              <el-date-picker
                id="end_date"
                v-model="date_end"
                name="end_date"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                type="date"
                :clearable="false"
                :editable="false"
                :disabled-date="disabledDatePurchase"
                :disabled="isLockSetting"
                @change="checkPurchasePeriod('end')"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row justify="start">
          <el-col :span="24" class="pur__cond__num lower">
            <!-- 仕入れレベル -->
            <el-form-item :label="$t('$purchaseDecisionLevel')">
              <el-radio-group v-model="puchaseRiskLevel">
                <el-radio
                  v-for="purchaseRiskLevelItem in purchaseRiskLevelItems"
                  :key="purchaseRiskLevelItem.value"
                  :label="purchaseRiskLevelItem.value"
                  :disabled="isLockSetting"
                >
                  {{ purchaseRiskLevelItem.label }}
                </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row justify="start">
          <!-- 保存とリセットのボタン -->
          <el-col :span="4" class="pur__cond__btn">
            <NButton
              class="save"
              @click="saveSettings"
              :disabled="isLockSetting"
            >
              {{ $t('$save') }}
            </NButton>
            <NButton class="cancel" colorType="white" @click="resetSettings">
              {{ $t('$reset') }}
            </NButton>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <transition name="slide-fade">
      <div class="uploader" v-if="isLockSetting">
        <!-- フォーマットファイルのダウンロードボタン -->
        <el-row :gutter="0">
          <el-col :span="12" class="pur__ttl">
            <span class="pur__ttl__txt">
              {{ $t('$conditionTitle2') }}
            </span>
          </el-col>
          <el-col :span="6">
            <!---->
          </el-col>
          <el-col :span="6">
            <NButton
              colorType="white"
              class="btn"
              @click.stop="downLoadTemplate()"
              style="text-align: right"
            >
              <q-icon name="fas fa-download" class="q-mr-xs" />
              {{ $t('$downloadFormat') }}
            </NButton>
          </el-col>
        </el-row>

        <!-- アップロードセクション -->
        <el-row class="uploader__section">
          <el-upload
            class="uploader__section__field"
            drag
            auto-upload="false"
            accept=".xls,.xlsx"
            :before-upload="uploadFile"
            :on-success="uploadSuccess"
            v-model:file-list="fileList"
            :on-change="handleChange"
            :on-remove="handleRemove"
          >
            <img
              v-if="isUploadSuccess"
              class="uploader__section__field__icon"
              src="~assets/img/purchase/check-circle-solid.svg"
              alt="success"
            />
            <img
              v-else
              class="uploader__section__field__icon"
              src="~assets/img/purchase/upload.svg"
              alt="Let's Upload"
            />
            <template #tip>
              <div class="el-upload__tip">
                {{ $t('$uploadSizeIsMax100kb') }}
              </div>
            </template>
            <!-- アップロードエリアのテキスト部分をフラグに基づいて変更 -->
            <div class="el-upload__text">
              <template v-if="isUploadSuccess">
                {{ $t('$uploadIsSuccess') }}
              </template>
              <template v-else>
                {{ $t('$dropHereToUpload') }}
                <em>{{ $t('$orClickToUpload') }}</em>
              </template>
            </div>
          </el-upload>
        </el-row>
        <!-- button -->
        <el-row :gutter="10">
          <el-col :span="24" class="uploader__btn">
            <p class="execute-left">
              {{ $t('$remaining') }}: {{ balance }}/{{ limit }}
            </p>
            <NButton
              type="default"
              class="execute"
              colorType="blue"
              @click.stop="search"
              :disabled="!isUploadSuccess"
            >
              <q-icon name="fas fa-search" class="q-mr-xs" />
              {{ $t('$execute') }}
            </NButton>
            <NButton class="cancel" colorType="white" @click="resetSettings">
              {{ $t('$reset') }}
            </NButton>
          </el-col>
        </el-row>
      </div>
    </transition>
    <el-dialog v-model="dialogVisible" width="80%" :before-close="handleClose">
      <img
        src="~assets/img/purchase/help.png"
        alt="large-image"
        style="width: 100%"
      />
    </el-dialog>
  </div>
</template>

<script>
import {
  defineComponent,
  reactive,
  toRefs,
  onMounted,
  ref,
  computed,
  watch
} from 'vue'
import { useStore } from 'vuex'

import { ElMessage } from 'element-plus'
import { debounce } from 'lodash'
import * as XLSX from 'xlsx'

import {
  PURCHASE_URL,
  queryParam,
  saveParam,
  getLimit
} from '@/api/purchase.js'
import { $t } from '@/boot/i18n'
import { NInput, NButton } from '@/components/'
import { disabledDatePurchase } from '@/util/date'
import { NDownLoad } from '@/util/download'

export default defineComponent({
  name: 'Condition',
  emits: ['search'],
  components: {
    NInput,
    NButton
  },
  setup(_, { emit }) {
    // purchaseオブジェクトをreactiveで初期化
    const purchase = reactive({
      recommendedPurchaseMin: 5, // 推奨仕入れ数 下限の初期値
      competitorStoreMax: 30, // 競合店舗数 上限の初期値
      amazonDirectSalesRatio: 50, // Amazon直販割合の初期値
      date_start: '',
      date_end: '',
      puchaseRiskLevel: 'middle'
    })

    // デフォルトの日付範囲
    const DEFAULT_DATE_PERIOD = {
      PURCHASE_START_DAY_AGO: -11,
      PURCHASE_END_DAY_AGO: -5
    }
    // 1日のミリ秒
    const MILLISECONDS_IN_A_DAY = 24 * 60 * 60 * 1000

    const MAX_PERIOD_DAYS = 90

    const isLockSetting = ref(false)

    const upload = reactive({
      isUploadSuccess: false
    })

    const tooltipContent = computed(() => {
      return $t('$max90DaysAllowed') + $t('$periodLimitExplanation')
    })

    const CLEAR_ARRAY_NUM = 0
    const janCodeList = []

    const balance = ref(0)
    const limit = ref(0)

    const purchaseRiskLevelItems = ref([])
    const initPurchaseRiskLevelItemList = () => {
      purchaseRiskLevelItems.value = [
        { value: 'low', label: $t('$lowPurchaseRiskLevel') },
        { value: 'middle', label: $t('$middlePurchaseRiskLevel') },
        { value: 'high', label: $t('$highPurchaseRiskLevel') }
      ]
    }

    const getFormatDate = (targeTime) => {
      const target = new Date(targeTime)
      const y = target.getFullYear()
      const m = ('0' + (target.getMonth() + 1)).slice(-2)
      const d = ('0' + target.getDate()).slice(-2)
      return `${y}-${m}-${d}`
    }

    const initPurchaseDatePeriod = () => {
      // 現在時刻
      const current = new Date().getTime()

      const startTime =
        current +
        DEFAULT_DATE_PERIOD.PURCHASE_START_DAY_AGO * MILLISECONDS_IN_A_DAY
      const endTime =
        current +
        DEFAULT_DATE_PERIOD.PURCHASE_END_DAY_AGO * MILLISECONDS_IN_A_DAY

      purchase.date_end = getFormatDate(endTime)
      purchase.date_start = getFormatDate(startTime)
    }

    const checkPurchasePeriod = (id) => {
      // Calculate the difference in the period
      const purchasePeriodDays =
        (new Date(purchase.date_end) - new Date(purchase.date_start)) /
        MILLISECONDS_IN_A_DAY

      //  validate
      if (purchasePeriodDays < 0) {
        ElMessage.warning($t('$startDateAfterEndDate'))
        return
      }
      if (purchasePeriodDays <= MAX_PERIOD_DAYS) {
        return
      }

      // If the difference in the period exceeds 90 days, set the period to 90 days
      if (id === 'start') {
        // Calculate the maximum period (add 1 day to the maximum period)
        const addPeriod =
          MAX_PERIOD_DAYS * MILLISECONDS_IN_A_DAY - MILLISECONDS_IN_A_DAY
        const endDate = new Date(purchase.date_start).getTime() + addPeriod
        // Set the end date to 90 days from now
        purchase.date_end = getFormatDate(endDate)
      } else {
        // Calculate the maximum period
        const minusPeriod = MAX_PERIOD_DAYS * MILLISECONDS_IN_A_DAY
        const startDate = new Date(purchase.date_end).getTime() - minusPeriod
        // Set the start date to 90 days ago
        purchase.date_start = getFormatDate(startDate)
      }

      const errorPeriodMessageMap = {
        start: $t('$purchaseEndDate'),
        end: $t('$purchaseStartDate')
      }

      ElMessage.warning(
        $t('$periodExceededPrefix') +
          errorPeriodMessageMap[id] +
          $t('$periodExceededSuffix')
      )
    }

    const toHalfWidth = (str) => {
      return str.replace(/[\uff10-\uff19]/g, function (c) {
        return String.fromCharCode(c.charCodeAt(0) - 0xfee0)
      })
    }

    const formatterNum = (key) => {
      if (purchase[key] !== undefined) {
        // ここでundefinedチェックを追加
        let str = purchase[key] + ''
        str = toHalfWidth(str)
        purchase[key] = str.replace(/\D/g, '')
      }
    }

    const saveSettings = () => {
      if (purchase.recommendedPurchaseMin === '') {
        ElMessage.warning($t('$recommendedPurchaseMin') + $t('$fillTip'))
        return
      }
      if (purchase.competitorStoreMax === '') {
        ElMessage.warning($t('$competitorStoreMax') + $t('$fillTip'))
        return
      }
      if (purchase.amazonDirectSalesRatio === '') {
        ElMessage.warning($t('$amazonDirectSalesRatio') + $t('$fillTip'))
        return
      }

      if (purchase.date_start === null || purchase.date_end === null) {
        ElMessage.warning($t('$periodDesignation') + $t('$fillTip'))
        return
      }

      if (purchase.date_start > purchase.date_end) {
        ElMessage.warning($t('$startDateAfterEndDate'))
        return
      }

      try {
        saveParam({
          purchase_num: purchase.recommendedPurchaseMin,
          competing_store_num: purchase.competitorStoreMax,
          amazon_retail_ratio: purchase.amazonDirectSalesRatio
        })
        ElMessage.success($t('$settingsSaved'))
      } catch (e) {
        ElMessage.error($t('$dataFetchFailed'))
      }

      isLockSetting.value = true
    }

    const resetSettings = () => {
      purchase.recommendedPurchaseMin = 5
      purchase.competitorStoreMax = 30
      purchase.amazonDirectSalesRatio = 50
      initPurchaseDatePeriod()
      purchase.puchaseRiskLevel= "middle"
      isLockSetting.value = false
      handleRemove()
      removeUploadFile()
    }

    // upload file
    const uploadFile = (file) => {
      // clear janlist
      janCodeList.length = CLEAR_ARRAY_NUM
      // 1.check file size
      if (file.size / 1024 / 1024 > 0.1) {
        ElMessage.error($t('$uploadFileSizeTip'))
        return false
      }
      // 2.read file
      const reader = new FileReader()
      reader.onload = (e) => {
        const data = new Uint8Array(e.target.result)
        const workbook = XLSX.read(data, { type: 'array' })

        // get first sheet
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]

        // check data format
        const jsonData = XLSX.utils.sheet_to_json(worksheet)
        if (!jsonData[0] || !jsonData[0].JAN_CODE) {
          ElMessage.error($t('$janCodeTemplateFormat'))
          return false
        }
        // read json to set
        let lineNo = 1
        for (const data of jsonData) {
          lineNo++
          const code = parseInt(data.JAN_CODE)
          if (isNaN(code) || code < 10) {
            ElMessage.error(
              $t('$janCodeErrorAtLine') +
                `${lineNo}` +
                $t('$janCodeErrorAtLine2')
            )
            return false
          }
          janCodeList.push(code)
        }
        // set tip
        if (janCodeList.length > 0) {
          upload.isUploadSuccess = true
          ElMessage.success($t('$fileUploadSuccess'))
        }
      }
      reader.readAsArrayBuffer(file)
      return false
    }

    const getDownloadLimit = async () => {
      try {
        const res = await getLimit()
        const { data = 0, code = 0 } = res.data || {}
        if (code === 20000) {
          balance.value = data.balance
          limit.value = data.limit
        } else {
          throw new Error('ダウンロード回数の取得に失敗しました')
        }
      } catch (e) {
        ElMessage.error('ダウンロード回数の取得に失敗しました')
      }
    }

    const getParams = (dlType = null) => {
      const params = {
        jans: Array.from(janCodeList),
        purchase_num: purchase.recommendedPurchaseMin,
        competitor_store_max: purchase.competitorStoreMax,
        amazon_direct_sales_ratio: purchase.amazonDirectSalesRatio,
        date_start: purchase.date_start,
        date_end: purchase.date_end,
        purchase_risk_level: purchase.puchaseRiskLevel,
        dl_type: dlType
      }
      if (!dlType) {
        delete params.dl_type
      }
      return params
    }
    const checkJanCodeList = () => {
      if (janCodeList.length < 1) {
        ElMessage.error('.xlsxファイルを選択してください。')
        return false
      }
      return true
    }
    const downLoadTemplate = () => {
      window.open('template.xls', '_blank')
    }
    const handleDownload = (type) => {
      if (!checkJanCodeList()) {
        return
      }
      const params = getParams(type)
      NDownLoad(params, PURCHASE_URL.GETPURCHASELIST, type)
      getDownloadLimit()
    }

    const search = debounce(async (Page) => {
      if (!checkJanCodeList()) {
        return
      }
      // download
      handleDownload('xls')

      // show 仕入れリスト
      emit('search', getParams())
    }, 500)

    onMounted(async () => {
      // 1.Calculate date range
      initPurchaseDatePeriod()
      initPurchaseRiskLevelItemList()
      // 2.query param from db
      try {
        const res = await queryParam()
        const { data, code } = res.data
        if (code === 20000) {
          purchase.amazonDirectSalesRatio = data.amazon_retail_customer
          purchase.competitorStoreMax = data.competing_store_num_limit
          purchase.recommendedPurchaseMin = data.purchase_num_limit
        }
      } catch (e) {
        ElMessage.info($t('$noSavedSettings'))
      }

      // 3. get download limit num
      getDownloadLimit()
    })

    const fileList = ref()

    const handleChange = (uploadFile, uploadFiles) => {
      fileList.value = [
        {
          name: uploadFile.name,
          url: 'none'
        }
      ]
    }

    const handleRemove = () => {
      upload.isUploadSuccess = false
    }

    const removeUploadFile = () => {
      fileList.value = []
    }

    const dialogVisible = ref(false)

    const openDialog = () => {
      dialogVisible.value = true
    }

    const handleClose = (done) => {
      done()
    }

    const langStore = useStore()

    watch(
      () => langStore.state.lang.language,
      (newVal) => {
        initPurchaseRiskLevelItemList()
      }
    )

    return {
      ...toRefs(purchase),
      ...toRefs(upload),
      uploadFile,
      handleDownload,
      formatterNum,
      resetSettings,
      saveSettings,
      downLoadTemplate,
      getParams,
      search,
      isLockSetting,
      fileList,
      handleChange,
      handleRemove,
      removeUploadFile,
      openDialog,
      dialogVisible,
      handleClose,
      balance,
      limit,
      disabledDatePurchase,
      checkPurchasePeriod,
      tooltipContent,
      purchaseRiskLevelItems
    }
  }
})
</script>

<style lang="scss" scoped>
.pur {
  &__ttl {
    color: #777;
    font-size: 16px;
    font-weight: 500;
    line-height: 36px;

    &__txt {
      margin-left: 4px;
      margin-right: 12px;
    }

    &__help {
      color: #46b8da;
      font-size: 12px;
      font-weight: 700;
      line-height: 36px;
    }
  }

  &__cond {
    background: #fafafa;
    border-radius: 8px;
    box-shadow: 0 0 4px 0 #d7dbec inset;
    padding: 16px 24px 20px;

    &__num {
      color: #777;
      display: flex;
      font-size: 14px;
      font-weight: 700;

      &__form {
        margin-bottom: 12px;
        margin-right: 32px;

        .input {
          width: 82px;

          :deep(.el-input__inner) {
            color: #131313;
            cursor: text !important;
            font-weight: 300;
            text-align: right;
          }

          &.is-disabled {
            background-color: #f5f7fa;
            color: #c0c4cc;

            :deep(.el-input__inner) {
              cursor: not-allowed !important;
            }
          }
        }

        .unit {
          margin-left: 4px;
          position: relative;
          top: -1px;
        }
      }

      &.lower {
        margin-bottom: 12px;

        :deep(.el-form-item) {
          margin-bottom: 0;
        }
      }
    }

    &__btn {
      display: flex;
      gap: 10px;
      text-align: left;

      :deep(.white .el-button) {
        border-color: #46b8da;
        color: #46b8da;
        font-size: 14px;
        text-align: center;

        &:hover,
        &:focus {
          background-color: #fff;
          border-color: #79d6f3;
          color: #79d6f3;
          font-size: 14px;
          text-align: center;
        }
      }
    }
  }

  .uploader {
    margin-top: 8px;

    :deep(.el-upload-dragger) {
      height: 130px;
      padding: 20px;
    }

    :deep(.white .el-button) {
      border-color: #46b8da;
      color: #46b8da;
      font-size: 14px;
      text-align: center;

      &:hover,
      &:focus {
        background-color: #fff;
        border-color: #79d6f3;
        color: #79d6f3;
        font-size: 14px;
        text-align: center;
      }
    }

    &__section {
      margin-top: 10px;

      &__field {
        margin-bottom: 4px;
        width: 100%;

        &__icon {
          height: 64px;
          width: 64px;
        }
      }
    }

    &__btn {
      display: flex;
      justify-content: center;

      .execute {
        margin: 0 6px;
      }

      .cancel {
        margin: 0 6px;
      }

      .execute-left {
        font-size: 12px;
        color: #606266;
        margin: 0 6px;
        line-height: 36px;
      }
    }
  }
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: opacity 0.5s ease, transform 0.5s ease;
}

.slide-fade-enter,
.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.slide-fade-enter-to,
.slide-fade-leave {
  opacity: 1;
  transform: translateY(0);
}

.label_period {
  font-size: 14px;
  color: #606266;
  height: 32px;
  font-weight: bold;
  line-height: 32px;
}

.help_icon {
  margin: 5px 2px 2px 4px;
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: #46b8da;
  color: white;
  text-align: center;
  line-height: 20px;
  font-weight: bold;
}

.period-separator {
  margin: 5px 0;
}
</style>
