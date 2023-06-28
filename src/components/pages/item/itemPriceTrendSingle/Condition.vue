<template>
  <ConditionFrame>
    <el-row>
      <el-col :span="10">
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
                <p>{{ $t('$asin') }}: {{ itemState.rankAsin }}</p>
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
          <el-col :span="6" xs>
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
import { defineComponent, reactive } from 'vue'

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
    }
  },
  setup(props, { emit }) {
    const condition = reactive(props.conditionState)

    const updateStartDate = (date) => {
      condition.startDate = date
    }
    const updateEndDate = (date) => {
      condition.endDate = date
    }

    const getResult = () => {
      emit('get-result')
    }
    return {
      condition,
      updateStartDate,
      updateEndDate,
      getResult
    }
  }
})
</script>

<style>
.item-image {
  height: 150px;
}
</style>
