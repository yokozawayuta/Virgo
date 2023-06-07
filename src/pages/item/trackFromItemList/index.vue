<template>
  <Breadcrumb :catalogTitle="catalogTitle" />
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form class="shop-form" label-position="left" label-width="70px">
      <el-form-item :label="$t('$trackType')">
        <NSelect
          v-model="type"
          :dataList="typeList"
          class="select-Width1"
        ></NSelect>
      </el-form-item>
      <el-form-item :label="$t('$logDate')">
        <NDatePicker v-model="dateStart" :clearable="false"></NDatePicker>
        <span class="b-margin10">〜</span>
        <NDatePicker v-model="dateEnd" :clearable="false"></NDatePicker>
      </el-form-item>
      <span @click="fetchTrackingData('search', '')" class="shop-search">
        {{ $t('$search') }}
      </span>
    </el-form>
  </ConditionFrame>
  <div class="margin-collapse"></div>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      class="n-margin-bottom20"
      @download="fetchTrackingData('download', $event)"
      :collapse="true"
    >
      <template #title>
        <q-icon
          name="fa fa-fw aj_panel-header-icon-primary fa-th-list"
        ></q-icon>
        {{ tableTitle }}
      </template>
      <template #content>
        <div class="table-content" v-loading="loading">
          <NTable
            border
            :tableName="tableName"
            :tableData="tableData"
            :headerMethod="headerMethod"
          ></NTable>
        </div>
        <div class=".shop-pagination-content">
          <el-pagination
            background
            layout="prev, pager, next"
            :total="totalNum"
            v-model:current-page="curPage"
            :pageSize="pageSize"
            class="b-justify-end q-mt-md"
          />
        </div>
        <div class="margin-collapse"></div>
      </template>
    </ChartFrame>
  </ResultFrame>
</template>
<script>
// refer to shop > detail > shopTrack.vue
import { defineComponent, reactive, toRefs, computed } from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'
import { useMixPagination } from 'src/util/mixPagination.js'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { numFormat } from 'src/util/numFormat'

import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import NSelect from 'src/components/form/NSelect.vue'
import NDatePicker from 'src/components/form/NDatePicker.vue'
import NTable from 'src/components/NTable'
import Breadcrumb from 'src/components/pages/item/ItemBreadcrumbOld'

export default defineComponent({
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NSelect,
    NDatePicker,
    NTable,
    Breadcrumb
  },
  setup(_, { emit }) {
    const route = useRoute()

    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      // prettier-ignore
      dateStart: route.query?.date_start
        ? route.query?.date_start
        : route.query?.date
          ? route.query?.date
          : '',
      // prettier-ignore
      dateEnd: route.query?.date_end
        ? route.query?.date_end
        : route.query?.date
          ? route.query?.date
          : '',
      typeList: [
        { label: $t('$price2'), value: 'price' },
        { label: $t('$shop_change_name'), value: 'title' }
      ],
      chartId: '',
      cidPath: route.query.cid_path
        ? decodeURIComponent(route.query.cid_path)
        : '',
      uniqueItemCode: route.query.unique_item_code
        ? decodeURIComponent(route.query.unique_item_code)
        : '',
      type: route.query?.type || 'price',
      catalogTitle: history.state.catalogName
        ? history.state.catalogName
        : 'ALL'
    })
    const resize = () => {
      //
    }

    const fetchTrackingData = (type, info) => {
      if (type === 'download') {
        //
      } else if (type === 'search') {
        //
      }
      queryData(1, true)
    }

    const tableTitle = computed(() => {
      const length = tableData.value.length || 0
      if (length > 0) {
        return 'test'
      } else {
        return ''
      }
    })

    const headerMethod = ({ row, _, __, columnIndex }) => {
      if (row[0].level === 1) {
        row[0].colSpan = 0
        row[1].colSpan = 2
        if (columnIndex === 0) {
          return { display: 'none' }
        }
      }
    }

    const params = reactive({
      cid_path: state.cidPath,
      date_start: state.dateStart,
      date_end: state.dateEnd,
      track_type: state.type,
      market: state.market,
      unique_item_codes: state.uniqueItemCode ? [state.uniqueItemCode] : []
    })

    const getTableName = () => {
      if (params.track_type === 'price') {
        state.tableName = [
          // p
        ]
      } else if (params.track_type === 'title') {
        state.tableName = [
          // t
        ]
      } else {
        state.tableName = [
          // o
        ]
      }
    }
    getTableName()

    const formatter = (data) => {
      data.forEach((item, _) => {
        item.item_image = getSmallImg(state.market, item.item_image)
        item.price = numFormat(item.price)
        item.pre_price = numFormat(item.pre_price)
        item.after_price = numFormat(item.after_price)
      })
      return data
    }

    const {
      loading,
      curPage,
      pageSize,
      result: tableData,
      totalNum,
      resData,
      queryData
    } = useMixPagination({
      cancelMountedQuery: true, // for debug
      step: 10,
      apiFunc: _, // (ex.)getTrackData
      params,
      resultFunc: formatter
    })

    return {
      resize,
      fetchTrackingData,
      headerMethod,
      tableTitle,
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss"></style>
