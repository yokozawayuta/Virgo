<template>
  <div class="condition">
    <div>
      <p>
        <q-icon name="fas fa-th"></q-icon>
        {{ $t('$condition4') }}
        <q-space />
      </p>
    </div>
    <div class="q-mt-md">
      <p>
        <q-icon name="fas fa-calendar-alt"></q-icon>
        {{ $t('$condition9') }}
      </p>
      <DateRange
        :vertical="true"
        v-model:startMonth="condition.date_start"
        v-model:endMonth="condition.date_end"
        :monthArr="monthOption"
      />
    </div>
    <div class="q-mt-md">
      <p>
        <q-icon name="fas fa-calendar-alt"></q-icon>
        {{ $t('比較期間選択') }}
      </p>
      <DateRange
        :vertical="true"
        v-model:startMonth="condition.compare_date_start"
        v-model:endMonth="condition.compare_date_end"
        :monthArr="monthOption"
      />
    </div>
    <div class="q-mt-md">
      <p>
        <q-icon name="fas fa-th"></q-icon>
        {{ $t('$condition4') }}
      </p>
    </div>
    <div class="q-mt-md">
      <p>{{ $t('$condition10') }}</p>
      <div class="b-flex b-align-center">
        <el-select
          v-model="condition.maker_title"
          filterable
          remote
          :remote-method="remoteMaker"
          :loading="makerLoading"
          clearable
          @clear="clearMakerValue"
          placeholder=" "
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
            <div class="loader-inline" style="width: 15px; height: 15px"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="q-mt-md">
      <p>{{ $t('$condition12') }}</p>
      <el-input
        v-model="condition.price_start"
        type="number"
        @change="clearPrice('price_start')"
      ></el-input>
      <p>〜</p>
      <el-input
        v-model="condition.price_end"
        type="number"
        @change="clearPrice('price_end')"
      ></el-input>
      <div class="errorMsg" v-if="!passValidate">{{ $t('$condition34') }}</div>
    </div>

    <div class="q-mt-md">
      <p>{{ $t('Rakuten推測アルゴリズム') }}</p>
      <el-radio-group v-model="condition.rakuten_calculation">
        <el-radio label="V1">β版</el-radio>
        <el-radio label="V2">正式版</el-radio>
      </el-radio-group>
    </div>
    <div class="q-mt-md">
      <p>{{ $t('Yahoo推測アルゴリズム') }}</p>
      <el-radio-group v-model="condition.yahoo_calculation">
        <el-radio label="V1">旧</el-radio>
        <el-radio label="V2">ver4.0</el-radio>
      </el-radio-group>
    </div>
  </div>
</template>
<script>
import { toRefs, reactive, computed, onMounted } from 'vue'

import { searchMaker } from 'src/api/stat.js'
import store from 'src/store/index.js'
import { maxNumber } from 'src/util'

import DateRange from 'src/components/DateRange'

export default {
  name: 'LeftCondition',
  components: {
    DateRange
  },

  props: {
    modelValue: {}
  },

  emits: ['search', 'addTagBreadcrumb', 'changeBreadcrumb'],
  setup(props, { emit }) {
    const state = reactive({
      monthOption: [],
      makerLoading: false,
      makerOptions: [],
      conditionFinish: false
    })
    const condition = computed({
      get: () => props.modelValue,
      set: (newVal) => {
        emit('update:modelValue', newVal)
      }
    })

    function clearMakerValue() {
      delete condition.value.maker_title
    }

    function clearPrice(key) {
      if (condition.value[key].trim() === '') {
        condition.value[key] = ''
      } else {
        condition.value[key] = condition.value[key].replace(/^(0+)|[^\d]+/g, '')
      }
    }

    function remoteMaker(value) {
      if (value.length < 2) {
        return
      }
      condition.value.maker_title = value
      state.makerLoading = true
      const params = {
        keyword: value.trim(),
        market: props.market === 'amazon' ? 'amazontree' : props.market
      }
      state.makerOptions = []
      searchMaker(params)
        .then((res) => {
          if (res.data.code === 20000) {
            const list = res.data.data.list
            list.forEach((item) => {
              state.makerOptions.push({
                label: item,
                value: item,
                inner: setHightLight(item, value.trim())
              })
            })
          }
        })
        .finally(() => {
          state.makerLoading = false
        })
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
        // 为了不影响原始name，我们这里给item重新设置一个parseName，模板中显示的是parseName
        return label.replace(reg, replaceString)
      } else {
        return label
      }
    }
    function getAllAuthEnt(auth) {
      return store.getters['example/getAllAuthEnt'](auth)
    }

    onMounted(async () => {})
    const passValidate = computed(() => {
      if (
        (![undefined, ''].includes(condition.value.price_start) &&
          !(condition.value.price_start + '').match(/^(-)?\d+(\.\d+)?$/g)) ||
        !maxNumber([condition.value.price_start])
      ) {
        return false
      }
      if (
        (![undefined, ''].includes(condition.value.price_end) &&
          !(condition.value.price_end + '').match(/^(-)?\d+(\.\d+)?$/g)) ||
        !maxNumber([condition.value.price_end])
      ) {
        return false
      }

      if (
        ![undefined, ''].includes(condition.value.price_start) &&
        ![undefined, ''].includes(condition.value.price_end)
      ) {
        if (condition.value.price_start * 1 > condition.value.price_end * 1) {
          return false
        } else {
          return true
        }
      } else {
        return true
      }
    })

    return {
      ...toRefs(state),

      condition,

      remoteMaker,

      clearMakerValue,
      clearPrice,

      passValidate,

      getAllAuthEnt
    }
  }
}
</script>
<style lang="scss" scoped>
.condition {
  background: white;
  border: 0 solid transparent;
  border-radius: 4px;
  box-shadow: 0 4px 8px rgb(0 0 0 / 20%);
  box-shadow: 0 4px 8px rgb(0 0 0 / 20%);
  margin-bottom: 20px;
  padding: 15px;
  width: 100%;

  div p {
    align-items: center;
    display: flex;
  }

  p {
    color: #333;
    font-size: 14px;
    font-weight: bold;
    margin-bottom: 0;
  }

  :deep(.el-select) {
    width: 100%;
  }

  :deep(.el-input__wrapper) {
    border-radius: 4px;
  }
}

.errorMsg {
  text-align: center;
}
</style>
