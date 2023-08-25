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
                :cidPath="cidPath"
                :type="all"
                @callback="getCategory"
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
          <el-col :span="11"></el-col>
          <el-col :span="2">
            <NButton
              id="amazon"
              type="default"
              class="row justify-center"
              colorType="green"
              @click.stop="submitForm('ruleForm')"
            >
              <q-icon name="fas fa-search" class="q-mr-xs"></q-icon>
              {{ $t('$searchItem') }}
            </NButton>
          </el-col>
          <el-col :span="11"></el-col>
        </el-row>
      </el-form>
    </div>
  </ConditionFrame>
</template>

<script>
import {
  defineComponent,
  inject,
  reactive,
  toRefs,
  computed,
  onMounted
} from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'boot/i18n.js'
import { debounce } from 'lodash'

import store from 'src/store/index.js'

import CategoryCascade from 'src/components/CategoryCascade.vue'
import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import NInput from 'src/components/NInput'
import NSelect from 'src/components/form/NSelect.vue'
export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NSelect,
    NButton,
    NInput,
    CategoryCascade
  },
  emits: ['searchAmazon'],
  injects: ['showDialog', 'checkedName', 'formSize', 'searchParams'],
  setup(_, { emit }) {
    const route = useRoute()
    const state = reactive({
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
      conditionLoading: false
    })

    const params = computed(() => {
      return {
        market: state.market,
        cid_path: state.cidPath,
        jan: state.jancode,
        asin: state.asin,
        tag_keyword_like: state.brand,
        item_keyword_like: state.itemIncludeKeyword,
        item_keyword_cut: state.itemExcludeKeyword,
        price_start: state.price1,
        price_end: state.price2,
        last_30_sales_start: state.sale1 ? state.sale1 * 1000 : '',
        last_30_sales_end: state.sale2 ? state.sale2 * 1000 : '',
        review_num_start: state.review1,
        review_num_end: state.review2,
        review_rate_start: state.reviewRate1,
        review_rate_end: state.reviewRate2,
        shop_count_start: state.shopCount1,
        shop_count_end: state.shopCount2,
        shop_fba_count_start: state.shopFbaCount1,
        shop_fba_count_end: state.shopFbaCount2,
        amazon_self:
          state.excludeAmazonRetail === '' ? null : state.excludeAmazonRetail,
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
    const submitForm = debounce(async () => {
      if (state.formRef) {
        try {
          await state.formRef.validate()
          state.injectSearchParams = params.value
          emit('searchAmazon')
        } catch (error) {}
      }
    }, 500)
    function getCategory(category, flag) {
      state.cidPath = category
    }
    // JANCODE
    const hasJANController = computed(() => {
      let result
      if (state.market === 'rakuten') {
        result = store.getters['example/getAllAuthPro']('DLFileHasJan')
      } else if (state.market === 'yahoo') {
        result = store.getters['example/getAllAuthPro']('YahooDLFileHasJan')
      } else {
        result = store.getters['example/getAllAuthPro']('AmazonDLFileHasJan')
      }
      return result
    })

    onMounted(() => {
      if (state.cidPath) {
        submitForm()
      }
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
      ...toRefs(state)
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
</style>
