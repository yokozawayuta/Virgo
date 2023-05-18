<template>
  <ConditionFrame>
    <div>
      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$category') }}
          </span>
        </el-col>
        <el-col :span="9">
          <NSelect v-model="category" :dataList="categoryList"></NSelect>
        </el-col>
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$jancode') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NInput
            v-model="jancode"
            class="userInput"
            @focus="handleValidate(jancode)"
          ></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$shopName') }}
          </span>
        </el-col>
        <el-col :span="9">
          <NInput
            v-model="shopName"
            class="userInput"
            @focus="handleValidate(shopName)"
          ></NInput>
        </el-col>
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$shopNameExcludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NInput
            v-model="shopNameExcludeKeyword"
            class="userInput"
            @focus="handleValidate(shopNameExcludeKeyword)"
          ></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$itemIncludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="9">
          <NInput
            v-model="itemIncludeKeyword"
            class="userInput"
            @focus="handleValidate(itemIncludeKeyword)"
          ></NInput>
        </el-col>
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$itemExcludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NInput
            v-model="itemExcludeKeyword"
            class="userInput"
            @focus="handleValidate(itemExcludeKeyword)"
          ></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$priceRange') }}
          </span>
        </el-col>
        <el-col :span="9" class="row items-center">
          <NInput
            v-model="price1"
            class="userInput"
            @focus="handleValidate(price1)"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="price2"
            class="userInput"
            @focus="handleValidate(price2)"
          ></NInput>
        </el-col>
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$tag') }}
            <ToolTip :msg="$t('$itemTooltipRakuten1')"></ToolTip>
          </span>
        </el-col>
        <el-col :span="4">
          <NInput
            v-model="tag"
            class="userInput"
            @focus="handleValidate(tag)"
          ></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$lastSaleAll30') }}
          </span>
        </el-col>
        <el-col :span="9" class="row items-center">
          <NInput
            v-model="sale1"
            class="userInput"
            @focus="handleValidate(sale1)"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="sale2"
            class="userInput"
            @focus="handleValidate(sale2)"
          ></NInput>
        </el-col>
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$inventory') }}
            <ToolTip :msg="$t('$itemTooltipRakuten2')"></ToolTip>
          </span>
        </el-col>
        <el-col :span="5">
          <NSelect v-model="inventory" :dataList="inventoryList"></NSelect>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-md items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$reviewNum2') }}
          </span>
        </el-col>
        <el-col :span="9" class="row items-center">
          <NInput
            v-model="review1"
            class="userInput"
            @focus="handleValidate(review1)"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="review2"
            class="userInput"
            @focus="handleValidate(review2)"
          ></NInput>
        </el-col>
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$advertise') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NSelect v-model="advertise" :dataList="advertiseList"></NSelect>
        </el-col>
      </el-row>
      <el-row :gutter="10" class="q-mb-sm items-center">
        <el-col :span="24" class="">
          <NButton
            id=""
            type="default"
            class="row justify-center"
            colorType="green"
            @click="update"
          >
            データ更新
          </NButton>
          <NButton
            id=""
            type="default"
            class="row justify-center"
            colorType="green"
            @click="search"
          >
            {{ $t('$searchItem') }}
          </NButton>
        </el-col>
      </el-row>
    </div>
  </ConditionFrame>
</template>

<script>
import { defineComponent, inject, reactive, toRefs, computed } from 'vue'
import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import NInput from 'src/components/NInput'
import NSelect from 'src/components/form/NSelect.vue'
import ToolTip from 'src/components/Tooltip'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NButton,
    NInput,
    NSelect,
    ToolTip
  },
  props: {
    //
  },
  // emits: ['setParams'],
  injects: ['refresh'],
  setup(_, { emit }) {
    // const route = useRouter()
    const state = reactive({
      category: '',
      categoryList: [
        { label: 'aaa', value: 'a' },
        { label: 'abc', value: '1' }
      ],
      jancode: '',
      shopName: '',
      shopNameExcludeKeyword: '',
      itemIncludeKeyword: '',
      itemExcludeKeyword: '',
      price1: '',
      price2: '',
      tag: '',
      sale1: '',
      sale2: '',
      inventory: '',
      inventoryList: [
        { label: 'aaa', value: 'a' },
        { label: 'abc', value: '1' }
      ],
      review1: '',
      review2: '',
      advertise: '',
      advertiseList: [
        { label: 'aaa', value: 'a' },
        { label: 'abc', value: '1' }
      ],
      injectSearchParams: inject('searchParams'),
      refresh: inject('refresh')
    })

    const params = computed(() => {
      return {
        market: 'rakuten',
        cid_path: state.category,
        shop_keyword_like: state.shopName,
        shop_keyword_cut: state.shopNameExcludeKeyword,
        item_keyword_like: state.itemIncludeKeyword,
        item_keyword_cut: state.itemExcludeKeyword,
        price_start: state.price1,
        price_end: state.price2,
        last_30_sales_start: state.sale1,
        last_30_sales_end: state.sale2,
        review_num_start: state.review1,
        review_num_end: state.review2,
        tag_keyword_like: state.tag,
        has_inventory: state.inventory, // [0,1]
        has_ads: state.advertise, // [0,1]
        jan: state.jancode,
        sort_type: 'last_30_sales',
        order_type: 'desc', // asc
        // page: 1,
        // page_size: 20,
        dl_type: '' // ["xls", "csv"]
      }
    })
    const search = () => {
      state.refresh = true
    }
    const update = () => {
      console.log('UPDATE')
      state.injectSearchParams = params.value
    }
    function handleValidate($event) {
      // console.log($event)
    }
    return {
      search,
      update,
      handleValidate,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
:deep(.el-select .el-input) {
  width: auto;
  min-width: 180px;
}
:deep(.el-input) {
  width: 180px;
}
</style>

// const AmazonParams = { // market: 'rakuten', // cid_path: '', //
item_keyword_like: '', // item_keyword_cut: '', // price_start: '', //
price_end: '', // last_30_sales_start: '', // last_30_sales_end: '', //
review_num_start: '', // review_num_end: '', // review_rate_start: '', //
tag_keyword_like: '', // jan: '', // asin: '', // shop_count_start: '', //
shop_fba_count_start: '', // no_amazon_self: '', // 1 // sort_type:
'last_30_sales', // // ["last_7_sales", "last_14_sales", "last_30_sales",
"last_7_num", "last_14_num", "last_30_num", "review_num", "review_rate",
"shop_count", "shop_fba_count"], "last_30_sales"] // order_type: 'desc', // asc
// page: 1, // page_size: 20, // dl_type: 'xls' // ["xls", "csv"] // }
