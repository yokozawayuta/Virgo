<template>
  <el-col :span="8">
    <div class="grid-content">
      <span class="label">{{ $t('$addFolder') }}</span>
      <NInputWithBtn
        v-model="folderNameRef"
        :buttonLabel="$t('$add')"
        @click="addCatalogAndRefresh"
        placeholder=""
        ref="btnRef"
        class="calc-width"
        :initValue="init"
      ></NInputWithBtn>
    </div>
  </el-col>
</template>
<script>
import { defineComponent, reactive, computed, toRefs } from 'vue'
import NInputWithBtn from 'src/components/NInputWithBtn'
import { addCatalog } from 'src/api/item.js'
import { useRouter } from 'vue-router'
import store from 'src/store/index.js'

export default defineComponent({
  name: 'AddFolderForm',
  components: {
    NInputWithBtn
  },
  setup() {
    const route = useRouter()
    const q = route.currentRoute.value.query
    const state = reactive({
      folderNameRef: '',
      init: '',
      btnRef: null
    })
    const market = computed(() => {
      return q.Cpage ? q.Cpage : 'rakuten'
    })
    const addCatalogAndRefresh = () => {
      const params = {
        market: market.value,
        catalog_title: state.folderNameRef
      }
      addCatalog(params).then((res) => {
        state.btnRef.clear()
        if (res.data.code === 20000) {
          store.commit('item/refreshStart')
        }
      })
    }
    return {
      ...toRefs(state),
      addCatalogAndRefresh
    }
  }
})
</script>
<style scoped lang="scss">
.label {
  font-weight: bold;
  margin-right: 5px;
}
.calc-width {
  width: calc(100% - 110px);
}
</style>
