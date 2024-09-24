<template>
	<div class="purchase-wrapper">
		<ConditionFrame
			:hideTitle="true"
		>
			<div class="purchase-settings-title">
				<q-icon name="fas fa-cog"></q-icon>
				<span class="purchase-title">仕入れ条件の設定</span>
			</div>
			<div class="purchase-condition-wrapper">
			<el-form :model="purchase" label-width="140px" label-position="left">
				<el-row :gutter="10" class="items-center" style="margin-top: 15px;">
					<!-- 推奨仕入れ数 下限 -->
					<el-col :span="6" style="text-align: left;">
						<el-form-item label="推奨仕入れ数 下限" prop="recommendedPurchaseMin">
							<NInput
								v-model="recommendedPurchaseMin"
								@input="formatterNum('recommendedPurchaseMin')"
								name="recommendedPurchaseMin"
								style="width: 120px">
							</NInput>個
						</el-form-item>
					</el-col>

					<!-- 競合店舗数 上限 -->
					<el-col :span="6" style="text-align: left;">
						<el-form-item label="競合店舗数 上限" prop="competitorStoreMax">
							<NInput
								v-model="competitorStoreMax"
								@input="formatterNum('competitorStoreMax')"
								name="competitorStoreMax"
								style="width: 120px">
							</NInput>店
						</el-form-item>
					</el-col>

					<!-- Amazon直販割合 -->
					<el-col :span="6" style="text-align: left;">
						<el-form-item label="Amazon直販割合" prop="amazonDirectSalesRatio">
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
						<el-form-item label="期間指定">
							<el-radio-group
								v-model="selectedPeriod"
								@change="handlePeriodChange"
							>
								<el-radio :label="7">7日</el-radio>
								<el-radio :label="30">30日</el-radio>
								<el-radio :label="90">90日</el-radio>
							</el-radio-group>
						</el-form-item>
					</el-col>
				</el-row>

				<!-- 保存とリセットのボタン -->
				<el-row justify="start" style="margin-top: 30px;">
					<el-col :span="4" class="button-group" style="text-align: left; display: flex; gap: 10px;">
						<NButton class="purchase-save-btn" @click="saveSettings">保存</NButton>
						<NButton
							style="color: #46B8DA;
							text-align: center;
							font-size: 14px;"
							colorType="white"
							@click="resetSettings"
						>リセット</NButton>
					</el-col>
				</el-row>
			</el-form>
		</div>
		</ConditionFrame>

		<div>
			<!-- フォーマットファイルのダウンロードボタン -->
			<el-row :gutter="0">
				<el-col :span="7" class="q-mr-xs">
					<NButton colorType="white" class="btn" @click.stop="handleDownload()">
						<q-icon name="fas fa-download" class="q-mr-xs"></q-icon>
						フォーマットファイルのダウンロード
					</NButton>
				</el-col>
			</el-row>

			<!-- アップロードセクション -->
			<el-row style="margin-top: 20px;">
				<el-upload
					class="upload-demo"
					style="width: 100%;"
					drag
					auto-upload="false"
					accept=".csv"
					:before-upload="checkCsv"
					:on-change="handleChange"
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
		</div>
	</div>
</template>

<script>
import { defineComponent, reactive, toRefs, ref, onMounted } from 'vue'

import { ElMessage } from 'element-plus'

import { PURCHASE_URL, saveParam, queryParam } from '@/api/purchase.js'
import { $t } from '@/boot/i18n'
import { ConditionFrame, NInput , NButton} from '@/components/'
import { NDownLoad } from '@/util/download'

