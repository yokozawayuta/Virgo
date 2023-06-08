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
    // TODO: set table data
    const testTitle = ref([
      '画像',
      '新商品名',
      'ジャンル',
      '旧商品名',
      '現在価格',
      '調整日時'
    ])
    const testData = ref([
      {
        img_url: '',
        new_item_title: '新',
        category: 'A>B>C',
        old_item_title: '旧',
        price: 1234,
        update_date: '2023-01-06'
      },
      {
        img_url: '',
        new_item_title: '新',
        category: 'A>B>C',
        old_item_title: '旧',
        price: 1234,
        update_date: '2023-01-05'
      },
      {
        img_url: '',
        new_item_title: '新',
        category: 'A>B>C',
        old_item_title: '旧',
        price: 1234,
        update_date: '2023-01-04'
      },
      {
        img_url: '',
        new_item_title: '新',
        category: 'A>B>C',
        old_item_title: '旧',
        price: 1234,
        update_date: '2023-01-03'
      },
      {
        img_url: '',
        new_item_title: '新',
        category: 'A>B>C',
        old_item_title: '旧',
        price: 1234,
        update_date: '2023-01-02'
      },
      {
        img_url: '',
        new_item_title: '新',
        category: 'A>B>C',
        old_item_title: '旧',
        price: 1234,
        update_date: '2023-01-01'
      }
    ])
    const route = useRoute()
    const defaultSort = ref({
      prop: 'update_date',
      order: 'descending'
    })
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      tableName: [
        {
          width: 80,
          label: testTitle.value[0],
          prop: 'img_url',
          fixed: false,
          render(h, scope) {
            return scope.img_url
          }
        },
        {
          label: testTitle.value[1],
          prop: 'new_item_title',
          fixed: false,
          render(h, scope) {
            return scope.new_item_title
          }
        },
        {
          width: 200,
          label: testTitle.value[2],
          prop: 'category',
          fixed: false,
          render(h, scope) {
            return scope.category
          }
        },
        {
          label: testTitle.value[3],
          prop: 'old_item_title',
          fixed: false,
          render(h, scope) {
            return scope.old_item_title
          }
        },

        {
          width: 80,
          label: testTitle.value[4],
          prop: 'price',
          fixed: false,
          render(h, scope) {
            return scope.price
          }
        },
        {
          width: 80,
          label: testTitle.value[5],
          prop: 'update_date',
          fixed: false,
          render(h, scope) {
            return scope.update_date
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
