<template>
  <div>
    <div>
      <span>{{$t('$dashboard_date')}}: <span>{{ date }}</span></span>
      <span>{{$t('$market')}}: <span>{{ market }}</span></span>
    </div>
    <NTable :tableData="tableData" :tableName="tableName"></NTable>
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
<script>
import NTable from 'src/components/NTable.vue'
import { reactive, toRefs } from 'vue'
import { cloneDeep } from 'lodash'
export default {
  components: { NTable },
  props: ['data'],
  setup(prop, { emit }) {
    const state = reactive({
      tableData: [],
      tableName: [],
      date: '直近',
      market: 'Rakuten',
      tableObj: {
        totalNum: 0,
        curPage: 1,
        pageSize: 20
      },
      showPagination: true
    })
    if (prop.data) {
      state.tableData = cloneDeep(prop.data.list)
      state.tableObj.totalNum = cloneDeep(prop.data.list.total_num)
      state.date = cloneDeep(prop.data.info.date)
      state.market = cloneDeep(prop.data.info.market)
      state.showPagination = true
    } else {
      state.tableData = [
        { shop_title: 'shoptitle1', shop_url: 'src/assets/tile_footer.png', category: [{ cid_path: 'lv1name' }, { cid_path: 'lv2name' }, { cid_path: 'lv3name' }], pre_title: 'oldtitle', afer_title: 'newtitle', update_date: '2021-02-01' },
        { shop_title: 'shoptitle2', shop_url: 'src/assets/tile_footer.png', category: [{ cid_path: 'lv1name' }, { cid_path: 'lv2name' }, { cid_path: 'lv3name' }], pre_title: 'oldtitle', afer_title: 'newtitle', update_date: '2021-02-01' },
        { shop_title: 'shoptitle3', shop_url: 'src/assets/tile_footer.png', category: [{ cid_path: 'lv1name' }, { cid_path: 'lv2name' }, { cid_path: 'lv3name' }], pre_title: 'oldtitle', afer_title: 'newtitle', update_date: '2021-02-01' },
        { shop_title: 'shoptitle4', shop_url: 'src/assets/tile_footer.png', category: [{ cid_path: 'lv1name' }, { cid_path: 'lv2name' }, { cid_path: 'lv3name' }], pre_title: 'oldtitle', afer_title: 'newtitle', update_date: '2021-02-01' },
        { shop_title: 'shoptitle5', shop_url: 'src/assets/tile_footer.png', category: [{ cid_path: 'lv1name' }, { cid_path: 'lv2name' }, { cid_path: 'lv3name' }], pre_title: 'oldtitle', afer_title: 'newtitle', update_date: '2021-02-01' }
      ]
      state.showPagination = false
    }
    return {
      ...toRefs(state)
    }
  }
}
</script>
