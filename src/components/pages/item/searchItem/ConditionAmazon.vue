<template>
  <ConditionFrame>
    <div>
      <el-form
        label-width="210px"
        label-position="left"
        :model="ruleForm"
        :rules="rules"
        ref="formRef"
        v-loading2="conditionLoading"
      >
        <el-row :gutter="0">
          <el-col :span="24">
            <el-form-item :label="$t('$category')">
              <CategoryCascade
                v-if="showCategory"
                :cidPath="cidPath"
                type="all"
                @callback="getCategory"
                @getCategoryTitles="getCategoryTitles"
                ref="categoryCascade"
              ></CategoryCascade>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row
          :gutter="0"
          class="q-mb-sm items-center"
          v-if="hasJANController"
        >
          <el-col :span="24">
            <el-form-item :label="$t('$jancode')">
              <NInput
                v-model="jancode"
                class="userInput"
                name="jancode"
              ></NInput>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="14">
            <el-form-item :label="$t('$asin')">
              <NInput v-model="asin" class="userInput" name="asin"></NInput>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item :label="$t('$brand')">
              <NInput v-model="brand" class="userInput" name="brand"></NInput>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="14">
            <el-form-item :label="$t('$itemIncludeKeyword')">
              <el-input
                v-model="itemIncludeKeyword"
                name="itemIncludeKeyword"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item :label="$t('$itemExcludeKeyword')">
              <el-input
                v-model="itemExcludeKeyword"
                name="itemExcludeKeyword"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$priceRange')" prop="price">
              <NInput
                v-model="price1"
                class="userInput"
                @input="formatterNum('price1')"
                name="price1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="price2"
                class="userInput"
                @input="formatterNum('price2')"
                name="price2"
              ></NInput>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$lastSaleAll30')" prop="sales">
              <NInput
                v-model="sale1"
                class="userInput"
                @input="formatterNum('sale1')"
                name="sale1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="sale2"
                class="userInput"
                @input="formatterNum('sale2')"
                name="sale2"
              ></NInput>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$reviewNum2')" prop="review">
              <NInput
                v-model="review1"
                class="userInput"
                @input="formatterNum('review1')"
                name="review1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="review2"
                class="userInput"
                @input="formatterNum('review2')"
                name="review2"
              ></NInput>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$evaluation')" prop="reviewRate">
              <NInput
                v-model="reviewRate1"
                onkeyup="this.value= this.value.match(/\d+(\.\d{0,2})?/) ? this.value.match(/\d+(\.\d{0,2})?/)[0] : ''"
                class="userInput"
                name="reviewRate1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="reviewRate2"
                onkeyup="this.value= this.value.match(/\d+(\.\d{0,2})?/) ? this.value.match(/\d+(\.\d{0,2})?/)[0] : ''"
                class="userInput"
                name="reviewRate2"
              ></NInput>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$visitors')" prop="shopCount">
              <NInput
                v-model="shopCount1"
                class="userInput"
                @input="formatterNum('shopCount1')"
                name="shopCount1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="shopCount2"
                class="userInput"
                @input="formatterNum('shopCount2')"
                name="shopCount2"
              ></NInput>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item
              :label="$t('$fba') + $t('$visitors')"
              prop="shopFbaCount"
            >
              <NInput
                v-model="shopFbaCount1"
                class="userInput"
                @input="formatterNum('shopFbaCount1')"
                name="shopFbaCount1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="shopFbaCount2"
                class="userInput"
                @input="formatterNum('shopFbaCount2')"
                name="shopFbaCount2"
              ></NInput>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$excludeAmazonRetail')">
              <NSelect
                v-model="excludeAmazonRetail"
                :dataList="excludeAmazonRetailList"
                name="excludeAmazonRetail"
              ></NSelect>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10" class="q-mb-sm items-center">
          <el-col :span="8"></el-col>
          <el-col :span="6">
            <div class="reset-btn">
              <span @click="reset(true)">
                <font-awesome-icon :icon="['fas', 'rotate-left']" />
                {{ $t('$reset') }}
              </span>
              <NButton
                id="amazon"
                type="default"
                class="row justify-center"
                colorType="green"
                @click.stop="submitForm(1)"
              >
                <q-icon name="fas fa-search" class="q-mr-xs"></q-icon>
                {{ $t('$searchItem') }}
              </NButton>
            </div>
          </el-col>
          <el-col :span="11"></el-col>
        </el-row>
      </el-form>
    </div>
    <template #extra-button>
      <SaveLoadResetCondition
        v-if="isSearchItem"
        :saveDatas="saveDatas"
        :categoryTitles="categoryTitles"
        :params="params"
        @saveCondition="saveCondition"
        @loadSaveData="loadSaveData"
        @updateCondition="updateCondition"
        @updateSaveData="updateSaveData"
        @deleteSaveData="deleteSaveData"
      />
    </template>
  </ConditionFrame>
