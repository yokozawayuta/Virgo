<template>
  <el-col :span="8">
    <div class="grid-content">
      <span class="label">{{ $t('$searchFolder') }}</span>
      <NInputWithBtn
        v-model="filterWordRef"
        :buttonLabel="$t('$search')"
        @click="handleFilterFolder('catalogList')"
        style="width: 267px"
        placeholder=""
        :initValue="queryParam"
      ></NInputWithBtn>
    </div>
  </el-col>
</template>
<script>
import { defineComponent, ref } from 'vue'
import NInputWithBtn from 'src/components/NInputWithBtn'
import { useRouter } from 'vue-router'

export default defineComponent({
  name: 'FilterForm',
  components: {
    NInputWithBtn
  },
  setup() {
    const route = useRouter()
    const queryParam = route.currentRoute.value.query.catalogName
    const filterWordRef = ref()
    const handleFilterFolder = (name) => {
      route.push({ name, query: { catalogName: filterWordRef.value } })
    }
    return {
      filterWordRef,
      handleFilterFolder,
      queryParam
    }
  }
})
</script>
<style scoped lang="scss">
.label {
  font-weight: bold;
  margin-right: 5px;
}
</style>
