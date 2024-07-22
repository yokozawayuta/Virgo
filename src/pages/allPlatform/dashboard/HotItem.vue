<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="doResize" @download="emitDownload">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ $t('$stat_hot_item') }}
        </div>
      </template>
      <template #content>
        <div class="b-flex">
          <div
            v-for="item in tabList"
            :key="item.type"
            :class="[market === item.type ? 'stat-tab-active' : '', 'stat-tab']"
            @click="switchTab(item.type, $event)"
          >
            {{ item.name }}
          </div>
        </div>
        <div>
          <div class="mainBox">
            <HotItemTable :data="tableData" :showType="showType"></HotItemTable>
          </div>
        </div>
      </template>

      <template #btns>
        <div></div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'

import ChartFrame from 'src/components/ChartFrame'

import HotItemTable from './HotItemTable'
export default {
  name: 'HotMaker',
  components: {
    ChartFrame,
    HotItemTable
  },
  props: {
    data: {
      default: []
    },
    searchType: {},
    showType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      market: '',
      tableData: {},
      tabList: []
    })
    if (props.searchType === 'market') {
      const MARKET = ['rakuten', 'yahoo', 'amazon']
      MARKET.forEach((market) => {
        if (props.data.data.maker_data[market]) {
          state.tabList.push({
            name: market.replace(market[0], market[0].toUpperCase()),
            type: market
          })
        }
      })
      if (state.tabList.length > 0) {
        state.market = state.tabList[0].type
      }

      state.tableData = state.tableData = {
        date: props.data.jan_data.date,
        compare_date: props.data.jan_data.compare_date,
        list: props.data.jan_data[state.market].list
      }
    }

    if (props.searchType === 'all') {
      state.tableData = {
        date: props.data.jan_data.date,
        compare_date: props.data.jan_data.compare_date,
        list: props.data.jan_data.list
      }
    }

    const switchTab = function (value) {
      state.market = value
      state.tableData = {
        date: props.data.jan_data.date,
        compare_date: props.data.jan_data.compare_date,
        list: props.data.jan_data[state.market].list
      }
    }

    return {
      ...toRefs(state),
      switchTab
    }
  }
}
</script>
<style scoped lang="scss"></style>
