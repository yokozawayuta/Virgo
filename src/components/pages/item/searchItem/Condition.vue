<template>
  <ConditionFrame>
    <div>
      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$category') }}
          </span>
        </el-col>
        <el-col :span="11" class="row justify-start">
          <NSelect
            v-model="categoryLv1"
            :dataList="categoryListLv1"
            @change="onChangeLv1Selector"
          ></NSelect>
          <NSelect
            v-if="isShowLv2"
            v-model="categoryLv2"
            :dataList="categoryListLv2"
            @change="onChangeLv2Selector"
          ></NSelect>
          <NSelect
            v-if="isShowLv3"
            v-model="categoryLv3"
            :dataList="categoryListLv3"
            @change="onChangeLv3Selector"
          ></NSelect>
          <NSelect
            v-if="isShowLv4"
            v-model="categoryLv4"
            :dataList="categoryListLv4"
            @change="onChangeLv4Selector"
          ></NSelect>
          <NSelect
            v-if="isShowLv5"
            v-model="categoryLv5"
            :dataList="categoryListLv5"
            @change="onChangeLv5Selector"
          ></NSelect>
        </el-col>
        <el-col :span="4" v-if="hasJANController">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$jancode') }}
          </span>
        </el-col>
        <el-col :span="5" v-if="hasJANController">
          <NInput
            v-model="jancode"
            class="userInput"
            @focus="handleValidate(jancode)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$shopName') }}
          </span>
        </el-col>
        <el-col :span="11">
          <NInput
            v-model="shopName"
            class="userInput"
            @focus="handleValidate(shopName)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
        </el-col>
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$shopNameExcludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NInput
            v-model="shopNameExcludeKeyword"
            class="userInput"
            @focus="handleValidate(shopNameExcludeKeyword)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$itemIncludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="11">
          <NInput
            v-model="itemIncludeKeyword"
            class="userInput"
            @focus="handleValidate(itemIncludeKeyword)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
        </el-col>
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$itemExcludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NInput
            v-model="itemExcludeKeyword"
            class="userInput"
            @focus="handleValidate(itemExcludeKeyword)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$priceRange') }}
          </span>
        </el-col>
        <el-col :span="11" class="row items-center">
          <NInput
            v-model="price1"
            class="userInput"
            @focus="handleValidate(price1)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">〜</span>
          <NInput
            v-model="price2"
            class="userInput"
            @focus="handleValidate(price2)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
        </el-col>
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$tag') }}
            <Tooltip :msg="$t('$itemTooltipRakuten1')" />
          </span>
        </el-col>
        <el-col :span="5">
          <NInput
            v-model="tag"
            class="userInput"
            @focus="handleValidate(tag)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$lastSaleAll30') }}
          </span>
        </el-col>
        <el-col :span="11" class="row items-center">
          <NInput
            v-model="sale1"
            class="userInput"
            @focus="handleValidate(sale1)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">〜</span>
          <NInput
            v-model="sale2"
            class="userInput"
            @focus="handleValidate(sale2)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
        </el-col>
        <el-col :span="4" v-if="statSimpleController">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$inventory') }}
            <Tooltip :msg="$t('$itemTooltipRakuten2')" />
          </span>
        </el-col>
        <el-col :span="5" v-if="statSimpleController">
          <NSelect
            v-model="inventory"
            :dataList="inventoryList"
            class="small"
          ></NSelect>
        </el-col>
      </el-row>
      <el-row :gutter="0" class="q-mb-md items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$reviewNum2') }}
          </span>
        </el-col>
        <el-col :span="11" class="row items-center">
          <NInput
            v-model="review1"
            class="userInput"
            @focus="handleValidate(review1)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">〜</span>
          <NInput
            v-model="review2"
            class="userInput"
            @focus="handleValidate(review2)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
        </el-col>
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$advertise') }}
          </span>
        </el-col>
        <el-col :span="5">
          <div class="small">
            <NSelect v-model="advertise" :dataList="advertiseList"></NSelect>
          </div>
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
            @click.stop="search"
          >
            <q-icon name="fas fa-search" class="q-mr-xs"></q-icon>
            {{ $t('$searchItem') }}
          </NButton>
        </el-col>
        <el-col :span="11"></el-col>
      </el-row>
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
import { ElMessage } from 'element-plus'

import { getChildrenList } from 'src/api/genre.js'
import store from 'src/store/index.js'

