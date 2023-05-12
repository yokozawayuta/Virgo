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
        id="addCatalogInput"
        class="calc-width"
        :initValue="init"
      ></NInputWithBtn>
    </div>
  </el-col>
</template>
<script>
import {
  defineComponent,
  reactive,
  computed,
  toRefs,
  onMounted,
  watch
} from 'vue'
import NInputWithBtn from 'src/components/NInputWithBtn'
import { addCatalog } from 'src/api/item.js'
import { useRouter } from 'vue-router'
import store from 'src/store/index.js'
import { ElMessage } from 'element-plus'
import { $t } from 'boot/i18n.js'

export default defineComponent({
  name: 'AddFolderForm',
  components: {
    NInputWithBtn
  },
  setup() {
    const route = useRouter()
    const queryParam = route.currentRoute.value.query
    const state = reactive({
      folderNameRef: '',
      init: '',
      btnRef: null,
      isFocus: false
    })
    const market = computed(() => {
      return queryParam.Cpage ? queryParam.Cpage : 'rakuten'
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
    onMounted(() => {
      // el-input
      const element =
        document.getElementById('addCatalogInput').firstElementChild
          .firstElementChild.firstElementChild
      // focus in
      element.addEventListener('focus', function () {
        state.isFocus = true
      })
      // focus out
      element.addEventListener('blur', function () {
        state.isFocus = false
      })
    })
    watch(
      () => state.isFocus,
      (newVal) => {
        if (newVal && queryParam.catalogName) {
          route.push('catalogList', { Cpage: state.market })
          ElMessage.success($t('$removeFilter'))
        }
      }
    )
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