</template>

<script>
import {
  defineComponent,
  inject,
  reactive,
  toRefs,
  computed,
  onMounted,
  nextTick
} from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { debounce } from 'lodash'

import { getChildrenList } from '@/api/genre.js'
import { $t } from '@/boot/i18n.js'
import CategoryCascade from '@/components/CategoryCascade.vue'
import ConditionFrame from '@/components/ConditionFrame'
import NButton from '@/components/NButton'
import NInput from '@/components/NInput'
import NSelect from '@/components/form/NSelect.vue'
import SaveLoadResetCondition from '@/components/pages/item/searchItem/partials/SaveLoadResetCondition.vue'
import { getLocal } from '@/pages/shop/list/compare/compare'
import store from '@/store/index.js'
import {
  saveSearchItemCondition,
  syncSearchItemConditionLocalStorage,
  loadSearchItemFromLocalStorage,
  validateInvalidPropertiesAmazonUtil,
  updateSearchConditionAmazonUtil
} from '@/util/'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NSelect,
    NButton,
    NInput,
    CategoryCascade,
    SaveLoadResetCondition
  },
  emits: ['searchAmazon', 'updateCalculation'],
  injects: ['showDialog', 'checkedName', 'formSize', 'searchParams'],
  setup(_, { emit }) {
    const route = useRoute()
    const router = useRouter()
    const state = reactive({
      showCategory: false,
      jancode: '',
      asin: route?.query?.asin || '',
      brand: '',
      itemIncludeKeyword: '',
      itemExcludeKeyword: '',
      price1: '',
      price2: '',
      sale1: '',
      sale2: '',
      review1: '',
      review2: '',
      reviewRate1: '',
      reviewRate2: '',
      shopCount1: '',
      shopCount2: '',
      shopFbaCount1: '',
      shopFbaCount2: '',
      excludeAmazonRetail: '',
      excludeAmazonRetailList: [
        { label: '指定なし', value: '' },
        { label: '直販のみ', value: 1 },
        { label: '直販以外', value: 0 }
      ],
      ruleForm: {
        price1: '',
        price2: '',
        sale1: '',
        sale2: '',
        review1: '',
        review2: '',
        reviewRate1: '',
        reviewRate2: '',
        shopCount1: '',
        shopCount2: ''
      },
      formRef: null,
      market: route.query?.Cpage || 'rakuten',
      injectSearchParams: inject('searchParams'),
      formSize: inject('formSize'),
      cidPath: route.query.cid_path
        ? decodeURIComponent(route.query.cid_path)
        : '',
      conditionLoading: false,
      curPage: 1,
      //
      isSearchItem: route.path.includes('/item/search'),
      saveDatas: [],
      categoryTitles: '',
      categoryCascade: {}
    })

    const params = computed(() => {
      return {
        market: state.market,
        cid_path: state.cidPath,
        jan: state.jancode,
        asin: state.asin, // only Amazon
        tag_keyword_like: state.brand,
        item_keyword_like: state.itemIncludeKeyword,
        item_keyword_cut: state.itemExcludeKeyword,
        price_start: state.price1,
        price_end: state.price2,
        last_30_sales_start: state.sale1 ? state.sale1 * 1000 : '',
        last_30_sales_end: state.sale2 ? state.sale2 * 1000 : '',
        review_num_start: state.review1,
        review_num_end: state.review2,
        review_rate_start: state.reviewRate1, // only Amazon
        review_rate_end: state.reviewRate2, // only Amazon
        shop_count_start: state.shopCount1, // only Amazon
        shop_count_end: state.shopCount2, // only Amazon
        shop_fba_count_start: state.shopFbaCount1, // only Amazon
        shop_fba_count_end: state.shopFbaCount2, // only Amazon
        curPage: state.curPage,
        amazon_self: state.excludeAmazonRetail, // only Amazon
        dl_type: '' // ["xls", "csv"]
      }
    })

    const geneValidatePass = (type) => {
      const validatePass = (rule, value, callback) => {
        if (
          ![undefined, ''].includes(state[type + '1']) &&
          ![undefined, ''].includes(state[type + '2'])
        ) {
          if (state[type + '1'] * 1 > state[type + '2'] * 1) {
            callback(new Error($t('$shop_search_24')))
          } else {
            callback()
          }
        } else {
          callback()
        }
      }
      return validatePass
    }
    const rules = reactive({
      sales: [{ validator: geneValidatePass('sale'), trigger: 'blur' }],
      price: [{ validator: geneValidatePass('price'), trigger: 'blur' }],
      review: [{ validator: geneValidatePass('review'), trigger: 'blur' }],
      reviewRate: [
        { validator: geneValidatePass('reviewRate'), trigger: 'blur' }
      ],
      shopCount: [
        { validator: geneValidatePass('shopCount'), trigger: 'blur' }
      ],
      shopFbaCount: [
        { validator: geneValidatePass('shopFbaCount'), trigger: 'blur' }
      ]
    })
    const submitForm = debounce(async (Page) => {
      params.value.curPage = Page
      if (state.formRef) {
        try {
          await state.formRef.validate()
          state.injectSearchParams = params.value
          localStorage.setItem(
            state.market + 'itemSearchCondition',
            JSON.stringify(params.value)
          )
          emit('searchAmazon')
        } catch (error) {}
      }
    }, 500)
    function getCategory(category, flag) {
      // TODO: ALLがない場合がある
      console.log(category)
      state.cidPath = category
    }

    function reset() {
      state.showCategory = false
      state.cidPath = ''
      state.brand = ''
      state.itemIncludeKeyword = ''
      state.itemExcludeKeyword = ''
      state.price1 = ''
      state.price2 = ''
      state.sale1 = ''
      state.sale2 = ''
      state.review1 = ''
      state.review2 = ''
      state.reviewRate1 = ''
      state.reviewRate2 = ''
      state.shopCount1 = ''
      state.shopCount2 = ''
      state.shopFbaCount2 = ''
      state.shopFbaCount1 = ''
      state.jancode = ''
      state.asin = ''
      state.excludeAmazonRetail = ''

      localStorage.removeItem(state.market + 'itemSearchCondition')
      nextTick(() => {
        state.showCategory = true
      })
    }
    // JANCODE
    const hasJANController = computed(() => {
      let result
      if (state.market === 'rakuten') {
        result = store.getters['example/getAllAuth']('JanOptionRakuten')
      } else if (state.market === 'yahoo') {
        result = store.getters['example/getAllAuth']('JanOptionYahoo')
      } else {
        result = store.getters['example/getAllAuth']('JanOptionAmazon')
      }
      return result
    })

    async function checkCidPath(params,cidPath)  {
      const res = await getChildrenList(params)
      if (res.data.code === 20000) {
        const result = res.data.data.children.filter((item) => {
          return (item.status.type === 0) && (cidPath.indexOf(item.cid_path) > -1)
        })
        return result.length > 0
      } else {
        return false
      }
    }

    const getCategoryTitles = (string) => {
      state.categoryTitles = string
    }

    // index.vue または loadSaveData からも参照されている emit
    const updateCondition = (saveData) => {
      const searchCondition = updateSearchConditionAmazonUtil(params.value, saveData)
      // TODO: cid_Path が undefined の場合（ALL）はどうする？
      console.log(searchCondition.cid_path)
      if (searchCondition.cid_path) {
        // CategoryCascade.vue の初期化関数を実行
        state.categoryCascade.initFormsByLocalStorage(searchCondition.cid_path)
      }
    }

    // SaveLoadResetCondition からの emit
    const saveCondition = (name, description, categoryName) => {
      const saveDatas = loadSearchItemFromLocalStorage(state.market) ?? []
      const storeCalculation = store.state.example.calculation[state.market] || ''

      state.saveDatas = saveSearchItemCondition(
        name,
        description,
        params.value,
        saveDatas,
        storeCalculation,
        categoryName
      )
      syncSearchItemConditionLocalStorage(state.saveDatas, state.market)
    }

    // SaveLoadResetCondition からの emit
    const updateSaveData = (newData) => {
      state.saveDatas = newData
      syncSearchItemConditionLocalStorage(state.saveDatas, state.market)
    }

    // SaveLoadResetCondition からの emit
    const deleteSaveData = (index) => {
      if (index === null) {
        return
      }
      state.saveDatas.splice(index, 1)
      syncSearchItemConditionLocalStorage(state.saveDatas, state.market)
    }

    // SaveLoadResetCondition からの emit
    const loadSaveData = (index) => {
      const checkedData = validateInvalidPropertiesAmazonUtil(state.saveDatas[index].saveData)
      updateCondition(checkedData)
      const calculation = state.saveDatas[index].saveData.storeCalculation
      emit('updateCalculation', calculation)
    }

    /**
     * 初期データをチェックして設定します。
     * この関数は、クエリパラメータまたはローカルストレージを元に状態を初期化します。
     * @async
     * @function
     * @returns {Promise<void>} なし
     */
    const checkAndSetInitialData = async () => {
      const params = {
        product_type: "all",
        cid_path: "",
        market: "amazontree"
      }
      if (route?.query?.cid_path) {
        await initializeStateFromQuery(params)
      } else {
        await initializeStateFromLocalStorage(params)
      }
      state.showCategory = true
    }

    /**
     * クエリパラメータから状態を初期化します。
     * クエリから取得したデータを使用して、状態とローカルストレージを更新します。
     * @async
     * @function
     * @param {Object} params - 初期化に使用するパラメータ
     * @param {string} params.product_type - 製品のタイプ
     * @param {string} params.cid_path - カテゴリIDのパス
     * @param {string} params.market - 現在の市場の名称
     * @returns {Promise<void>} なし
     */
    const initializeStateFromQuery = async (params) => {
      const cidPath = decodeURIComponent(route.query.cid_path)
      const res = await checkCidPath(params, cidPath)
      if (res) {
        state.cidPath = cidPath;
        state.itemIncludeKeyword = decodeURIComponent(route?.query?.item_keyword_like || '')
        state.shopName = decodeURIComponent(route?.query?.shop_title || '')
        const obj = {
          item_keyword_like: state.itemIncludeKeyword,
          cid_path: state.cidPath,
          shop_keyword_like: state.shopName,
          curPage: 1
        }
        localStorage.setItem(state.market + 'itemSearchCondition', JSON.stringify(obj))
        router.push({ name: 'searchItem', query: { Cpage: state.market } })
      } else {
        reset()
      }
    }

    /**
     * ローカルストレージから状態を初期化します。ストレージ内の保存済み条件を確認して、状態を更新します。
     * @async
     * @function
     * @param {Object} params - 初期化に使用するパラメータ
     * @param {string} params.product_type - 製品のタイプ
     * @param {string} params.cid_path - カテゴリIDのパス
     * @param {string} params.market - 現在の市場の名称
     * @returns {Promise<void>} なし
     */
    const initializeStateFromLocalStorage = async (params) => {
      if (getLocal(state.market + 'itemSearchCondition')) {
        const obj = getLocal(state.market + 'itemSearchCondition')
        if (obj.cid_path !== ''){
          const res = await checkCidPath(params, obj.cid_path)
          if (res) {
            Object.assign(state, {
              cidPath: obj.cid_path,
              brand: obj.tag_keyword_like,
              itemIncludeKeyword: obj.item_keyword_like,
              itemExcludeKeyword: obj.item_keyword_cut,
              price1: obj.price_start ? obj.price_start * 1 : '',
              price2: obj.price_end ? obj.price_end * 1 : '',
              sale1: obj.last_30_sales_start ? parseInt(obj.last_30_sales_start / 1000) + '' : '',
              sale2: obj.last_30_sales_end ? parseInt(obj.last_30_sales_end / 1000) + '' : '',
              review1: obj.review_num_start || '',
              review2: obj.review_num_end || '',
              inventory: obj.has_inventory || '',
              advertise: obj.has_ads || '',
              jancode: obj.jan || '',
              asin: obj.asin || '',
              curPage: obj.curPage || 1,
              reviewRate1: obj.review_rate_start || '',
              reviewRate2: obj.review_rate_end || '',
              shopCount1: obj.shop_count_start || '',
              shopCount2: obj.shop_count_end || '',
              shopFbaCount1: obj.shop_fba_count_start || '',
              shopFbaCount2: obj.shop_fba_count_end || '',
              excludeAmazonRetail: obj.amazon_self
            })
          } else {
            state.cidPath = ''
            state.curPage = 1
          }
        } else {
          state.cidPath = ''
          state.curPage = 1
        }
      }
      submitForm(state.curPage)
    }

    // life cycle
    onMounted(async () => {
      await checkAndSetInitialData();
      state.saveDatas = loadSearchItemFromLocalStorage(state.market) ?? []
      state.breadCrumb = [
        { title: $t('$searchItem') }
      ]
    })

    function formatterNum(key) {
      state[key] = (state[key] + '').replace(/\D/g, '')
    }

    return {
      getCategory,
      rules,
      submitForm,
      params,
      hasJANController,
      formatterNum,
      ...toRefs(state),
      reset,
      saveCondition,
      updateCondition,
      updateSaveData,
      deleteSaveData,
      loadSaveData,
      getCategoryTitles
    }
  }
})
</script>
<style scoped lang="scss">
:deep(.el-input) {
  width: 200px;
}

:deep(.el-form-item) {
  margin-bottom: 5px;
}

:deep(.el-form-item .el-form-item__label) {
  color: #333;
  font-weight: 900;
}

.reset-btn {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: center;

  span {
    background: white;
    border: 1px solid #46b8da;
    border-radius: 4px;
    color: #46b8da;
    cursor: pointer;
    display: inline-block;
    font-size: 14px;
    height: 36px;
    margin-right: 20px;
    padding: 5px 8px;
    text-align: center;
    width: 100px;
  }
}
</style>
