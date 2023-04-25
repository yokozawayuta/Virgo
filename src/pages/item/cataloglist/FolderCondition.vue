<template>
  <ConditionFrame>
    <el-row :gutter="20">
      <el-col :span="8">
        <div class="grid-content">
          <span class="label">{{ $t('$addFolder') }}</span>
          <NInputWithBtn
            v-model="folderName"
            :buttonLabel="$t('$add')"
            @click="addFolder"
            style="width: 267px"
            placeholder=""
          ></NInputWithBtn>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="grid-content">
          <span class="label">{{ $t('$searchFolder') }}</span>
          <NInputWithBtn
            v-model="folderName"
            :buttonLabel="$t('$search')"
            @click="handleFilterFolder"
            style="width: 267px"
            placeholder=""
          ></NInputWithBtn>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="grid-content">
          <NButton
            id=""
            type="default"
            class=""
            colorType="green"
            @click="linkTo('searchItem', { catalogId: 0 })"
          >
            {{ $t('$searchItem') }}
          </NButton>
        </div>
      </el-col>
    </el-row>
    <el-row :gutter="20">
      <el-col :span="8">
        <div class="grid-content">
          <NButton
            id="compare-shop-btn"
            type="default"
            class="compare-item-btn"
            colorType="blue"
          >
            {{ $t('$itemListTrackAll') }}
          </NButton>
        </div>
      </el-col>
    </el-row>
  </ConditionFrame>
</template>
<script>
import { defineComponent } from 'vue'
import ConditionFrame from 'src/components/ConditionFrame'
import NInputWithBtn from 'src/components/NInputWithBtn'
import NButton from 'src/components/NButton'
import { useRouter } from 'vue-router'
import { useMixPagination } from 'src/util/mixPagination.js'
import { noticeList } from 'src/api/shopIndex.js'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NInputWithBtn,
    NButton
  },
  setup() {
    const route = useRouter()
    const linkTo = (name, state) => {
      route.push({ name, state })
    }
    const { queryData } = useMixPagination({
      step: 10,
      apiFunc: noticeList,
      params: {}
      // resultFunc
    })
    function addFolder() {
      console.log('addFolder')
    }
    function handleFilterFolder() {
      queryData(1, true)
    }
    return {
      linkTo,
      addFolder,
      handleFilterFolder
    }
  }
})
</script>
<style lang="scss" scoped>
.label {
  font-weight: bold;
  margin-right: 5px;
}
.searchBtn {
  font-size: 16px;
  padding: 11px;
  height: 42px;
}
</style>
