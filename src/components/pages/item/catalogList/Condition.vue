<template>
  <ConditionFrame title="フォルダ管理">
    <el-row :gutter="10">
      <el-col :span="10">
        <ItemAddCatalog @closeRename="closeRename" />
      </el-col>
      <el-col :span="10">
        <ItemFilterCatalogByWord />
      </el-col>
      <el-col :span="4">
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
        <NButton
          v-if="market !== 'amazon'"
          id="keyword-track-btn"
          type="default"
          class="link-btn"
          colorType="blue"
          @click="linkTo('itemListTracks', { catalogId: 0, type: 'keyword' })"
        >
          {{ $t('$itemListTrackKeyword') }}
        </NButton>
      </el-col>
    </el-row>
  </ConditionFrame>
</template>
<script>
import { defineComponent } from 'vue'
import { useRouter } from 'vue-router'

import { ConditionFrame, NButton } from '@/components/'
import ItemAddCatalog from '@/components/pages/item/catalogList/partials/ItemAddCatalog.vue'
import ItemFilterCatalogByWord from '@/components/pages/item/catalogList/partials/ItemFilterCatalogByWord.vue'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NButton,
    ItemFilterCatalogByWord,
    ItemAddCatalog
  },
  props: {
    market: {
      type: String,
      default: 'rakuten'
    }
  },
  emits: ['closeRename'],
  setup(props, { emit }) {
    const router = useRouter()
    const linkTo = (name, param) => {
      const mall = props.market !== 'rakuten' ? { Cpage: props.market } : {}
      router.push({ name, state: param, query: { ...mall, ...param } })
    }
    const closeRename = () => {
      emit('closeRename')
    }
    return {
      linkTo,
      closeRename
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
