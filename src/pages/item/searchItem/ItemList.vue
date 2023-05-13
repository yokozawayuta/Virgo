<template>
  catalogId:{{ catalogId }}
  <NButton id="" type="default" class="" colorType="green" @click="click">
    test
  </NButton>
  <ChartFrame>
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      {{ $t('$amountItem') }}( n / n )
    </template>
    <template #content>
      <div class="table-content" v-loading="loading">
        <NTable
          :tableName="tableName"
          :tableData="tableData"
          :multipleSelect="true"
          border
          stripe
        ></NTable>
      </div>
      <div class="pagination-content">
        <el-pagination
          background
          layout="prev, pager, next"
          :total="totalNum"
          v-model:current-page="curPage"
          :pageSize="pageSize"
          class="b-justify-end q-mt-md"
        />
      </div>
    </template>
  </ChartFrame>
  <ToolTip :msg="sampleFlag === true ? 'テキスト1' : 'テキスト2'"></ToolTip>
</template>
<script>
import { defineComponent, ref } from 'vue'
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable.vue'
import ToolTip from 'src/components/Tooltip'
import { setTrackItem } from 'src/api/item.js'
import NButton from 'src/components/NButton'

export default defineComponent({
  name: 'trackItemList',
  components: {
    ChartFrame,
    NTable,
    NButton,
    ToolTip
  },
  setup() {
    const catalogId = ref(history.state.catalogId)
    const params = {
      market: 'rakuten',
      unique_item_code: ['4589796411192-41-46573-n'],
      track_type: 'price',
      track_value: 0
    }
    const click = () => {
      console.log('/api/item/set-track-item')
      console.log(params)
      setTrackItem(params).then((res) => {
        console.log(res)
      })
    }
    return {
      click,
      catalogId
    }
  }
})
</script>
<style lang="scss" scoped></style>
