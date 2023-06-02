<template>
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
      clearable
    ></NInputWithBtn>
  </div>
</template>
<script>
import {
  defineComponent,
  reactive,
  computed,
  toRefs,
  onMounted,
  watch,
  inject
} from 'vue'
import NInputWithBtn from 'src/components/NInputWithBtn'
import { addCatalog } from 'src/api/item.js'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { $t } from 'boot/i18n.js'
import { RESPONSE_CODE_SUCCESS } from 'src/api/item'

export default defineComponent({
  name: 'AddFolderForm',
  components: {
    NInputWithBtn
  },
  setup() {
    const router = useRouter()
    const state = reactive({
      folderNameRef: '',
      init: '',
      btnRef: null,
      isFocus: false,
      refresh: inject('refresh')
    })
    const market = computed(() => {
      return router.currentRoute.value.query.Cpage
        ? router.currentRoute.value.query.Cpage
        : 'rakuten'
    })
    const addCatalogAndRefresh = () => {
      const params = {
        market: market.value,
        catalog_title: state.folderNameRef
      }
      addCatalog(params)
        .then((res) => {
          state.btnRef.clear()
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            ElMessage.success($t('$added2'))
            state.refresh = true
          }
        })
        .catch((res) => {
          errorHandler(res)
        })
    }
    const errorHandler = (res) => {
      if (!res) {
        ElMessage.error($t('$catchError'))
      }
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
        if (newVal && router.currentRoute.value.query.catalogName) {
          router.push('catalogList', { Cpage: state.market })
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
