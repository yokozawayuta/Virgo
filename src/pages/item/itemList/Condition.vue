<template>
  <ConditionFrame>
    <el-row :gutter="20">
      <el-col :span="8"></el-col>
      <el-col :span="8"></el-col>
      <el-col :span="8">
        <NButton
            id=""
            type="default"
            class=""
            colorType="green"
          >
          {{ $t('$searchItem') }}
          </NButton>
      </el-col>
    </el-row>
  </ConditionFrame>
</template>

<script>
import { defineComponent } from 'vue'
import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NButton
  },
  setup() {

  }
})
</script>
<style scoped lang="scss">
</style>
