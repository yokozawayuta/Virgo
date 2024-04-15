<template>
  <div>
    <ChartFrame @download="emitDownload" :collapse="true">
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ $t('$trend_table6') }}
      </template>

      <template #content>
        <NTable :tableName="tableName" :tableData="result">
          <template #empty>
            <div style="color: #000">
              {{ $t('$scale_table9') }}
            </div>
          </template>
        </NTable>
      </template>

      <template
        #btns
        v-if="$store.getters['example/getAllAuth']('Download') && showDlall"
      >
        <NButton
          colorType="white"
          class="btn"
          @click.stop="emitDownload('xls_all')"
          v-if="getAllAuth('Download')"
        >
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS ALL
        </NButton>

        <NButton
          colorType="white"
          class="btn"
          @click.stop="emitDownload('xls')"
        >
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS DL
        </NButton>

        <NButton
          colorType="white"
          class="btn"
          @click.stop="emitDownload('csv')"
        >
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          CSV DL
        </NButton>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, nextTick } from 'vue'
import { useStore } from 'vuex'

import { cloneDeep } from 'lodash'

import { $t } from 'src/boot/i18n'
import { numFormat, getShare } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NButton from 'src/components/NButton'
import NTable from 'src/components/NTable'
import Tooltip from 'src/components/Tooltip'
export default {
  name: 'Table1',
  components: {
    ChartFrame,
    NTable,
    NButton
  },
  props: {
    data: {},
    showType: {},
    isTg: {},
    title: {},
    market: {},
    isEnt: {},
    showDlall: { default: false }
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: []
    })

    function geneData() {
      const dataTmp = cloneDeep(props.data.list)
      if (dataTmp.length === 0) {
        return
      }
      dataTmp.forEach((item, index) => {
        const dataObj = {
          title: item.title,
          [props.showType]:
            props.showType === 'sales'
              ? numFormat(item[props.showType] / 1000)
              : numFormat(item[props.showType]),
          [props.showType + '_share']: getShare(
            item[props.showType + '_share'],
            '-'
          )
        }
        state.result.push(dataObj)
      })
    }

    nextTick(() => {
      state.tableName = [
        {
          label:
            props.showType === 'sales'
              ? props.title === 'all'
                ? $t('$scale_table7')
                : $t('$scale_table2')
              : props.title === 'all'
              ? $t('$scale_table8')
              : $t('$scale_table3'),
          children: [
            {
              label: props.isTg ? $t('$trend_table12') : $t('$trend_table7'),
              width: 'auto',
              minWidth: '40%',
              prop: 'title',
              render(h, row) {
                return <div style="font-weight:700">{row.title}</div>
              }
            },
            {
              label: '',
              minWidth: '30%',
              align: 'right',
              headerRender() {
                if (props.market === 'rakuten') {
                  if (props.showType === 'sales') {
                    return (
                      <div>
                        {$t('$hotShop_table14')}
                        <Tooltip msg={$t('$scale_table4')}></Tooltip>
                      </div>
                    )
                  } else {
                    if(props.isEnt) {
                      return (
                        <div>
                          {$t('$trend_table11')}
                        </div>
                      )
                    } else {
                      return (
                        <div>
                          {$t('$trend_table8')}
                          <Tooltip msg={$t('$scale_table5')}></Tooltip>
                        </div>
                      )
                    }
                  }
                } else {
                  if (props.showType === 'sales') {
                    return <div>{$t('$hotShop_table14')}</div>
                  } else {
                    return <div>{$t('$trend_table8')}</div>
                  }
                }
              },
              fitColumn: true,
              prop: props.showType
            },
            {
              label: '',
              minWidth: '30%',
              align: 'right',
              headerRender() {
                if (props.market === 'rakuten') {
                  return (
                    <div>
                      {$t('$trend_table3')}
                      <Tooltip msg={$t('$scale_table6')}></Tooltip>
                    </div>
                  )
                } else {
                  return <div>{$t('$trend_table3')}</div>
                }
              },
              fitColumn: true,
              prop: props.showType + '_share'
            }
          ]
        }
      ]
      if (props.isTg) {
        state.tableName[0].label = props.showType !== 'sales' && props.isEnt ? $t('$maker9') : $t('$maker2')
      }
      geneData()
    })
    function emitDownload(type) {
      emit('download', type)
    }

    const store = useStore()
    const getAllAuth = (auth) => {
      return store.getters['example/getAllAuth'](auth)
    }

    return {
      ...toRefs(state),
      emitDownload,
      getAllAuth
    }
  }
}
</script>
<style scoped lang="scss">
.btn {
  margin-right: 8px;
}
</style>
