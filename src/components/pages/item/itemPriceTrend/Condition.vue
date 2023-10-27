<template>
  <ConditionFrame>
    <div v-loading2="isLoadingAsinContent">
      <el-row>
        <el-col :span="8" style="margin-top: 10px">
          <el-form label-position="left">
            <el-form-item :label="$t('$logDate')">
              <NDatePicker
                v-model="condition.startDate"
                @change="updateStartDate"
              ></NDatePicker>
              &nbsp;~&nbsp;
              <NDatePicker
                v-model="condition.endDate"
                @change="updateEndDate"
              ></NDatePicker>
              <div class="errorMsg errorMsg1 q-ml-md" v-if="!passValidate">
                {{ $t('$errorMsg') }}
              </div>
            </el-form-item>
            <el-form-item :label="$t('$shop_detail_34')">
              <el-radio-group v-model="condition.reportType">
                <el-radio :label="1">{{ $t('$shop_detail_35') }}</el-radio>
                <el-radio :label="2">{{ $t('$shop_detail_36') }}</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-row class="btn-wrapper">
              <NButton
                type="default"
                class="q-mt-xs"
                colorType="blue"
                @click="getResult"
              >
                {{ $t('$search') }}
              </NButton>
              <NButton
                type="default"
                class="q-mt-xs"
                colorType="blue"
                @click="down"
              >
                {{ '1233213' }}
              </NButton>
            </el-row>
          </el-form>
        </el-col>
        <el-col :span="8" v-if="isAll">
          <el-row>
            <el-col :span="24">
              <div class="title">
                <span>{{ $t('$asinList') }}:</span>
              </div>

              <div class="asin-list">
                <a
                  class="asin-link"
                  :href="list.item_url"
                  target="_blank"
                  v-bind:key="list.asin"
                  v-for="list in listOfAsin.slice(0, 20)"
                >
                  {{ list.asin }}
                </a>
              </div>

              <div v-if="listOfAsin.length > 20">
                <el-button
                  class="open-more-dialog"
                  text
                  @click="showMoreAsinDialog"
                >
                  MORE
                </el-button>
              </div>
            </el-col>
          </el-row>
        </el-col>
        <el-col :span="8" v-else>
          <el-row style="display: flex; flex-flow: row wrap">
            <el-col style="margin-top: 10px">
              <p>
                {{ $t('$itemName') }}:
                <a
                  class="shop-hover-underline"
                  :href="condition.itemInfo.itemUrl"
                  target="_blank"
                  style="color: #409eff"
                >
                  {{ condition.itemInfo.itemTitle }}
                </a>
              </p>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="16" align="top">
              <p>{{ $t('$asin') }}: {{ condition.itemInfo.asin }}</p>
              <p>{{ $t('$trend_index9') }}: {{ condition.itemInfo.price }}</p>
              <p>{{ $t('$updateTime') }}: {{ condition.itemInfo.updatedAt }}</p>
              <p>{{ $t('$reviewNum2') }}: {{ condition.itemInfo.reviewNum }}</p>
              <p>
                {{ $t('$evaluation') }}: {{ condition.itemInfo.reviewRate }}
              </p>
            </el-col>
            <el-col :span="8">
              <el-image
                class="item-image"
                :src="condition.itemInfo.itemImage"
                :lazy="true"
              />
            </el-col>
          </el-row>
        </el-col>
        <el-col :span="8">
          <Top10PieChart :asinList="top10Asin" />
        </el-col>
      </el-row>

      <el-dialog-v2
        v-model="dialogMoreAsinVisible"
        :close-on-click-modal="false"
        modal-class="nint-dialog"
      >
        <template #header>
          {{ $t('$asinList') }}
        </template>
        <div class="asin-more-dialog-body">
          <a
            :href="list.item_url"
            target="_blank"
            v-bind:key="list.asin"
            v-for="list in listOfAsin.slice(20)"
          >
            {{ list.asin }}
          </a>
        </div>
      </el-dialog-v2>
    </div>
  </ConditionFrame>
</template>

<script>
import { defineComponent, reactive, ref, nextTick, toRefs } from 'vue'

import { downloadExcel1 } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton.vue'
import NDatePicker from 'src/components/form/NDatePicker.vue'
import Top10PieChart from 'src/components/pages/item/itemPriceTrend/Top10PieChart.vue'
export default defineComponent({
  components: {
    ConditionFrame,
    NButton,
    NDatePicker,
    Top10PieChart
  },
  emits: ['get-result'],
  props: {
    isAll: {
      type: Boolean,
      default: false
    },
    top10Asin: { require: true },
    listOfAsin: { require: true },
    conditionState: { require: true },
    isLoadingAsinContent: {
      type: Boolean,
      require: true
    }
  },
  setup(props, { emit }) {
    const dialogMoreAsinVisible = ref(false)
    const condition = reactive(props.conditionState)
    const updateStartDate = (date) => {
      condition.startDate = date
      validate()
    }
    const updateEndDate = (date) => {
      condition.endDate = date
      validate()
    }

    const getResult = () => {
      if (!state.passValidate) {
        return
      }
      emit('get-result')
    }

    const showMoreAsinDialog = () => {
      dialogMoreAsinVisible.value = true
    }

    const state = reactive({
      passValidate: true
    })
    const validate = () => {
      nextTick(() => {
        state.passValidate = true
        if (condition.startDate && condition.endDate) {
          const date1 = new Date(condition.startDate)
          const date2 = new Date(condition.endDate)
          if (Date.parse(date1) > Date.parse(date2)) {
            state.passValidate = false
          }
        }
      })
    }
    function down() {
      downloadExcel1()
    }
    return {
      validate,
      condition,
      dialogMoreAsinVisible,
      getResult,
      showMoreAsinDialog,
      updateEndDate,
      updateStartDate,
      down,
      ...toRefs(state)
    }
  }
})
</script>

<style scoped lang="scss">
.asin-more-dialog-body {
  display: grid;
  gap: 5px;
  grid-template-columns: repeat(4, 1fr);

  a:hover {
    text-decoration: underline;
  }
}

.title {
  margin-top: 10px;
}

.asin-link {
  &:hover {
    text-decoration: underline;
  }
}

.asin-list {
  display: grid;
  gap: 2px 10px;
  grid-template-columns: repeat(3, 1fr);
  margin-bottom: 5px;
}
.open-more-dialog {
  color: #337ab7;
  height: auto !important;
  padding: 0 !important;
  text-decoration: none;
}

.errorMsg {
  color: red;
}

.errorMsg1 {
  height: 44px;
  line-height: 22px;
}

:deep(.el-form-item) {
  margin-bottom: 0;
}

:deep(.el-form-item__label) {
  color: black;
  font-weight: bold;
  height: 44px;
  line-height: 44px;
}
p {
  margin-bottom: 5px;
}
</style>
