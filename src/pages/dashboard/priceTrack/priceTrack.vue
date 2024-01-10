<template>
  <div class="chart-table">
    <div class="chart-table-title">
      <span>
        {{ $t('$dashboard_date') }}:
        <span>{{ $t('$shop_last_month') }}</span>
      </span>
      <span>
        {{ $t('$market') }}:
        <span>{{ market.replace(market[0], market[0].toUpperCase()) }}</span>
      </span>
    </div>
    <div class="chart-table-content">
      <div class="table-content table-content1" v-loading2="loading">
        <NTable
          border
          :tableName="tableName"
          :tableData="tableData"
          class="max-table"
          :cancelSticky="true"
          :cancelStickyScroller="true"
        >
          <template #empty>
            <span>{{ $t('$dashboard_noData') }}</span>
          </template>
        </NTable>
      </div>
      <div
        :class="
          emptyReport ? 'dashboard-more' : 'dashboard-more shop-hover-underline'
        "
        @click="emptyReport ? '' : goToItemTrack()"
      >
        {{ $t('$dashboard_more') }}
      </div>
    </div>
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'

import { cloneDeep } from 'lodash'

import imgURL from 'src/assets/img/sample_img_4@1x.png'
import { $t } from 'src/boot/i18n'
import { numFormat } from 'src/util'

import NTable from 'src/components/NTable.vue'
import Tooltip from 'src/components/Tooltip'

export default {
  components: { NTable },
  props: ['data', 'emptyReport'],
  setup(prop, { emit }) {
    const state = reactive({
      tableData: [],
      tableName: [],
      market: 'rakuten'
    })
    state.tableData = cloneDeep(prop.data.list)
    state.market = cloneDeep(prop?.data?.info?.market || 'rakuten')
    state.tableName = [
      {
        label: $t('$shopName'),
        prop: 'shop_title',
        width: '180',
        render(h, scope) {
          if (prop.emptyReport) {
            return <span>{scope.shop_title}</span>
          } else {
            return (
              <div class="table-title">
                <a target="_blank" href={scope.shop_url}>
                  {scope.shop_title}
                </a>
              </div>
            )
          }
        }
      },
      {
        label: $t('$itemImg'),
        prop: 'item_image',
        width: '70',
        render(h, scope) {
          return h(
            <img
              src={prop.emptyReport ? imgURL : scope.item_image}
              height="60"
              width="60"
            />
          )
        }
      },
      {
        label: $t('$itemName'),
        prop: 'item_title',
        minWidth: '180',
        render(h, scope) {
          if (prop.emptyReport) {
            return <span>{scope.item_title}</span>
          } else {
            return (
              <div class="table-title">
                <a target="_blank" href={scope.item_url}>
                  {scope.item_title}
                </a>
              </div>
            )
          }
        }
      },
      {
        label: $t('$category'),
        prop: 'category',
        minWidth: '120',
        render(h, scope) {
          if (scope?.category) {
            return h(
              <div class="category">
                {Object.keys(scope?.category).map((item, index) => (
                  <span>
                    {index > 0 ? <span class="red">»</span> : ''}
                    <span>{scope?.category[item]}</span>
                  </span>
                ))}
              </div>
            )
          }
        }
      },
      {
        label: $t('$dashboard_price_change'),
        width: '140',
        render(h, scope) {
          return h(
            <div class="title-change">
              <span>
                <span class="blue">{$t('$dashboard_new')}:</span>
                {numFormat(scope.after_price)}
                <i
                  class={
                    scope.after_price * 1 > scope.pre_price * 1
                      ? 'fa fa-2x fa-arrow-up up-icon'
                      : 'fa fa-2x fa-arrow-down down-icon'
                  }
                ></i>
              </span>
              <span>
                <span class="black">{$t('$dashboard_old')}:</span>
                {numFormat(scope.pre_price)}
              </span>
            </div>
          )
        }
      },
      {
        label: $t('$AdjustDate'),
        headerRender(h, scope) {
          return (
            <div>
              <span>{$t('$AdjustDate')}</span>
              <Tooltip msg="価格が変更された日"></Tooltip>
            </div>
          )
        },
        prop: 'update_date',
        width: '120'
      }
    ]
    function goToItemTrack() {
      window.open(
        `${process.env.BASEURL}/v/dashboard/trackTitlePrice?Cpage=${state.market}&track_type=price&more=1`
      )
    }
    return {
      ...toRefs(state),
      goToItemTrack
    }
  }
}
</script>
