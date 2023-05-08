<template>
  <el-col :span="8">
    <div class="grid-content">
      <span class="label">{{ $t('$addFolder') }}</span>
      <NInputWithBtn
        v-model="folderNameRef"
        :buttonLabel="$t('$add')"
        @click="addCatalogAndRefresh"
        style="width: 267px"
        placeholder=""
        ref="btnRef"
      ></NInputWithBtn>
    </div>
  </el-col>
</template>
<script>
import { defineComponent, ref, computed } from 'vue'
import NInputWithBtn from 'src/components/NInputWithBtn'
import { addCatalog } from 'src/api/item.js'
import { useRouter } from 'vue-router'

export default defineComponent({
  name: 'AddFolderForm',
  components: {
    NInputWithBtn
  },
  setup() {
    const route = useRouter()
    const query = route.currentRoute.value.query
    const folderNameRef = ref()
    const market = computed(() => {
      return query.Cpage ? query.Cpage : 'rakuten'
    })
    const addCatalogAndRefresh = () => {
      const params = {
        market: market.value,
        catalog_title: folderNameRef.value
      }
      addCatalog(params).then((res) => {
        console.log(res.data.code)
        if (res.data.code === 20000) {
          route.push({
            name: 'catalogList',
            query: { addFolder: folderNameRef.value }
          })
        }
      })
    }
    return {
      folderNameRef,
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
</style>