export default defineComponent({
  name: 'Condition',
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
      amazonDirectSalesRatio: 100, // Amazon直販割合の初期値
    })

    const purchaseSaved = reactive({
      recommendedPurchaseMin: 5,
      competitorStoreMax: 30,
      amazonDirectSalesRatio: 100,
    })

		const selectedPeriod = ref(7)
		const isUploadSuccess = ref(false)

    const formatterNum = (key) => {
      if (purchase[key] !== undefined) { // ここでundefinedチェックを追加
        purchase[key] = (purchase[key] + '').replace(/\D/g, '')
      }
    }

    const upload = reactive({
      tip: $t('$uploadCsvTip'),
    })

		const handlePeriodChange = (value) => {
      console.log('Selected period changed:', value);
    };

    const janCodeList = new Set()
    const radioParam = reactive({
      itemList: [
        { value: 30, label: '1ヶ月' },
        { value: 90, label: '3ヶ月' },
        { value: 365, label: '1年' },
      ],
      radioPicked: 30,
    })

		const saveSettings = async () => {
      try {
        await saveParam({
          purchase_num : Number(purchase.recommendedPurchaseMin),
          competing_store_num: Number(purchase.competitorStoreMax),
          amazon_retail_ratio : Number(purchase.amazonDirectSalesRatio),
        })
        purchaseSaved.recommendedPurchaseMin = purchase.recommendedPurchaseMin
        purchaseSaved.competitorStoreMax = purchase.competitorStoreMax
        purchaseSaved.amazonDirectSalesRatio = purchase.amazonDirectSalesRatio
      } catch (error) {
          // eslint-disable-next-line no-console
          console.error('条件取得失敗:', error)
      }
		};

		const resetSettings = () => {
			purchase.recommendedPurchaseMin = purchaseSaved.recommendedPurchaseMin;
			purchase.competitorStoreMax = purchaseSaved.competitorStoreMax;
			purchase.amazonDirectSalesRatio = purchaseSaved.amazonDirectSalesRatio;
			selectedPeriod.value = 7; // デフォルトの7日に戻す
			console.log('設定をリセットしました');
		};

    const checkCsv = (file) => {
      if (file.type !== "text/csv") {
        ElMessage.error('csvファイルのみアップロード可能')
      } else if (file.size / 1024 / 1024 > 1) {
        ElMessage.error($t('$uploadCsvTip'))
      }
      upload.tip = file.name + 'のロードに成功しました'
      return false;
    };

    const csvToArray = (str) => {
      const splitStr = str.includes('\n') ? '\n' : str.includes('\r') ? '\r' : null
      if (!splitStr) {
        ElMessage.error('JANコードはテンプレート形式でご記入ください。')
        return
      }

      janCodeList.clear()
      const rows = str.slice(str.indexOf(splitStr) + 1).split(splitStr)
      rows.forEach(row => {
        const firstColumn = row.split(',')[0].trim()
        if (firstColumn && !isNaN(firstColumn)) {
          janCodeList.add(parseInt(firstColumn))
        }
      })
    }

    const getFormatDate = (targeTime) => {
      const y = targeTime.getFullYear()
      const m = ('0' + (targeTime.getMonth() + 1)).slice(-2)
      const d = ('0' + targeTime.getDate()).slice(-2)
      return `${y}-${m}-${d}`
    }

    const handleDownload = () => {
      if (janCodeList.size < 1) {
        ElMessage.error('csvファイルを選択してください。')
        return
      }
      upload.tip = $t('$uploadCsvTip')
      const currentDate = new Date()
      const targeTime = currentDate.getTime() - radioParam.radioPicked * 24 * 60 * 60 * 1000
      const params = {
        jans: Array.from(janCodeList),
        date_start: getFormatDate(new Date(targeTime)),
        date_end: getFormatDate(currentDate),
        dl_type: 'xls'
      }
      NDownLoad(params, PURCHASE_URL.DONWLOADBYJANSCODE, 'csv')
    }

    const handleChange = (file) => {
      const reader = new FileReader();
      reader.readAsText(file.raw, "UTF-8");
      reader.onload = (evt) => {
        csvToArray(evt.target.result)
				isUploadSuccess.value = true
				ElMessage.success('ファイルのアップロードに成功しました');
      }
    }

    onMounted(async () => {
      try {
        const res = await queryParam()
        if (res && res.data) {
          purchase.recommendedPurchaseMin = Number(res.data.data.purchase_num_limit)
          purchase.competitorStoreMax = Number(res.data.data.competing_store_num_limit)
          purchase.amazonDirectSalesRatio = Number(res.data.data.amazon_retail_ratio)
          purchaseSaved.recommendedPurchaseMin = Number(res.data.data.purchase_num_limit)
          purchaseSaved.competitorStoreMax = Number(res.data.data.competing_store_num_limit)
          purchaseSaved.amazonDirectSalesRatio = Number(res.data.data.amazon_retail_ratio)
        }
      } catch (error) {
          // eslint-disable-next-line no-console
          console.error('条件取得失敗:', error)
      }
    })

    return {
      ...toRefs(purchase),
      ...toRefs(upload),
      ...toRefs(radioParam),
      selectedPeriod,
      checkCsv,
      handleChange,
      handleDownload,
      formatterNum,
			handlePeriodChange,
			resetSettings,
			saveSettings,
			isUploadSuccess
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
