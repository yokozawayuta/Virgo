<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-row :gutter="20">
      <el-col :span="8">
        <ItemFilterByWord @search="search" @asin="asin" />
      </el-col>
      <el-col
        :span="8"
        v-if="catalogId !== '0' && catalogId !== undefined && catalogId !== ''"
      >
        <ItemNoticeByUrl />
      </el-col>
      <el-col :span="8">
        <div>
          <NButton
            id=""
            type="default"
            style="width: 90px"
            colorType="green"
            @click="linkTo('searchItem', { catalogId: 0 })"
          >
            <q-icon name="fas fa-search" class="q-mr-xs"></q-icon>
            {{ $t('$searchItem') }}
          </NButton>
        </div>
      </el-col>
    </el-row>
  </ConditionFrame>
</template>

<script>
import { defineComponent, reactive, toRefs } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { ConditionFrame, NButton } from 'src/components/'
import ItemFilterByWord from 'src/components/pages/item/itemList/partials/ItemFilterByWord.vue'
import ItemNoticeByUrl from 'src/components/pages/item/itemList/partials/ItemNoticeByUrl.vue'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    ItemFilterByWord,
    ItemNoticeByUrl,
    NButton
  },
  setup(_, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      catalogId: route.query?.catalogId
    })

    const search = (filterWord) => {
      emit('search', filterWord)
    }
    const asin = (filterWord) => {
      emit('asin', filterWord)
    }
    const linkTo = (name, param) => {
      const mall = state.market !== 'rakuten' ? { Cpage: state.market } : {}
      router.push({ name, state: param, query: mall })
    }
    return {
      search,
      asin,
      linkTo,
      ...toRefs(state)
    }
  }
})
</script>
