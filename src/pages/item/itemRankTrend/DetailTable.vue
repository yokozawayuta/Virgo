<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-list"></q-icon>
          {{ $t('$detail') }}
        </div>
      </template>
      <template #btns>
        <div class="q-mr-xs" v-if="getAllAuthPro('CsvDownload')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-md" v-if="getAllAuthPro('CsvDownload')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('csv')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            CSV DL
          </NButton>
        </div>
      </template>
      <template #content>
        <NTable
          border
          stripe
          scrollbar-always-on
          :tableName="tableName"
          :tableData="testData"
          :defaultSort="defaultSort"
        >
          <template #empty>
            <div style="color: #000">
              {{ $t('$scale_table9') }}
            </div>
          </template>
        </NTable>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
// refer to shop > shopCompare > shopTrend > MonthTable.vue
import { defineComponent, reactive, toRefs, ref } from 'vue'
import { useRoute } from 'vue-router'
import store from 'src/store/index.js'
import { $t } from 'src/boot/i18n'
import dayjs from 'dayjs'

import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import NButton from 'src/components/NButton'

export default defineComponent({
  name: 'TitleTable',
  components: {
    ChartFrame,
    NTable,
    NButton
  },
  props: {
    data: {}
  },
  emits: ['download'],
  setup(prop, { emit }) {
    // TODO: JSON optimize
    // prop.data = [
    //   {
    //     dates: [
    //       '2023-05-01',
    //       '2023-05-02',
    //       '2023-05-03',
    //       '2023-05-04',
    //       '2023-05-05',
    //       '2023-05-06',
    //       '2023-05-07',
    //       '2023-05-08',
    //       '2023-05-09',
    //       '2023-05-10',
    //       '2023-05-11',
    //       '2023-05-12',
    //       '2023-05-13',
    //       '2023-05-14',
    //       '2023-05-15',
    //       '2023-05-16',
    //       '2023-05-17',
    //       '2023-05-18',
    //       '2023-05-19',
    //       '2023-05-20',
    //       '2023-05-21',
    //       '2023-05-22',
    //       '2023-05-23',
    //       '2023-05-24',
    //       '2023-05-25',
    //       '2023-05-26',
    //       '2023-05-27',
    //       '2023-05-28',
    //       '2023-05-29',
    //       '2023-05-30',
    //       '2023-05-31',
    //       '2023-06-01',
    //       '2023-06-02',
    //       '2023-06-03'
    //     ],
    //     list: [
    //       {
    //         info: {
    //           unique_item_code: '1#:@book#:@17426878',
    //           item_title: 'ゼルダの伝説 ティアーズ オブ ザ キングダム',
    //           shop_title: '楽天ブックス',
    //           item_url: 'http://item.rakuten.co.jp/book/17426878',
    //           item_image:
    //             'https://tshop.r10s.jp/book/cabinet/0979/4902370550979.jpg?downsize=600:*',
    //           compare_title: '楽天ブックス ゼルダの伝説 ティアーズ オブ '
    //         },
    //         category_rank: [
    //           {
    //             cid_path: '1#0@',
    //             cid_path_title: '総合ランキング',
    //             cid_path_level: 0,
    //             trend: [
    //               { date: '2023-05-01', rank: 1 },
    //               { date: '2023-05-02', rank: 3 },
    //               { date: '2023-05-03', rank: 4 },
    //               { date: '2023-05-04', rank: 5 },
    //               { date: '2023-05-05', rank: 1 },
    //               { date: '2023-05-06', rank: 2 },
    //               { date: '2023-05-07', rank: 2 },
    //               { date: '2023-05-08', rank: 5 },
    //               { date: '2023-05-09', rank: 3 },
    //               { date: '2023-05-10', rank: 2 },
    //               { date: '2023-05-11', rank: 6 },
    //               { date: '2023-05-12', rank: 2 },
    //               { date: '2023-05-13', rank: 2 },
    //               { date: '2023-05-14', rank: 4 },
    //               { date: '2023-05-15', rank: 1 },
    //               { date: '2023-05-16', rank: 4 },
    //               { date: '2023-05-17', rank: 3 },
    //               { date: '2023-05-18', rank: 1 },
    //               { date: '2023-05-19', rank: 3 },
    //               { date: '2023-05-20', rank: 5 },
    //               { date: '2023-05-21', rank: 8 },
    //               { date: '2023-05-22', rank: 13 },
    //               { date: '2023-05-23', rank: 14 },
    //               { date: '2023-05-24', rank: 12 },
    //               { date: '2023-05-25', rank: 4 },
    //               { date: '2023-05-26', rank: 9 },
    //               { date: '2023-05-27', rank: 4 },
    //               { date: '2023-05-28', rank: 6 },
    //               { date: '2023-05-29', rank: 20 },
    //               { date: '2023-05-30', rank: 8 },
    //               { date: '2023-05-31', rank: 9 },
    //               { date: '2023-06-01', rank: 20 },
    //               { date: '2023-06-02', rank: 0 },
    //               { date: '2023-06-03', rank: 0 }
    //             ]
    //           },
    //           {
    //             cid_path: '1#0@1#101205@',
    //             cid_path_title: 'テレビゲーム',
    //             cid_path_level: 1,
    //             trend: [
    //               { date: '2023-05-01', rank: 1 },
    //               { date: '2023-05-02', rank: 1 },
    //               { date: '2023-05-03', rank: 1 },
    //               { date: '2023-05-04', rank: 1 },
    //               { date: '2023-05-05', rank: 1 },
    //               { date: '2023-05-06', rank: 1 },
    //               { date: '2023-05-07', rank: 1 },
    //               { date: '2023-05-08', rank: 1 },
    //               { date: '2023-05-09', rank: 1 },
    //               { date: '2023-05-10', rank: 1 },
    //               { date: '2023-05-11', rank: 1 },
    //               { date: '2023-05-12', rank: 1 },
    //               { date: '2023-05-13', rank: 1 },
    //               { date: '2023-05-14', rank: 1 },
    //               { date: '2023-05-15', rank: 1 },
    //               { date: '2023-05-16', rank: 1 },
    //               { date: '2023-05-17', rank: 1 },
    //               { date: '2023-05-18', rank: 1 },
    //               { date: '2023-05-19', rank: 1 },
    //               { date: '2023-05-20', rank: 1 },
    //               { date: '2023-05-21', rank: 1 },
    //               { date: '2023-05-22', rank: 1 },
    //               { date: '2023-05-23', rank: 1 },
    //               { date: '2023-05-24', rank: 1 },
    //               { date: '2023-05-25', rank: 1 },
    //               { date: '2023-05-26', rank: 1 },
    //               { date: '2023-05-27', rank: 1 },
    //               { date: '2023-05-28', rank: 1 },
    //               { date: '2023-05-29', rank: 2 },
    //               { date: '2023-05-30', rank: 1 },
    //               { date: '2023-05-31', rank: 1 },
    //               { date: '2023-06-01', rank: 2 },
    //               { date: '2023-06-02', rank: 0 },
    //               { date: '2023-06-03', rank: 0 }
    //             ]
    //           },
    //           {
    //             cid_path: '1#0@1#101205@1#565950@',
    //             cid_path_title: 'Nintendo Switch',
    //             cid_path_level: 2,
    //             trend: [
    //               { date: '2023-05-01', rank: 1 },
    //               { date: '2023-05-02', rank: 1 },
    //               { date: '2023-05-03', rank: 1 },
    //               { date: '2023-05-04', rank: 1 },
    //               { date: '2023-05-05', rank: 1 },
    //               { date: '2023-05-06', rank: 1 },
    //               { date: '2023-05-07', rank: 1 },
    //               { date: '2023-05-08', rank: 1 },
    //               { date: '2023-05-09', rank: 1 },
    //               { date: '2023-05-10', rank: 1 },
    //               { date: '2023-05-11', rank: 1 },
    //               { date: '2023-05-12', rank: 1 },
    //               { date: '2023-05-13', rank: 1 },
    //               { date: '2023-05-14', rank: 1 },
    //               { date: '2023-05-15', rank: 1 },
    //               { date: '2023-05-16', rank: 1 },
    //               { date: '2023-05-17', rank: 1 },
    //               { date: '2023-05-18', rank: 1 },
    //               { date: '2023-05-19', rank: 1 },
    //               { date: '2023-05-20', rank: 1 },
    //               { date: '2023-05-21', rank: 1 },
    //               { date: '2023-05-22', rank: 1 },
    //               { date: '2023-05-23', rank: 1 },
    //               { date: '2023-05-24', rank: 1 },
    //               { date: '2023-05-25', rank: 1 },
    //               { date: '2023-05-26', rank: 1 },
    //               { date: '2023-05-27', rank: 1 },
    //               { date: '2023-05-28', rank: 1 },
    //               { date: '2023-05-29', rank: 1 },
    //               { date: '2023-05-30', rank: 1 },
    //               { date: '2023-05-31', rank: 1 },
    //               { date: '2023-06-01', rank: 2 },
    //               { date: '2023-06-02', rank: 0 },
    //               { date: '2023-06-03', rank: 0 }
    //             ]
    //           },
    //           {
    //             cid_path: '1#0@1#101205@1#565950@1#566404@',
    //             cid_path_title: 'ソフト',
    //             cid_path_level: 3,
    //             trend: [
    //               { date: '2023-05-01', rank: 1 },
    //               { date: '2023-05-02', rank: 1 },
    //               { date: '2023-05-03', rank: 1 },
    //               { date: '2023-05-04', rank: 1 },
    //               { date: '2023-05-05', rank: 1 },
    //               { date: '2023-05-06', rank: 1 },
    //               { date: '2023-05-07', rank: 1 },
    //               { date: '2023-05-08', rank: 1 },
    //               { date: '2023-05-09', rank: 1 },
    //               { date: '2023-05-10', rank: 1 },
    //               { date: '2023-05-11', rank: 1 },
    //               { date: '2023-05-12', rank: 1 },
    //               { date: '2023-05-13', rank: 1 },
    //               { date: '2023-05-14', rank: 1 },
    //               { date: '2023-05-15', rank: 1 },
    //               { date: '2023-05-16', rank: 1 },
    //               { date: '2023-05-17', rank: 1 },
    //               { date: '2023-05-18', rank: 1 },
    //               { date: '2023-05-19', rank: 1 },
    //               { date: '2023-05-20', rank: 1 },
    //               { date: '2023-05-21', rank: 1 },
    //               { date: '2023-05-22', rank: 1 },
    //               { date: '2023-05-23', rank: 1 },
    //               { date: '2023-05-24', rank: 1 },
    //               { date: '2023-05-25', rank: 1 },
    //               { date: '2023-05-26', rank: 1 },
    //               { date: '2023-05-27', rank: 1 },
    //               { date: '2023-05-28', rank: 1 },
    //               { date: '2023-05-29', rank: 1 },
    //               { date: '2023-05-30', rank: 1 },
    //               { date: '2023-05-31', rank: 1 },
    //               { date: '2023-06-01', rank: 2 },
    //               { date: '2023-06-02', rank: 0 },
    //               { date: '2023-06-03', rank: 0 }
    //             ]
    //           }
    //         ]
    //       }
    //     ]
    //   }
    // ]
    const testTitle = ref([
      '総合ランキング',
      'テレビゲーム',
      'Nintendo Switch',
      'ソフト',
      'Lv4があれば'
    ])
    const testData = ref([
      {
        dates: '2023-01-01',
        cid_path_level0: 1,
        cid_path_level1: 1,
        cid_path_level2: 1,
        cid_path_level3: 1,
        cid_path_level4: 1,
        price: '9999',
        point: '1'
      },
      {
        dates: '2023-01-02',
        cid_path_level0: 1,
        cid_path_level1: 1,
        cid_path_level2: 1,
        cid_path_level3: 1,
        cid_path_level4: 1,
        price: '9999',
        point: '1'
      },
      {
        dates: '2023-01-03',
        cid_path_level0: 1,
        cid_path_level1: 1,
        cid_path_level2: 1,
        cid_path_level3: 1,
        cid_path_level4: 1,
        price: '9999',
        point: '1'
      },
      {
        dates: '2023-01-04',
        cid_path_level0: 1,
        cid_path_level1: 1,
        cid_path_level2: 1,
        cid_path_level3: 1,
        cid_path_level4: 1,
        price: '9999',
        point: '1'
      },
      {
        dates: '2023-01-05',
        cid_path_level0: 1,
        cid_path_level1: 1,
        cid_path_level2: 1,
        cid_path_level3: 1,
        cid_path_level4: 1,
        price: '9999',
        point: '1'
      },
      {
        dates: '2023-01-06',
        cid_path_level0: 1,
        cid_path_level1: 1,
        cid_path_level2: 1,
        cid_path_level3: 1,
        cid_path_level4: 1,
        price: '9999',
        point: '1'
      }
    ])
    const route = useRoute()
    const defaultSort = ref({
      prop: 'dates',
      order: 'ascending'
    })
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      tableName: [
        {
          prop: 'dates',
          label: $t('$logDate'),
          fixed: false,
          render(h, scope) {
            return dayjs(scope.dates).format('YYYY-MM-DD')
          }
        },
        {
          label: testTitle.value[0],
          prop: 'cid_path_level0',
          fixed: false,
          render(h, scope) {
            return scope.cid_path_level0
          }
        },
        {
          label: testTitle.value[1],
          prop: 'cid_path_level1',
          fixed: false,
          render(h, scope) {
            return scope.cid_path_level1
          }
        },
        {
          label: testTitle.value[2],
          prop: 'cid_path_level2',
          fixed: false,
          render(h, scope) {
            return scope.cid_path_level2
          }
        },
        {
          label: testTitle.value[3],
          prop: 'cid_path_level3',
          fixed: false,
          render(h, scope) {
            return scope.cid_path_level3
          }
        },
        {
          label: testTitle.value[4],
          prop: 'cid_path_level4',
          fixed: false,
          render(h, scope) {
            return scope.cid_path_level4
          }
        },
        {
          label: $t('$price2'),
          prop: 'price',
          fixed: false,
          render(h, scope) {
            return scope.price
          }
        },
        {
          label: $t('$point'),
          prop: 'point',
          fixed: false,
          render(h, scope) {
            return scope.point
          }
        }
      ]
    })

    const emitDownload = (type) => {
      emit('download', type)
    }
    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }
    return {
      getAllAuthPro,
      testTitle,
      testData,
      defaultSort,
      emitDownload,
      ...toRefs(state)
    }
  }
})
</script>
