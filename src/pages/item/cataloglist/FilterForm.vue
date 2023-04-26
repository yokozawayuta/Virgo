<template>
  <el-col :span="8">
    <div class="grid-content">
      <span class="label">{{ $t('$searchFolder') }}</span>
      <NInputWithBtn
        v-model="filterWordRef"
        :buttonLabel="$t('$search')"
        @click="handleFilterFolder"
        style="width: 267px"
        placeholder=""
      ></NInputWithBtn>
    </div>
  </el-col>
</template>
<script>
import { defineComponent, ref } from 'vue'
// import { useMixPagination } from 'src/util/mixPagination.js'
// import { noticeList } from 'src/api/shopIndex.js'
import NInputWithBtn from 'src/components/NInputWithBtn'
import store from 'src/store/index.js'

export default defineComponent({
  name: 'FilterForm',
  components: {
    NInputWithBtn
  },
  setup() {
    const filterWordRef = ref()
    const handleFilterFolder = () => {
      store.dispatch('item/filterFolder', filterWordRef.value)
    }

    // const { queryData } = useMixPagination({
    //   step: 10,
    //   apiFunc: noticeList,
    //   params: {}
    //   // resultFunc
    // })
    // function handleFilterFolder() {
    // queryData(1, true)
    // }

    return {
      filterWordRef,
      handleFilterFolder
    }
  }
})
</script>
<style scoped lang="scss"></style>
