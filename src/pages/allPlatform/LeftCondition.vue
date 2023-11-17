<template>
  <div class="condition">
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
      <div class="b-flex b-space-between">
        <NButton colorType="white" class="btn">ジャンル追加</NButton>
        <NButton colorType="white" class="btn">ジャンル削除</NButton>
      </div>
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
        @blur="clearPrice('price_start')"
      ></el-input>
      <p>〜</p>
      <el-input
        v-model="condition.price_end"
        type="number"
        @change="clearPrice('price_end')"
        @blur="clearPrice('price_end')"
      ></el-input>
      <div class="errorMsg" v-if="!passValidate">{{ $t('$condition34') }}</div>
    </div>

    <!--  算法权限，后端返回 选项值？ -->
    <div class="q-mt-md" v-for="cal in calculationOptions" :key="cal.market">
      <p>
        {{ cal.market.replace(cal.market[0], cal.market[0].toUpperCase())
        }}{{ $t('$condition25') }}
      </p>
      <el-radio-group v-model="condition[cal.market + '_calculation']">
        <el-radio
          :label="item.value"
          v-for="item in cal.list"
          :key="item.value"
        >
          {{ item.label }}
        </el-radio>
      </el-radio-group>
      <p>{{ cal.tooltip }}</p>
    </div>
    {{ condition }}
  </div>
</template>
<script>
import { toRefs, reactive, computed, onMounted } from 'vue'

import { searchMaker } from 'src/api/stat.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { maxNumber } from 'src/util'
import { getMonthsInRange } from 'src/util/date.js'

import DateRange from 'src/components/DateRange'
import NButton from 'src/components/NButton'

export default {
  name: 'LeftCondition',
  components: {
    DateRange,
    NButton
  },

  props: {
    modelValue: {}
  },

  setup(props, { emit }) {
    const state = reactive({
      monthOption: [],
      makerLoading: false,
      makerOptions: [],
      conditionFinish: false,
      calculationOptions: []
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
    function clearOption(target) {
      state[target] = []
    }
    function clearPrice(key) {
      if (condition.value[key].trim() === '') {
        delete condition.value[key]
      } else {
        condition.value[key] = condition.value[key].replace(/^(0+)|[^\d]+/g, '')
      }
    }

    function remoteMaker(value) {
      if (value.length < 2) {
        return
      }

      state.makerLoading = true
      const params = {
        keyword: value.trim(),
        market: 'rakuten'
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

    let calculationMap = null
    function getCalculationMapList() {
      const alist = []
      const aDefault = ''

      const rlist = []
      let rDefault = ''

      if (getAllAuthEnt('RakutenCalculationV2')) {
        rlist.push({ label: $t('$condition32'), value: 'v2' })
        rDefault = 'v2'
      }
      if (getAllAuthEnt('RakutenCalculationV1')) {
        rlist.push({ label: $t('$condition31'), value: 'v1' })
        rDefault = 'v1'
      }
      if (getAllAuthEnt('RakutenCalculationV1Default')) {
        rDefault = 'v1'
      }
      if (getAllAuthEnt('RakutenCalculationV2Default')) {
        rDefault = 'v2'
      }

      const ylist = []
      let yDefault = ''

      if (getAllAuthEnt('YahooCalculationV1')) {
        ylist.push({ label: $t('$condition35'), value: 'v1' })
        yDefault = 'v1'
      }
      if (getAllAuthEnt('YahooCalculationV2')) {
        ylist.push({ label: $t('$condition36'), value: 'v2' })
        yDefault = 'v2'
      }
      if (getAllAuthEnt('YahooCalculationV1Default')) {
        yDefault = 'v1'
      }
      if (getAllAuthEnt('YahooCalculationV2Default')) {
        yDefault = 'v2'
      }

      calculationMap = new Map([
        [
          'rakuten',
          {
            list: rlist,
            tooltip: '',
            default: rDefault,
            market: 'rakuten'
          }
        ],
        [
          'yahoo',
          {
            list: ylist,
            tooltip: '',
            default: yDefault,
            market: 'yahoo'
          }
        ],
        [
          'amazon',
          {
            list: alist,
            tooltip: '',
            default: aDefault,
            market: 'amazon'
          }
        ]
      ])
    }
    getCalculationMapList()

    function initCondition() {
      const marketArr = ['rakuten', 'yahoo', 'amazon']
      marketArr.forEach((market) => {
        if (calculationMap.get(market).default) {
          condition.value[market + '_calculation'] =
            calculationMap.get(market).default
        }
      })
    }

    function filterCalculation() {
      state.calculationOptions = Array.from(calculationMap.values()).filter(
        (item) => item.list.length > 1
      )
    }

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

    function getDateRange() {
      const startDate = '2014-09'
      const endDate = '2023-11'
      state.monthOption = getMonthsInRange(startDate, endDate)
    }
    getDateRange()
    onMounted(async () => {
      initCondition()
      filterCalculation()
    })

    return {
      ...toRefs(state),
      calculationMap,
      condition,

      remoteMaker,

      clearMakerValue,
      clearPrice,

      passValidate,
      clearOption,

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
