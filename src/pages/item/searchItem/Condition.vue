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
          <NInput v-model="jancode" class="userInput"></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$shopName') }}
          </span>
        </el-col>
        <el-col :span="9">
          <NInput v-model="shopName" class="userInput"></NInput>
        </el-col>
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$shopNameExcludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NInput v-model="shopNameExcludeKeyword" class="userInput"></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$itemIncludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="9">
          <NInput v-model="itemIncludeKeyword" class="userInput"></NInput>
        </el-col>
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$itemExcludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NInput v-model="itemExcludeKeyword" class="userInput"></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$priceRange') }}
          </span>
        </el-col>
        <el-col :span="9" class="row items-center">
          <NInput v-model="price1" class="userInput"></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput v-model="price2" class="userInput"></NInput>
        </el-col>
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$tag') }}
            <ToolTip :msg="$t('$itemTooltipRakuten1')"></ToolTip>
          </span>
        </el-col>
        <el-col :span="4">
          <NInput v-model="tag" class="userInput"></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$lastSaleAll30') }}
          </span>
        </el-col>
        <el-col :span="9" class="row items-center">
          <NInput v-model="sale1" class="userInput"></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput v-model="sale2" class="userInput"></NInput>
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
          <NInput v-model="review1" class="userInput"></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput v-model="review2" class="userInput"></NInput>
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
import { defineComponent, inject, reactive, toRefs } from 'vue'
// import { useRouter } from 'vue-router'
// import { searchItem } from 'src/api/item.js'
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
  setup(_) {
    // const route = useRouter()
    const state = reactive({
      category: 'aaa',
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
      inventory: 'baa',
      inventoryList: [
        { label: 'aaa', value: 'a' },
        { label: 'abc', value: '1' }
      ],
      review1: '',
      review2: '',
      advertise: 'caa',
      advertiseList: [
        { label: 'aaa', value: 'a' },
        { label: 'abc', value: '1' }
      ],
      injectSearchParams: inject('searchParams')
    })

    // const AmazonParams = {
    //   market: 'rakuten',
    //   cid_path: '',
    //   item_keyword_like: '',
    //   item_keyword_cut: '',
    //   price_start: '',
    // price_end: '',
    //   last_30_sales_start: '',
    // last_30_sales_end: '',
    //   review_num_start: '',
    // review_num_end: '',
    //   review_rate_start: '',
    //   tag_keyword_like: '',
    //   jan: '',
    //   asin: '',
    //   shop_count_start: '',
    //   shop_fba_count_start: '',
    //   no_amazon_self: '', // 1
    //   sort_type: 'last_30_sales',
    //   // ["last_7_sales", "last_14_sales", "last_30_sales", "last_7_num", "last_14_num", "last_30_num", "review_num", "review_rate", "shop_count", "shop_fba_count"], "last_30_sales"]
    //   order_type: 'desc', // asc
    //   page: 1,
    //   page_size: 20,
    //   dl_type: 'xls' // ["xls", "csv"]
    // }
    const params = {
      market: 'rakuten',
      cid_path: '',
      shop_keyword_like: '',
      shop_keyword_cut: '',
      item_keyword_like: '',
      item_keyword_cut: '',
      price_start: '',
      price_end: '',
      last_30_sales_start: '',
      last_30_sales_end: '',
      review_num_start: '',
      review_num_end: '',
      tag_keyword_like: '',
      has_inventory: '', // [0,1]
      has_ads: '', // [0,1]
      jan: '',
      sort_type: 'last_30_sales',
      order_type: 'desc', // asc
      // page: 1,
      // page_size: 20,
      dl_type: '' // ["xls", "csv"]
    }
    const search = () => {
      state.injectSearchParams = params
      // console.log(state.injectSearchParams)
      // searchItem(params).then((res) => {
      //   console.log(res.data.data)
      // })

      // route.push(
      //   { name: 'searchItem' },
      //   {},
      //   {
      //     query: {
      //       catalogId: 0,
      //       order: '',
      //       sortby: '',
      //       RSearcherForm_cid_: '',
      //       RSearcherForm_jancode_: '',
      //       RSearcherForm_shop_title_: '',
      //       RSearcherForm_shopcut_: '',
      //       RSearcherForm_title_: '',
      //       RSearcherForm_non_title_: '',
      //       RSearcherForm_min_price_: '',
      //       RSearcherForm_max_price_: '',
      //       RSearcherForm_sold_out_: 0,
      //       RSearcherForm_min_index_: '',
      //       RSearcherForm_max_index_: '',
      //       RSearcherForm_last_30_ads_: 0,
      //       RSearcherForm_min_review_num_: '',
      //       RSearcherForm_max_review_num_: '',
      //       is_csv: 0,
      //       is_xls: 0
      //     }
      //   }
      // )
    }
    return {
      search,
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
