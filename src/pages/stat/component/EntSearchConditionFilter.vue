<template>
  <Toggle fullWidth="true">
    <template #title>
      {{ $t('$filter') }}
    </template>
    <template #content>
      <div class="grid-container-2column">
        <div>
          <div v-if="authVisibleMap.get('maker').value">
            <div class="grid-item-flex b-align-center standard-margin-bottom">
              <label for="maker">{{ $t('$condition10') }}</label>
              <el-select
                v-model="maker_title"
                @change="updateMakerValue"
                filterable
                remote
                :remote-method="remoteMaker"
                :loading="makerLoading"
                clearable
                @clear="clearMakerValue"
                :placeholder="$t('$enterManufacturerName')"
                @visible-change="clearOption('makerOptions')"
              >
                <el-option
                  v-for="item in makerOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                  <div v-html="item.inner"></div>
                </el-option>
              </el-select>
              <div v-if="makerLoading" class="b-flex b-align-center">
                <div class="loaderWrapper-inline">
                  <div
                    class="loader-inline"
                    style="height: 15px; width: 15px"
                  ></div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="authVisibleMap.get('brand').value" class="brand-container">
            <div class="grid-item-flex b-align-center standard-margin-bottom">
              <label for="brand">{{ $t('$condition39') }}</label>
              <el-select
                v-model="brand_title"
                @change="updateBrandValue"
                filterable
                remote
                :remote-method="remoteBrand"
                :loading="brandLoading"
                clearable
                @clear="clearBrandValue"
                :placeholder="$t('$enterBrandName')"
                @visible-change="clearOption('brandOptions')"
              >
                <el-option
                  v-for="item in brandOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                  <div v-html="item.inner"></div>
                </el-option>
              </el-select>
              <div v-if="brandLoading" class="b-flex b-align-center">
                <div class="loaderWrapper-inline">
                  <div
                    class="loader-inline"
                    style="height: 15px; width: 15px"
                  ></div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="authVisibleMap.get('shop').value">
            <div class="grid-item-flex b-align-center">
              <label for="shop">{{ $t('$condition11') }}</label>
              <el-select
                v-model="shop_title"
                @change="updateShopValue"
                filterable
                remote
                :remote-method="remoteShop"
                :loading="shopLoading"
                clearable
                @clear="clearShopValue"
                :placeholder="$t('$enterShopName')"
                @visible-change="clearOption('shopOptions')"
              >
                <el-option
                  v-for="item in shopOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                  <div v-html="item.inner"></div>
                </el-option>
              </el-select>

              <div v-if="shopLoading" class="b-flex b-align-center">
                <div class="loaderWrapper-inline">
                  <div
                    class="loader-inline"
                    style="height: 15px; width: 15px"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="authVisibleMap.get('price').value">
          <div class="grid-item-flex b-align-center standard-margin-bottom">
            <label for="price_start">{{ $t('$minPrice_filter') }}</label>
            <el-input
              v-model="price_start"
              type="number"
              @change="updatePrice('price_start')"
              placeholder="0"
            ></el-input>
          </div>
          <div class="grid-item-flex b-align-center standard-margin-bottom">
            <label for="price_end">{{ $t('$maxPrice_filter') }}</label>
            <el-input
              v-model="price_end"
              type="number"
              @change="updatePrice('price_end')"
              :disabled="priceMaxDisabled"
              placeholder="200000"
            ></el-input>
          </div>
          <div class="price-error" v-if="!priceValidate">
            {{ $t('$condition34') }}
          </div>

          <div
            v-if="authVisibleMap.get('gender').value"
            class="grid-item-flex b-align-center"
          >
            <label for="gender">{{ $t('$genderCategory') }}</label>
            <el-select v-model="gender" @change="onChangeFilterState">
              <el-option
                v-for="option in genderOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </div>
        </div>
      </div>
    </template>
  </Toggle>
</template>

<script>
import { reactive, toRefs, computed, watch, onMounted } from 'vue'

