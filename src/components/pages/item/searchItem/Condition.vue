<template>
  <ConditionFrame>
    <div>
      <el-form
        label-width="210px"
        label-position="left"
        :model="ruleForm"
        :rules="rules"
        ref="formRef"
      >
        <el-row :gutter="0">
          <el-col :span="14">
            <el-form-item :label="$t('$category')">
              <CategoryCascade
                :cidPath="cidPath"
                type="all"
                @callback="getCategory"
              ></CategoryCascade>
            </el-form-item>
          </el-col>
          <el-col :span="10" v-if="hasJANController">
            <el-form-item :label="$t('$jancode')">
              <NInput v-model="jancode" name="jancode"></NInput>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="14">
            <el-form-item :label="$t('$shopName')">
              <el-input v-model="shopName" name="shopName"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item :label="$t('$shopNameExcludeKeyword')">
              <el-input
                v-model="shopNameExcludeKeyword"
                name="shopNameExcludeKeyword"
              ></el-input>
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
          <el-col :span="14">
            <el-form-item :label="$t('$priceRange')" prop="price">
              <NInput
                v-model="price1"
                @input="formatterNum('price1')"
                name="price1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="price2"
                @input="formatterNum('price2')"
                name="price2"
              ></NInput>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item>
              <template #label>
                {{ $t('$tag') }}
                <Tooltip :msg="$t('$tagDescription')" />
              </template>
              <NInput v-model="tag" name="tag"></NInput>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="14">
            <el-form-item :label="$t('$lastSaleAll30')" prop="sales">
              <NInput
                v-model="sale1"
                @input="formatterNum('sale1')"
                name="sale1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="sale2"
                @input="formatterNum('sale2')"
                name="sale2"
              ></NInput>
            </el-form-item>
          </el-col>
          <el-col :span="10" v-if="statSimpleController">
            <el-form-item>
              <template #label>
                {{ $t('$inventory') }}
                <Tooltip :msg="$t('$itemTooltipRakuten2')" />
              </template>
              <NSelect
                v-model="inventory"
                :dataList="inventoryList"
                class="small"
                name="inventory"
              ></NSelect>
            </el-form-item>
          </el-col>
          <el-col :span="10" v-else>
            <el-form-item :label="$t('$advertise')">
              <NSelect
                v-model="advertise"
                :dataList="advertiseList"
                name="advertise"
              ></NSelect>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="14">
            <el-form-item :label="$t('$reviewNum2')" prop="review">
              <NInput
                v-model="review1"
                @input="formatterNum('review1')"
                name="review1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="review2"
                @input="formatterNum('review2')"
                name="review2"
              ></NInput>
            </el-form-item>
          </el-col>

          <!-- statSimpleController单纯判断显示位置 -->
          <el-col :span="10" v-if="statSimpleController">
            <el-form-item :label="$t('$advertise')">
              <NSelect
                v-model="advertise"
                :dataList="advertiseList"
                name="advertise"
              ></NSelect>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10" class="q-mb-sm items-center">
          <el-col :span="11"></el-col>
          <el-col :span="2">
            <NButton
              id="rakuten_yahoo"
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

import { debounce } from 'lodash'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'

import { ConditionFrame, NButton, NInput, Tooltip } from 'src/components/'
import CategoryCascade from 'src/components/CategoryCascade.vue'
import { NSelect } from 'src/components/form/'
export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NButton,
    NInput,
    NSelect,
    Tooltip,
    CategoryCascade
  },
  emits: ['search'],
  injects: ['showDialog', 'checkedName', 'formSize'],
  setup(_, { emit }) {
    const route = useRoute()
    const state = reactive({
      jancode: '',
      shopName: route?.query?.shop_title || '',
      shopNameExcludeKeyword: '',
      itemIncludeKeyword: route.query.item_keyword_like
        ? decodeURIComponent(route.query.item_keyword_like)
        : '',
      itemExcludeKeyword: '',
      price1: '',
      price2: '',
      tag: '',
      sale1: '',
      sale2: '',
      inventory: '',
      inventoryList: [
        { label: '指定なし', value: '' },
        { label: '有り', value: 1 },
        { label: '無し', value: 0 }
      ],
      review1: '',
      review2: '',
      advertise: '',
      advertiseList: [
        { label: '指定なし', value: '' },
        { label: '有り', value: 1 },
        { label: '無し', value: 0 }
      ],
      ruleForm: {
        price1: '',
        price2: '',
        sale1: '',
        sale2: '',
        review1: '',
        review2: ''
      },
      //
      market: route.query?.Cpage || 'rakuten',
      injectSearchParams: inject('searchParams'),
      formSize: inject('formSize'),
      formRef: null,
      cidPath: route.query.cid_path
        ? decodeURIComponent(route.query.cid_path)
        : ''
    })
    const geneValidatePass = (type) => {
      const validatePass = (rule, value, callback) => {
        if (
          ![undefined, ''].includes(state[type + '1']) &&
          !state[type + '1'].match(/^[0-9]*$/g)
        ) {
          callback(new Error($t('$shop_search_24')))
          return
        }
        if (
          ![undefined, ''].includes(state[type + '2']) &&
          !state[type + '2'].match(/^[0-9]*$/g)
        ) {
          callback(new Error($t('$shop_search_24')))
          return
        }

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
      review: [{ validator: geneValidatePass('review'), trigger: 'blur' }]
    })
    const params = computed(() => {
      return {
        market: state.market,
        cid_path: state.cidPath,
        shop_keyword_like: state.shopName,
        shop_keyword_cut: state.shopNameExcludeKeyword,
        item_keyword_like: state.itemIncludeKeyword,
        item_keyword_cut: state.itemExcludeKeyword,
        price_start: state.price1,
        price_end: state.price2,
        last_30_sales_start: state.sale1 ? state.sale1 * 1000 : '',
        last_30_sales_end: state.sale2 ? state.sale2 * 1000 : '',
        review_num_start: state.review1,
        review_num_end: state.review2,
        tag_keyword_like: state.tag,
        has_inventory: state.inventory !== '' ? Number(state.inventory) : null, // [0,1] or null
        has_ads: state.advertise !== '' ? Number(state.advertise) : null, // [0,1] or null
        jan: state.jancode,
        sort_type: 'last_30_sales',
        order_type: 'desc', // asc
        dl_type: '' // ["xls", "csv"]
      }
    })
    function getCategory(category, flag) {
      state.cidPath = category
    }
    const submitForm = debounce(async () => {
      if (state.formRef) {
        try {
          await state.formRef.validate()
          state.injectSearchParams = params.value
          emit('search')
        } catch (error) {}
      }
    }, 500)

    // stat(Old) or statSimple(New)
    const statSimpleController = computed(() =>
      store.getters['example/getAllAuthPro']('StatSimpleController')
    )
    onMounted(() => {
      if (state.cidPath) {
        submitForm()
      }
    })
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
    function formatterNum(key) {
      state[key] = (state[key] + '').replace(/\D/g, '')
    }
    return {
      hasJANController,
      statSimpleController,
      formatterNum,
      getCategory,
      ...toRefs(state),
      rules,
      submitForm
    }
  }
})
</script>
<style scoped lang="scss">
:deep(.el-input) {
  width: 200px;
}

:deep(.el-form-item) {
  margin-bottom: 15px;
}
:deep(.el-form-item .el-form-item__label) {
  color: #333;
  font-weight: 900;
}
</style>
