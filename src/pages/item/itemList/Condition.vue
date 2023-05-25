<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-row :gutter="20">
      <el-col :span="8">
        <Trim />
      </el-col>
      <el-col :span="8">
        <NButton
          id=""
          type="default"
          class=""
          colorType="green"
          @click="linkTo('searchItem', { catalogId: 0 })"
        >
          {{ $t('$searchItem') }}
        </NButton>
      </el-col>
    </el-row>
  </ConditionFrame>
</template>

<script>
import { defineComponent, reactive, toRefs } from 'vue'
import { useRouter } from 'vue-router'
import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import Trim from './Trim'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    Trim,
    NButton
  },
  setup() {
    const router = useRouter()
    const state = reactive({
      market: router.currentRoute.value.query?.Cpage || 'rakuten'
    })
    const linkTo = (name, param) => {
      const mall = state.market !== 'rakuten' ? { Cpage: state.market } : {}
      router.push({ name, state: param, query: mall })
    }
    return {
      linkTo,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss"></style>