import { searchMaker, searchShop, searchBrand } from '@/api/stat.js'
import { $t } from '@/boot/i18n'
import Toggle from '@/components/Toggle.vue'
import store from '@/store/index.js'
import { maxNumber } from '@/util'
export default {
  name: 'EntSearchConditionFilter',
  components: {
    Toggle
  },

  props: {
    condition: {
      type: Object,
      default: () => ({})
    },
    authVisibleMap: {
      type: Object,
      default: () => ({})
    },
    market: {
      type: String,
      default: 'rakuten'
    },
    entConditionPanelPriceEnd: {
      type: Number,
      default: null
    },
    priceMaxDisabled: {
      type: Boolean,
      default: false
    }
  },
  emit: ['onChangeFilterState'],
  setup(props, { emit }) {
    const state = reactive({
      maker_title: props.condition.maker_title,
      maker_id: props.condition.maker_id,
      shop_title: props.condition.shop_title,
      unique_shop_code: props.condition.unique_shop_code,
      brand_title: props.condition.brand_title,
      brand_id: props.condition.brand_id,
      // price_start と price_end を正しく初期化
      // price_start が 0 の場合は 0 を保持し、undefined/null の場合のみ空文字を使用
      price_start: props.condition.price_start !== undefined && props.condition.price_start !== null
        ? props.condition.price_start
        : '',
      price_end: props.condition.price_end !== undefined && props.condition.price_end !== null
        ? props.condition.price_end
        : (props.entConditionPanelPriceEnd || ''),
      gender: props.condition.gender,
      makerLoading: false,
      shopLoading: false,
      brandLoading: false,
      makerOptions: [],
      shopOptions: [],
      brandOptions: [],

      market: props.market,
      authVisibleMap: props.authVisibleMap
    })

    const getAllAuth = (auth) => {
      return store.getters['example/getAllAuth'](auth)
    }

    const genderOptions = computed(() => {
      return [
        { label: $t('$condition22'), value: '0' },
        { label: $t('$condition24'), value: '2' },
        { label: $t('$condition23'), value: '1' }
      ]
    })

    // maker search
    function remoteMaker(value) {
      if (value.length < 2) {
        return
      }
      state.makerLoading = true
      const params = {
        keyword: value.trim(),
        market: props.market === 'amazon' ? 'amazontree' : props.market,
        need_id: 1
      }
      state.makerOptions = []
      searchMaker(params)
        .then((res) => {
          if (res.data.code === 20000) {
            const list = res.data.data.list
            list.forEach((item) => {
              state.makerOptions.push({
                label: item.maker_title,
                value: item.maker_title,
                id: item.maker_id,
                inner: setHightLight(item.maker_title, value.trim())
              })
            })
          }
        })
        .finally(() => {
          state.makerLoading = false
        })
    }

    function clearMakerValue() {
      state.maker_title = ''
      state.maker_id = ''
    }

    // shop search
    function remoteShop(value) {
      delete state.unique_shop_code
      if (value.length < 2) {
        return
      }
      state.shopLoading = true
      const params = {
        keyword: value.trim(),
        market: props.market === 'amazon' ? 'amazontree' : props.market
      }
      state.shopOptions = []
      searchShop(params)
        .then((res) => {
          if (res.data.code === 20000) {
            const list = res.data.data.list
            list.forEach((item) => {
              state.shopOptions.push({
                label: item.shop_title,
                value: item.unique_shop_code,
                inner: setHightLight(item.shop_title, value.trim())
              })
            })
          }
        })
        .finally(() => {
          state.shopLoading = false
        })
    }

    function clearShopValue() {
      delete state.shop_title
      delete state.unique_shop_code
    }

    function updateShopValue(val) {
      state.shopOptions.forEach((item) => {
        if (item.value === val) {
          state.shop_title = item.label
        }
      })
      state.unique_shop_code = val
      onChangeFilterState()
    }

    function onChangeFilterState() {
      emit('onChangeFilterState', state)
    }

    function updateMakerValue(val) {
      const target = state.makerOptions.find((item) => item.value === val)
      state.maker_id = target ? target.id : ''
      onChangeFilterState()
    }

    // brand search
    function updateBrandValue(val) {
      state.brandOptions.forEach((item) => {
        if (item.value === val) {
          state.brand_title = item.label
        }
      })
      state.brand_id = val
      onChangeFilterState()
    }
    async function remoteBrand(value) {
      if (value.length < 2) {
        return
      }

      state.brandLoading = true

      const params = {
        keyword: value.trim(),
        market: props.market === 'amazon' ? 'amazontree' : props.market
      }

      state.brandOptions = []

      try {
        const res = await searchBrand(params)
        if (res.data.code === 20000) {
          const list = res.data.data.list
          state.brandOptions = list.map((item) => {
            return {
              label: item.name,
              value: item.id,
              inner: setHightLight(item.name, value.trim())
            }
          })
        }
      } finally {
        state.brandLoading = false
      }
    }

    function clearBrandValue() {
      delete state.brand_title
      delete state.brand_id
    }

    // price

    const priceValidate = computed(() => {
      const priceEnd = state.price_end ?? ''

      if (
        (![undefined, ''].includes(state.price_start) &&
          !(state.price_start + '').match(/^(-)?\d+(\.\d+)?$/g)) ||
        !maxNumber([state.price_start])
      ) {
        return false
      }
      if (
        (![undefined, ''].includes(priceEnd) &&
          !(priceEnd + '').match(/^(-)?\d+(\.\d+)?$/g)) ||
        !maxNumber([priceEnd])
      ) {
        return false
      }

      if (
        ![undefined, ''].includes(state.price_start) &&
        ![undefined, ''].includes(priceEnd)
      ) {
        if (state.price_start * 1 > priceEnd * 1) {
          return false
        } else {
          return true
        }
      } else {
        return true
      }
    })

    function updatePrice(key) {
      const value = state[key]
      if (value === '0') {
        state[key] = '0'
      } else if (value.trim() === '') {
        state[key] = ''
      } else {
        state[key] = value.replace(/^(0+)|[^\d]+/g, '')
      }
      onChangeFilterState()
    }

    function setHightLight(label, keyword) {
      // 空返回原数组
      if (!keyword) {
        return label
      }
      const reg = new RegExp(keyword, 'gi')
      function replaceString(item) {
        return `<span style="font-weight: 700; color: #454545">${item}</span>`
      }
      if (label.match(reg)) {
        return label.replace(reg, replaceString)
      } else {
        return label
      }
    }

    function clearOption(target) {
      state[target] = []
    }

    function initEntPanelCondition() {
      emit('onChangeFilterState', state)
    }

    onMounted(() => {
      initEntPanelCondition()
    })

    // タブ切り替え後、検索が走る前に、親側のstateを更新する
    watch(
      () => props.tab,
      () => {
        emit('onChangeFilterState', state)
      }
    )

    watch(
      () => props.priceMaxDisabled,
      (newVal) => {
        state.priceMaxDisabled = newVal
      }
    )

    watch(
      () => props.entConditionPanelPriceEnd,
      (newVal) => {
        state.price_end = newVal
      }
    )

    // 保存条件が適応された際に、stateを更新する
    watch(
      () => props.condition,
      () => {
        state.maker_title = props.condition.maker_title
        state.maker_id = props.condition.maker_id
        state.shop_title = props.condition.shop_title
        state.brand_title = props.condition.brand_title
        // price_start と price_end を正しく更新
        if (props.condition.price_start !== undefined) {
          state.price_start = props.condition.price_start
        }
        if (props.condition.price_end !== undefined) {
          state.price_end = props.condition.price_end
        }
        state.gender = props.condition.gender
      }
      // { deep: true }  // 深度监听を有効化
    )
    
    // 特定属性の変化を監視し、深層属性の更新を確実に検出する
    watch(
      () => props.condition.maker_title,
      (newVal) => {
        if (newVal !== undefined) {
          state.maker_title = newVal
        }
      }
    )

    watch(
      () => props.condition.maker_id,
      (newVal) => {
        if (newVal !== undefined) {
          state.maker_id = newVal
        }
      }
    )
    
    watch(
      () => props.condition.brand_title,
      (newVal) => {
        if (newVal !== undefined) {
          state.brand_title = newVal
        }
      }
    )
    
    watch(
      () => props.condition.brand_id,
      (newVal) => {
        if (newVal !== undefined) {
          state.brand_id = newVal
        }
      }
    )

    return {
      ...toRefs(state),
      remoteMaker,
      clearMakerValue,
      remoteShop,
      clearShopValue,
      updateShopValue,
      clearOption,
      updateBrandValue,
      remoteBrand,
      clearBrandValue,
      genderOptions,
      priceValidate,
      updatePrice,
      getAllAuth,
      updateMakerValue,
      onChangeFilterState
    }
  }
}
</script>

<style scoped>
.grid-container-2column {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.grid-item {
  text-align: center;
}

.grid-item-flex {
  align-items: center;
  display: flex;
  gap: 10px;
}

.grid-item-flex label {
  font-size: 12px;
  font-weight: bold;
  white-space: nowrap; /* テキストの折り返しを防止 */
}

.price-error {
  color: red;
  font-size: 14px;
}

.standard-margin-bottom {
  margin-bottom: 10px;
}
</style>
