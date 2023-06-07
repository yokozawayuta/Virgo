<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-row :gutter="20">
      <el-col :span="8">
        <ItemFilterByWord />
      </el-col>
      <el-col
        :span="8"
        v-if="catalogId !== '0' && catalogId !== undefined && catalogId !== ''"
      >
        <ItemNoticeByUrl />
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
import { useRouter, useRoute } from 'vue-router'

import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'

import ItemNoticeByUrl from 'src/components/pages/item/ItemNoticeByUrl'
import ItemFilterByWord from 'src/components/pages/item/ItemFilterByWord'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    ItemFilterByWord,
    ItemNoticeByUrl,
    NButton
  },
  setup() {
    const router = useRouter()
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      catalogId: route.query?.catalogId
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
