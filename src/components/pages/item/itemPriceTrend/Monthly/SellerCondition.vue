<template>
  <div class="month-condition q-mt-md q-mb-md">
    <el-row>
      <el-col :span="24">
        <el-form label-position="left">
          <el-form-item :label="$t('$sellerSales')">
            <NButton
              id=""
              type="default"
              class="q-ml-xs"
              colorType="blue"
              @click="getResult"
            >
              {{ $t('$totaling') }}
            </NButton>
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { defineComponent } from 'vue'

import { NButton } from 'src/components'

export default defineComponent({
  components: {
    NButton
  },
  emits: ['get-result-sales'],
  setup(_, { emit }) {
    const getResult = () => {
      emit('get-result-sales')
    }

    return {
      getResult
    }
  }
})
</script>

<style lang="scss" scoped>
.month-condition {
  background-color: #fafafa;
  border: solid 1px #eee;
  border-radius: 4px;
  box-shadow: 0 0 4px rgb(0 0 0 / 8%) inset;
  padding: 15px;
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
