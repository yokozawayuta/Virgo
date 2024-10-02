<template>
	<div class="purchase-wrapper">
		<ConditionFrame :hideTitle="true">
			<div class="purchase-settings-title">
				<q-icon name="fas fa-cog"></q-icon>
				<span class="purchase-title">仕入れ条件の設定</span>
			</div>
			<div class="purchase-condition-wrapper">
			<el-form :model="purchase" label-width="130px" label-position="left">
				<el-row :gutter="10" class="items-center" style="margin-top: 15px;">
					<!-- 推奨仕入れ数 下限 -->
					<el-col :span="7" style="text-align: left;">
						<el-form-item :label="$t('$recommendedPurchaseMin')" prop="recommendedPurchaseMin">
							<NInput
								v-model="recommendedPurchaseMin"
								@input="formatterNum('recommendedPurchaseMin')"
								name="recommendedPurchaseMin"
								style="width: 120px">
							</NInput>個
						</el-form-item>
					</el-col>

					<!-- 競合店舗数 上限 -->
					<el-col :span="7" style="text-align: left;">
						<el-form-item :label="$t('$competitorStoreMax')" prop="competitorStoreMax">
							<NInput
								v-model="competitorStoreMax"
								@input="formatterNum('competitorStoreMax')"
								name="competitorStoreMax"
								style="width: 120px">
							</NInput>店
						</el-form-item>
					</el-col>

					<!-- Amazon直販割合 -->
					<el-col :span="7" style="text-align: left;">
						<el-form-item :label="$t('$amazonDirectSalesRatio')" prop="amazonDirectSalesRatio">
							<NInput
								v-model="amazonDirectSalesRatio"
								@input="formatterNum('amazonDirectSalesRatio')"
								name="amazonDirectSalesRatio"
								style="width: 120px">
							</NInput>%
						</el-form-item>
					</el-col>
				</el-row>

				<!-- 期間指定 -->
				<el-row :gutter="10" class="items-center" style="margin-top: 15px;">
					<el-col :span="12" style="text-align: left;">
						<el-form-item :label="$t('$periodDesignation')">
							<el-radio-group v-model="radioPicked" @change="handlePeriodChange">
                <el-radio v-for="item in itemList" :key="item.value" :label="item.value">{{item.label}}</el-radio>
							</el-radio-group>
						</el-form-item>
					</el-col>
				</el-row>

				<!-- 保存とリセットのボタン -->
				<el-row justify="start" style="margin-top: 30px;">
					<el-col :span="4" class="button-group" style="text-align: left; display: flex; gap: 10px;">
						<NButton class="purchase-save-btn" @click="saveSettings">{{$t('$save')}}</NButton>
						<NButton style="color: #46B8DA;text-align: center;font-size: 14px;" colorType="white" @click="resetSettings">{{$t('$reset')}}</NButton>
					</el-col>
				</el-row>
			</el-form>
		</div>
		</ConditionFrame>

		<div>
			<!-- フォーマットファイルのダウンロードボタン -->
			<el-row :gutter="0" style="margin-top: 10px;">
        <el-col :span="5" class="purchase-settings-title">
          <q-icon name="fas fa-upload"></q-icon>
				  <span class="purchase-title">ファイルのアップロード</span>
        </el-col>
				<el-col :span="6" class="q-mr-xs" >
					<NButton colorType="white" class="btn" @click.stop="downLoadTemplate()">
						<q-icon name="fas fa-download" class="q-mr-xs"></q-icon>
						フォーマットファイルのダウンロード
					</NButton>
				</el-col>
			</el-row>

			<!-- アップロードセクション -->
			<el-row style="margin-top: 10px;">
				<el-upload
					class="upload-demo"
					style="width: 100%;"
					drag
					auto-upload="false"
					accept=".xls,.xlsx"
					:before-upload="uploadFile"
					:on-success="uploadSuccess"
				>
					<q-icon
						:name="isUploadSuccess ? 'fas fa-check-circle' : 'fas fa-cloud-upload-alt'"
						:style="{ fontSize: '30px', color: isUploadSuccess ? '#28a745' : 'gray' }"
					>
					</q-icon>

					<!-- アップロードエリアのテキスト部分をフラグに基づいて変更 -->
					<div class="el-upload__text">
						<template v-if="isUploadSuccess">
							アップロードが成功しました！
						</template>
						<template v-else>
							ここにファイルをドロップするか、 <em>クリックしてアップロードする</em>
						</template>
					</div>
				</el-upload>
			</el-row>
      <!-- button -->
      <el-row :gutter="10" class="items-center">
        <el-col :span="24">
            <NButton  type="default" class="row justify-center" colorType="blue" @click.stop="search">
                <q-icon name="fas fa-search" class="q-mr-xs"></q-icon> {{ $t('$execute') }}
            </NButton>
        </el-col>
      </el-row>
		</div>
	</div>
