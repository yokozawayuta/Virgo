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
import { getHtml } from 'src/util/diff'

import NTable from 'src/components/NTable.vue'
import Tooltip from 'src/components/Tooltip'

import HtmlText from 'src/pages/shop/component/htmlText.vue'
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
        width: '140',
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
        label: $t('$category'),
        prop: 'category',
        width: '200',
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
        label: $t('$dashboard_title_change'),
        align: 'left',
        minWidth: '200',
        headerRender(h, scope) {
          return h(
            <span style="width: 100%;text-align: center">
              {$t('$dashboard_title_change')}
            </span>
          )
        },
        render(h, scope) {
          if (prop.emptyReport) {
            return h(
              <div class="title-change">
                <span>
                  <span class="blue">{$t('$dashboard_new')}:</span>
                  {scope.after_title}
                </span>
                <span>
                  <span class="black">{$t('$dashboard_old')}:</span>
                  {scope.pre_title}
                </span>
              </div>
            )
          } else {
            return h(
              <div class="title-change">
                <span>
                  <span class="blue">{$t('$dashboard_new')}:</span>
                  <HtmlText
                    class="shop-hover-underline "
                    onClick={() => {
                      window.open(scope.item_url, '_blank')
                    }}
                    text={getHtml(scope.pre_title, scope.after_title, 'new')}
                  ></HtmlText>
                </span>
                <span>
                  <span class="black">{$t('$dashboard_old')}:</span>
                  <HtmlText
                    text={getHtml(scope.pre_title, scope.after_title, 'pre')}
                  ></HtmlText>
                </span>
              </div>
            )
          }
        }
      },
      {
        label: $t('$AdjustDate'),
        headerRender(h, scope) {
          return (
            <div>
              <span>{$t('$AdjustDate')}</span>
              <Tooltip msg="商品名が変更された日"></Tooltip>
            </div>
          )
        },
        prop: 'update_date',
        width: '160'
      }
    ]
    function goToItemTrack() {
      window.open(
        `${process.env.BASEURL}/v/dashboard/trackTitlePrice?Cpage=${state.market}&track_type=title&more=1`
      )
    }
    return {
      ...toRefs(state),
      goToItemTrack
    }
  }
}
</script>
