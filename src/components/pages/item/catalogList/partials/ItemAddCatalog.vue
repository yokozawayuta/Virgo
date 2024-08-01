<template>
  <div class="grid-content">
    <span class="label">{{ $t('$addFolder') }}</span>

    <div class="n-input-wrapper calc-width">
      <el-input
        v-model="folderNameRef"
        v-bind="$attrs"
        @keyup="onKeyup"
        @focus="onFocus"
        class="input"
        clearable
        id="addCatalogInput"
        placeholder=""
      ></el-input>
      <el-button class="btn" @click="addCatalogAndRefresh">
        {{ $t('$add') }}
      </el-button>
    </div>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, inject } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { addCatalog, RESPONSE_CODE_SUCCESS } from '@/api/item'
import { $t } from '@/boot/i18n.js'

export default defineComponent({
  name: 'AddFolderForm',
  components: {},
  emits: ['closeRename'],
  setup(_, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const state = reactive({
      folderNameRef: '',
      init: '',
      refresh: inject('refresh'),
      market: route.query?.Cpage || 'rakuten',
      catalogId: route.query?.catalogId ? String(route.query.catalogId) : '0',
      beforeKey: null,
      catalogTitles: inject('catalogTitles')
    })

    const onKeyup = (e) => {
      if (state.beforeKey === 'Enter' && e.key === 'Enter') {
        addCatalogAndRefresh()
      }
      state.beforeKey = e.key
    }

    const onFocus = () => {
      if (route.query.catalogName) {
        router.push({
          name: 'catalogList',
          query: {
            Cpage: state.market,
            catalogId: state.catalogId
          }
        })
        ElMessage.success($t('$removeFilter'))
      }
    }

    const addCatalogAndRefresh = () => {
      emit('closeRename')
      if (state.catalogTitles.includes(state.folderNameRef)) {
        ElMessage.warning($t('$folderAlreadyExist'))
        return
      } else if (state.folderNameRef === '') {
        ElMessage.warning($t('$emptyIsNotAllowed'))
        return
      }
      const params = {
        market: state.market,
        catalog_title: state.folderNameRef
      }
      addCatalog(params)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            ElMessage.success($t('$added2'))
            state.refresh = true
          }

          state.folderNameRef = ''
          document.getElementById('addCatalogInput').value = ''
        })
        .catch((res) => {
          //
        })
    }

    return {
      onKeyup,
      onFocus,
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

.n-input-wrapper {
  align-items: center;
  display: inline-flex;
  text-align: left;
}

.btn {
  background-color: #337ab7;
  border-color: #2e6da4;
  border-left: 0;
  border-radius: 0 5px 5px 0 !important;
  color: #fff;
  height: 32px !important;
  margin-left: 0;
  padding: 7px 12px !important;
}

:deep(.input .el-input__wrapper) {
  border-radius: 5px 0 0 5px;
  border-right: 0;
}
</style>
