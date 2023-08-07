<template>
  <ConditionFrame>
    <el-row v-loading="isLoadingAsinContent">
      <el-col :span="10">
        <el-form label-position="left">
          <el-form-item :label="$t('$logDate')">
            <NDatePicker
              v-model="condition.startDate"
              @change="updateStartDate"
            ></NDatePicker>
            &nbsp;〜&nbsp;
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
          <el-row :gutter="10" class="btn-wrapper">
            <el-col :span="24">
              <NButton
                id=""
                type="default"
                class=""
                colorType="blue"
                @click="getResult"
              >
                {{ $t('$search') }}
              </NButton>
            </el-col>
          </el-row>
        </el-form>
      </el-col>
      <el-col :span="14">
        <el-row align="middle">
          <el-col :span="18">
            <el-row>
              <el-col>
                <p>
                  {{ $t('$itemName') }}:
                  <el-link :href="itemState.itemUrl" target="_blank">
                    {{ itemState.itemTitle }}
                  </el-link>
                </p>
              </el-col>
            </el-row>
            <el-row>
              <el-col>
                <p>{{ $t('$asin') }}: {{ itemState.asin }}</p>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="12">
                <p>{{ $t('$trend_index9') }}: {{ itemState.price }}</p>
              </el-col>
              <el-col :span="12">
                <p>{{ $t('$updateTime') }}: {{ itemState.updatedAt }}</p>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="12">
                <p>{{ $t('$reviewNum2') }}: {{ itemState.reviewNum }}</p>
              </el-col>
              <el-col :span="12">
                <p>{{ $t('$evaluation') }}: {{ itemState.reviewRate }}</p>
              </el-col>
            </el-row>
          </el-col>
          <el-col :span="6">
            <el-image
              class="item-image"
              :src="itemState.itemImage"
              :lazy="true"
            />
          </el-col>
        </el-row>
      </el-col>
    </el-row>
  </ConditionFrame>
</template>

<script>
import { defineComponent, reactive, nextTick, toRefs } from 'vue'

import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton.vue'
import NDatePicker from 'src/components/form/NDatePicker.vue'

export default defineComponent({
  components: {
    ConditionFrame,
    NButton,
    NDatePicker
  },
  emits: ['get-result'],
  props: {
    conditionState: {
      require: true
    },
    itemState: {
      require: true
    },
    isLoadingAsinContent: {
      require: true,
      type: Boolean
    }
  },
  setup(props, { emit }) {
    const condition = reactive(props.conditionState)

    const updateStartDate = (date) => {
      condition.startDate = date
      validate()
    }
    const updateEndDate = (date) => {
      condition.endDate = date
      validate()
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
    const getResult = () => {
      if (!state.passValidate) {
        return
      }
      emit('get-result')
    }
    return {
      condition,
      getResult,
      updateEndDate,
      updateStartDate,
      ...toRefs(state)
    }
  }
})
</script>

<style scoped>
.item-image {
  height: 150px;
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
</style>