import { ConditionFrame, NButton, NInput, Tooltip } from 'src/components/'
import { NSelect } from 'src/components/form/'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NButton,
    NInput,
    NSelect,
    Tooltip
  },
  emits: ['search'],
  injects: ['showDialog', 'checkedName', 'formSize'],
  setup(_, { emit }) {
    const route = useRoute()
    const state = reactive({
      categoryLv1: '',
      categoryListLv1: [{ label: 'ALL', value: '' }],
      categoryLv2: '',
      categoryListLv2: [{ label: 'ALL', value: '' }],
      categoryLv3: '',
      categoryListLv3: [{ label: 'ALL', value: '' }],
      categoryLv4: '',
      categoryListLv4: [{ label: 'ALL', value: '' }],
      categoryLv5: '',
      categoryListLv5: [{ label: 'ALL', value: '' }],
      selectedCategory: '',
      jancode: '',
      shopName: '',
      shopNameExcludeKeyword: '',
      itemIncludeKeyword: '',
      itemExcludeKeyword: '',
      price1: null,
      price2: null,
      tag: '',
      sale1: null,
      sale2: null,
      inventory: '',
      inventoryList: [
        { label: '指定なし', value: '' },
        { label: '有り', value: 1 },
        { label: '無し', value: 0 }
      ],
      review1: null,
      review2: null,
      advertise: '',
      advertiseList: [
        { label: '指定なし', value: '' },
        { label: '有り', value: 1 },
        { label: '無し', value: 0 }
      ],
      //
      market: route.query?.Cpage || 'rakuten',
      injectSearchParams: inject('searchParams'),
      isShowLv2: false,
      isShowLv3: false,
      isShowLv4: false,
      isShowLv5: false,
      defaultSelectorValue: { label: 'ALL', value: '' },
      formSize: inject('formSize')
    })

    const params = computed(() => {
      return {
        market: state.market,
        cid_path: state.selectedCategory,
        shop_keyword_like: state.shopName,
        shop_keyword_cut: state.shopNameExcludeKeyword,
        item_keyword_like: state.itemIncludeKeyword,
        item_keyword_cut: state.itemExcludeKeyword,
        price_start: minNumber(state.price1),
        price_end: maxNumber(state.price2),
        last_30_sales_start: minNumberThousand(state.sale1),
        last_30_sales_end: maxNumberThousand(state.sale2),
        review_num_start: minNumber(state.review1),
        review_num_end: maxNumber(state.review2),
        tag_keyword_like: state.tag,
        has_inventory: state.inventory !== '' ? Number(state.inventory) : null, // [0,1] or null
        has_ads: state.advertise !== '' ? Number(state.advertise) : null, // [0,1] or null
        jan: state.jancode,
        sort_type: 'last_30_sales',
        order_type: 'desc', // asc
        dl_type: '' // ["xls", "csv"]
      }
    })

    const search = () => {
      state.injectSearchParams = params.value
      emit('search')
    }

    const minNumberThousand = (val) => {
      if (val === null) {
        return null
      } else if (val !== '') {
        return Number(val * 1000)
      } else {
        return Number(0)
      }
    }

    const maxNumberThousand = (val) => {
      if (val === null) {
        return null
      } else if (val !== '') {
        return Number(val * 1000)
      } else {
        return Number(999999999)
      }
    }

    const minNumber = (val) => {
      if (val === null) {
        return null
      } else if (val !== '') {
        return Number(val)
      } else {
        return Number(0)
      }
    }

    const maxNumber = (val) => {
      if (val === null) {
        return null
      } else if (val !== '') {
        return Number(val)
      } else {
        return Number(999999999)
      }
    }

    const handleValidate = ($event) => {
      //
    }

    const getGenre = (market, cid, level) => {
      const genreParams = {
        market: state.market,
        product_type: 'all',
        cid_path: ''
      }
      genreParams.market = market
      genreParams.cid_path = cid
      getChildrenList(genreParams)
        .then((res) => {
          const children = res.data.data.children
          const selectorArray = [{ label: 'ALL', value: '' }]
          Object.keys(children).forEach((key) => {
            if (children[key]?.status?.type === 0) {
              selectorArray.push({
                label: children[key].title,
                value: children[key].cid_path
              })
            }
          })
          if (level === 'lv1') {
            state.categoryListLv1 = selectorArray
          } else if (level === 'lv2') {
            state.categoryListLv2 = selectorArray
          } else if (level === 'lv3') {
            state.categoryListLv3 = selectorArray
          } else if (level === 'lv4') {
            state.categoryListLv4 = selectorArray
          } else {
            state.categoryListLv5 = selectorArray
          }
        })
        .catch((res) => {
          errorHandler(res)
        })
    }
    const errorHandler = (res) => {
      if (!res) {
        ElMessage.error($t('$catchError'))
      }
    }
    // init
    getGenre(state.market, '', 'lv1')

    const onChangeLv1Selector = () => {
      if (state.categoryLv1 === '') {
        state.isShowLv2 = false
      } else {
        state.isShowLv2 = true
        getGenre(state.market, state.categoryLv1, 'lv2')
      }
      state.isShowLv3 = false
      state.isShowLv4 = false
      state.isShowLv5 = false
      state.categoryLv2 = state.defaultSelectorValue
      state.categoryLv3 = state.defaultSelectorValue
      state.categoryLv4 = state.defaultSelectorValue
      state.categoryLv5 = state.defaultSelectorValue
      state.selectedCategory = state.categoryLv1
    }
    const onChangeLv2Selector = () => {
      if (state.categoryLv2 === '') {
        state.isShowLv3 = false
        state.selectedCategory = state.categoryLv1
      } else {
        state.isShowLv3 = true
        getGenre(state.market, state.categoryLv2, 'lv3')
        state.selectedCategory = state.categoryLv2
      }
      state.isShowLv4 = false
      state.isShowLv5 = false
      state.categoryLv3 = state.defaultSelectorValue
      state.categoryLv4 = state.defaultSelectorValue
      state.categoryLv5 = state.defaultSelectorValue
    }
    const onChangeLv3Selector = () => {
      if (state.categoryLv3 === '') {
        state.isShowLv4 = false
        state.selectedCategory = state.categoryLv2
      } else {
        state.isShowLv4 = true
        getGenre(state.market, state.categoryLv3, 'lv4')
        state.selectedCategory = state.categoryLv3
      }
      state.isShowLv5 = false
      state.categoryLv4 = state.defaultSelectorValue
      state.categoryLv5 = state.defaultSelectorValue
    }
    const onChangeLv4Selector = () => {
      if (state.categoryLv4 === '') {
        state.isShowLv5 = false
        state.selectedCategory = state.categoryLv3
      } else {
        state.isShowLv5 = true
        getGenre(state.market, state.categoryLv4, 'lv5')
        state.selectedCategory = state.categoryLv4
      }
      state.categoryLv5 = state.defaultSelectorValue
    }
    const onChangeLv5Selector = () => {
      if (state.categoryLv5 === '') {
        state.selectedCategory = state.categoryLv4
      } else {
        state.selectedCategory = state.categoryLv5
      }
    }

    const cidPath = route?.query?.cid_path
    if (cidPath) {
      const pathCount = (cidPath.match(/@/g) || []).length
      if (pathCount === 6) {
        state.isShowLv2 = true
        state.isShowLv3 = true
        state.isShowLv4 = true
        state.isShowLv5 = true
        const split = cidPath.split('@')
        state.categoryLv1 = `${split[0]}@${split[1]}@`
        onChangeLv1Selector()
        state.categoryLv2 = `${split[0]}@${split[1]}@${split[2]}@`
        onChangeLv2Selector()
        state.categoryLv3 = `${split[0]}@${split[1]}@${split[2]}@${split[3]}@`
        onChangeLv3Selector()
        state.categoryLv4 = `${split[0]}@${split[1]}@${split[2]}@${split[3]}@${split[4]}@`
        onChangeLv4Selector()
        state.categoryLv5 = cidPath
        onChangeLv5Selector()
      } else if (pathCount === 5) {
        state.isShowLv2 = true
        state.isShowLv3 = true
        state.isShowLv4 = true
        const split = cidPath.split('@')
        state.categoryLv1 = `${split[0]}@${split[1]}@`
        onChangeLv1Selector()
        state.categoryLv2 = `${split[0]}@${split[1]}@${split[2]}@`
        onChangeLv2Selector()
        state.categoryLv3 = `${split[0]}@${split[1]}@${split[2]}@${split[3]}@`
        onChangeLv3Selector()
        state.categoryLv4 = `${split[0]}@${split[1]}@${split[2]}@${split[3]}@${split[4]}@`
        onChangeLv4Selector()
      } else if (pathCount === 4) {
        state.isShowLv2 = true
        state.isShowLv3 = true
        const split = cidPath.split('@')
        state.categoryLv1 = `${split[0]}@${split[1]}@`
        onChangeLv1Selector()
        state.categoryLv2 = `${split[0]}@${split[1]}@${split[2]}@`
        onChangeLv2Selector()
        state.categoryLv3 = `${split[0]}@${split[1]}@${split[2]}@${split[3]}@`
        onChangeLv3Selector()
      } else if (pathCount === 3) {
        state.isShowLv2 = true
        const split = cidPath.split('@')
        state.categoryLv1 = `${split[0]}@${split[1]}@`
        onChangeLv1Selector()
        state.categoryLv2 = `${split[0]}@${split[1]}@${split[2]}@`
        onChangeLv2Selector()
      } else if (pathCount === 2) {
        const split = cidPath.split('@')
        state.categoryLv1 = `${split[0]}@${split[1]}@`
        onChangeLv1Selector()
      }
    }

    const shopTitle = route?.query?.shop_title
    if (shopTitle) {
      state.shopName = shopTitle
    }

    if (route.query?.item_keyword_like) {
      state.itemIncludeKeyword = decodeURIComponent(
        route.query.item_keyword_like
      )
    }

    // stat(Old) or statSimple(New)
    const statSimpleController = computed(() =>
      store.getters['example/getAllAuthPro']('StatSimpleController')
    )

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
      if (route?.query?.shop_title || route?.query?.item_keyword_like) {
        search()
      }
    })

    return {
      search,
      onChangeLv1Selector,
      onChangeLv2Selector,
      onChangeLv3Selector,
      onChangeLv4Selector,
      onChangeLv5Selector,
      handleValidate,
      hasJANController,
      statSimpleController,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
:deep(.el-select .el-input) {
  width: auto;
}

:deep(.el-input) {
  width: 180px;
}

.small {
  width: 100px;
}
</style>
