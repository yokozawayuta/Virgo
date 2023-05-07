<template>
  <ConditionFrame>
    <el-row :gutter="20">
      <el-col :span="8">
        <div class="grid-content">
          <span class="label">{{ $t('$addFolder') }}</span>
          <NInputWithBtn
            v-model="folderNameRef"
            :buttonLabel="$t('$add')"
            @click="addFolder"
            style="width: 267px"
            placeholder=""
          ></NInputWithBtn>
        </div>
      </el-col>
      <FilterForm />
      <el-col :span="8">
        <div class="grid-content">
          <NButton
            type="default"
            colorType="green"
            @click="linkTo('searchItem', { catalogId: 0 })"
          >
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
          id="price-track-btn"
          type="default"
          class="link-btn"
          colorType="blue"
          @click="linkTo('itemListTracks', { catalogId: 0, type: 'price' })"
        >
          {{ $t('$itemListTrackPrice') }}
        </NButton>

        <NButton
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
import { defineComponent, ref } from 'vue'
import ConditionFrame from 'src/components/ConditionFrame'
import NInputWithBtn from 'src/components/NInputWithBtn'
import NButton from 'src/components/NButton'
import { useRouter } from 'vue-router'
import FilterForm from './FilterForm'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NInputWithBtn,
    NButton,
    FilterForm
  },
  setup() {
    const route = useRouter()
    const folderNameRef = ref()
    const linkTo = (name, state) => {
      route.push({ name, state })
    }
    function addFolder() {
      // /item/add-folder
      // see https://km.nint.jp/web/#/5/300031
      console.log('addFolder')
    }
    return {
      linkTo,
      addFolder,
      folderNameRef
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
.btn-wrapper {
  margin-top: 15px;
}
.link-btn {
  display: inline-block;
  margin-right: 3px;
}
</style>
