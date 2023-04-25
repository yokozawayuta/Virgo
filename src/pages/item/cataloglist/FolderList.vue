<template>
  <ResultFrame>
    <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        {{ $t('$amountItem') }}(1/100)
      </template>
      <template #content>
        <NTable
          :tableName="tableName"
          :tableData="tableData"
          :multipleSelect="true"
          border
          stripe
        ></NTable>
      </template>
    </ChartFrame>
  </ResultFrame>
  <p>{{ number }}</p>
  <img :src="img" />
  <ToolTip :msg="sampleFlag === true ? 'テキスト1' : 'テキスト2'"></ToolTip>
</template>

<script>
import { defineComponent, nextTick, reactive, toRefs } from 'vue'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable.vue'
import ToolTip from 'src/components/Tooltip'
import { numFormat } from 'src/util/numFormat.js'
import { $t } from 'src/boot/i18n'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { getFolderList } from 'src/api/item.js'
export default defineComponent({
  name: 'FolderList',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    ToolTip
  },
  props: {
    result: {
      default() {
        return []
      }
    },
    categoryColumns: {}
  },
  emits: ['download', 'chartSearch'],
  setup(props, { emit }) {
    function drawChart() {
      // console.log('drawChartが実行された')
    }
    function resize() {
      nextTick(() => {
        drawChart()
      })
    }
    function emitDownload(type) {
      emit('download', type)
    }
    const state = reactive({
      folderName: '',
      chartId: 'growthLossDetailTable',
      showDialog: false,
      tableName: [
        {
          label: $t('$itemImg'),
          width: 104,
          prop: 'img'
        },
        {
          label: $t('$folderName'),
          width: 'auto',
          minWidth: 120,
          prop: 'folder'
        },
        {
          label: $t('$amountItem'),
          width: 'auto',
          prop: 'quantity',
          fitColumn: true
        },
        {
          label: $t('$amountShop'),
          width: 'auto',
          minWidth: 98,
          prop: 'shop'
        },
        {
          label: $t('$price3'),
          width: 'auto',
          minWidth: 98,
          prop: 'price'
        },
        {
          label: $t('$7days'),
          width: 100,
          minWidth: 77,
          prop: 'day7'
        },
        {
          label: $t('$14days'),
          width: 100,
          minWidth: 77,
          prop: 'day14'
        },
        {
          label: $t('$30days'),
          width: 100,
          minWidth: 77,
          prop: 'day30'
        },
        {
          label: $t('$operation'),
          width: 205,
          minWidth: 205,
          prop: 'operation'
        },
        {
          label: $t('$choose'),
          width: 111,
          minWidth: 111,
          prop: 'checkbox'
        }
      ],
      tableData: [
        {
          img: '<img src="https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60"/>',
          folder: 'フォルダ',
          jan: 654132364,
          quantity: 1,
          shop: 1,
          price: 1000,
          day7: 2500,
          day14: 5000,
          day30: 9999,
          operation: 'リンクボタン',
          checkbox: 'check'
        }
      ],
      validate: true,
      sampleFlag: true
    })
    const number = numFormat(999999)
    const img = getSmallImg(
      'rakuten',
      'https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60'
    )
    const params = {
      // market: condition.value.market,
      // product_type: props.type,
      // cid_path: cidPath
    }

    const getData = async () => {
      state.tableData = []
      const res = await getFolderList(params)

      if (res && res.length > 0) {
        res.forEach((item, index) => {
          state.tableData[index] = {
            img: '<img src="https://tshop.r10s.jp/kadenrand/cabinet/ar/560082_ar.jpg?_ex=60x60&fitin=60:60"/>',
            folder: item.name,
            jan: 654132364,
            quantity: 1,
            shop: 1,
            price: numFormat(1000),
            day7: numFormat(2500),
            day14: numFormat(5000),
            day30: numFormat(9999),
            operation: 'リンクボタン',
            checkbox: 'check'
          }
        })
      }
    }
    getData()

    return {
      resize,
      emitDownload,
      number,
      img,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped></style>