</template>

<script>
import { defineComponent, reactive, toRefs, onMounted } from 'vue'

import { ElMessage } from 'element-plus'
import { debounce } from 'lodash'
import * as XLSX from "xlsx";

import { PURCHASE_URL, queryParam, saveParam } from '@/api/purchase.js'
import { $t } from '@/boot/i18n'
import { ConditionFrame, NInput , NButton} from '@/components/'
import { NDownLoad } from '@/util/download'

export default defineComponent({
  name: 'Condition',
  emits: ['search'],
  components: {
    ConditionFrame,
    NInput,
		NButton
  },
  setup(_, { emit }) {
    // purchaseオブジェクトをreactiveで初期化
    const purchase = reactive({
      recommendedPurchaseMin: 5, // 推奨仕入れ数 下限の初期値
      competitorStoreMax: 30,     // 競合店舗数 上限の初期値
      amazonDirectSalesRatio: 50, // Amazon直販割合の初期値
      date_start : '',
      date_end :''
    })
    const toHalfWidth = (str)=>{
      return str.replace(/[\uff10-\uff19]/g, function (c) {
        return String.fromCharCode(c.charCodeAt(0) - 0xfee0);
      });
    }
    const formatterNum = (key) => {
      if (purchase[key] !== undefined) { // ここでundefinedチェックを追加
        let str = purchase[key] + ''
        str = toHalfWidth(str)
        purchase[key] = str.replace(/\D/g, '')
      }
    }

    const upload = reactive({
      isUploadSuccess:false
    })

    const janCodeList = new Set()
    const radioParam = reactive({
      itemList: [
        { value: 7, label: '7日' },
        { value: 30, label: '30日' },
        { value: 90, label: '90日' },
      ],
      radioPicked: 7,
    })

    const getFormatDate = (targeTime) => {
      const target = new Date(targeTime)
      const y = target.getFullYear()
      const m = ('0' + (target.getMonth() + 1)).slice(-2)
      const d = ('0' + target.getDate()).slice(-2)
      return `${y}-${m}-${d}`
    }
    // Calculate date range
    const handlePeriodChange = (value) => {
      const current = new Date().getTime()
      const yesterdayTime = current - 1 * 24 * 60 * 60 * 1000
      const targeTime = current - (value + 2) * 24 * 60 * 60 * 1000
      purchase.date_start= getFormatDate(targeTime)
      purchase.date_end= getFormatDate(yesterdayTime)
    };
		const saveSettings = () => {
      if(purchase.recommendedPurchaseMin === ''){
        ElMessage.warning($t('$recommendedPurchaseMin')+$t('$fillTip'))
        return
      }
      if(purchase.competitorStoreMax === ''){
        ElMessage.warning($t('$competitorStoreMax')+$t('$fillTip'))
        return
      }
      if(purchase.amazonDirectSalesRatio === ''){
        ElMessage.warning($t('$amazonDirectSalesRatio')+$t('$fillTip'))
        return
      }
      try {
        saveParam({
            'purchase_num':purchase.recommendedPurchaseMin,
            'competing_store_num':purchase.competitorStoreMax,
            'amazon_retail_ratio':purchase.amazonDirectSalesRatio,
        })
        ElMessage.success('設定を保存しました')
      } catch(e) {
        ElMessage.error('データの取得に失敗しました')
      }
		};

		const resetSettings = () => {
			purchase.recommendedPurchaseMin = 5
			purchase.competitorStoreMax = 30
			purchase.amazonDirectSalesRatio = 50
		};

    // upload file
    const uploadFile = (file) => {
      janCodeList.clear()
      // 1.check file size
      if (file.size / 1024 / 1024 > 0.1) {
        ElMessage.error($t('$uploadFileSizeTip'))
        return false
      }
      // 2.read file
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });

        // get first sheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // check data format
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        if (!jsonData[0] || !jsonData[0].JAN_CODE ) {
          ElMessage.error('JANコードはテンプレート形式でご記入ください。')
          return false
        }
        // read json to set
        let lineNo=1
        for(const data of jsonData){
          lineNo++
          const code = parseInt(data.JAN_CODE)
          if(isNaN(code) || code<10){
            ElMessage.error(`テンプレートファイル${lineNo}行目、JANコードが間違っています。`)
            return false
          }
          janCodeList.add(code)
        }
        // set tip
        if(janCodeList.size>0){
          upload.isUploadSuccess = true
          ElMessage.success('ファイルのアップロードに成功しました');
        }
      };

      reader.readAsArrayBuffer(file);
      return false;
    };

    const getParams=(dlType=null)=>{
      const params= {
        jans: Array.from(janCodeList),
        purchase_num: purchase.recommendedPurchaseMin,
        competitor_store_max: purchase.competitorStoreMax,
        amazon_direct_sales_ratio: purchase.amazonDirectSalesRatio,
        date_start: purchase.date_start,
        date_end: purchase.date_end,
        dl_type: dlType
      }
      if(!dlType){
        delete params.dl_type
      }
      return params
    }
    const checkJanCodeList=()=>{
      if (janCodeList.size < 1) {
        ElMessage.error('csvファイルを選択してください。')
        return false
      }
      return true
    }
    const downLoadTemplate = ()=>{
      window.open('template.xls', '_blank')
    }
    const handleDownload = (type) => {
      if(!checkJanCodeList()){
        return
      }
      const params = getParams(type)
      NDownLoad(params, PURCHASE_URL.GETPURCHASELIST, type)
    }

    const search = debounce(async (Page) => {
      if(!checkJanCodeList()){
        return
      }
      // download
      handleDownload('xls')

      // show 仕入れリスト
      emit('search', getParams())
    }, 500)
    onMounted(async () => {
      // 1.Calculate date range
      handlePeriodChange(radioParam.radioPicked)

      // 2.query param from db
      try {
        const res = await queryParam({
          date_start: purchase.date_start,
          date_end: purchase.date_end
        })
        const { data, code } = res.data
        if(code === 20000){
          purchase.amazonDirectSalesRatio=data.amazon_retail_customer
          purchase.competitorStoreMax=data.competing_store_num_limit
          purchase.recommendedPurchaseMin = data.purchase_num_limit
        }
      } catch(e) {
        ElMessage.warning('データの取得に失敗しました')
      }
    })
    return {
      ...toRefs(purchase),
      ...toRefs(upload),
      ...toRefs(radioParam),
      uploadFile,
      handleDownload,
      formatterNum,
			resetSettings,
			saveSettings,
      handlePeriodChange,
      downLoadTemplate,
      getParams,
      search,
    }
  }
})
</script>

<style lang="scss" scoped>

.purchase {
	&-wrapper {
		margin-top: 52px;
	}

	&-title {
		margin-left: 4px;
	}

	&-condition-wrapper {
		padding: 16px 24px;
    border-radius: 8px;
    background: #FAFAFA;
		box-shadow: 0px 0px 4px 0px #D7DBEC inset;
	}

	&-settings-title {
		display: flex;
		align-items: center;
		color: #777;
		font-size: 16px;
		font-weight: 500;
		margin-bottom: 8px;
	}
}
</style>
