<template>
  <ConditionFrame>
    <el-row :gutter="10">
      <el-col :span="8">
        <ItemAddCatalog @closeRename="closeRename" />
      </el-col>
      <el-col :span="8">
        <ItemFilterCatalogByWord />
      </el-col>
      <el-col :span="8">
        <div class="grid-content" style="width: 100px">
          <NButton
            type="default"
            colorType="green"
            @click="linkTo('searchItem', { catalogId: 0 })"
          >
            <q-icon name="fas fa-search" class="q-mr-xs"></q-icon>
            {{ $t('$searchItem') }}
          </NButton>
        </div>
      </el-col>
    </el-row>
    <el-row :gutter="20" class="btn-wrapper">
      <el-col :span="24">
        <NButton
          id="all-item-btn"
          type="default"
          class="link-btn"
          colorType="blue"
          @click="linkTo('itemListItem', { catalogId: 0 })"
        >
          {{ $t('$itemListTrackAll') }}
        </NButton>
        <NButton
          v-if="market !== 'amazon'"
          id="price-track-btn"
          type="default"
          class="link-btn"
          colorType="blue"
          @click="linkTo('itemListTracks', { catalogId: 0, type: 'price' })"
        >
          {{ $t('$itemListTrackPrice') }}
        </NButton>
        <NButton
          v-if="market !== 'amazon'"
          id="title-track-btn"
          type="default"
          class="link-btn"
          colorType="blue"
          @click="linkTo('itemListTracks', { catalogId: 0, type: 'title' })"
        >
          {{ $t('$itemListTrackTitle') }}
        </NButton>
      </el-col>
    </el-row>
  </ConditionFrame>
</template>
<script>
import { defineComponent, reactive, toRefs } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { ConditionFrame, NButton } from 'src/components/'
import ItemAddCatalog from 'src/components/pages/item/catalogList/partials/ItemAddCatalog.vue'
import ItemFilterCatalogByWord from 'src/components/pages/item/catalogList/partials/ItemFilterCatalogByWord.vue'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NButton,
    ItemFilterCatalogByWord,
    ItemAddCatalog
  },
  emits: ['closeRename'],
  setup(_, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten'
    })
    const linkTo = (name, param) => {
      const mall = state.market !== 'rakuten' ? { Cpage: state.market } : {}
      router.push({ name, state: param, query: { ...mall, ...param } })
    }
    const closeRename = () => {
      emit('closeRename')
    }
    return {
      linkTo,
      closeRename,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped>
.btn-wrapper {
  margin-top: 15px;
}

.link-btn {
  display: inline-block;
  margin-right: 5px;
}
</style>
