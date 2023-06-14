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
      <div class="table-content" v-loading="loading">
        <NTable border :tableName="tableName" :tableData="tableData">
          <template #empty>
            <span>{{ $t('$dashboard_noData') }}</span>
          </template>
        </NTable>
      </div>
      <div class="dashboard-more" @click="!isAdd ? '' : goToItemTrack()">
        {{ $t('$dashboard_more') }}
      </div>
    </div>
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'

import { cloneDeep } from 'lodash'

import { $t } from 'src/boot/i18n'

import NTable from 'src/components/NTable.vue'

export default {
  components: { NTable },
  props: ['data', 'isAdd'],
  setup(prop, { emit }) {
    const state = reactive({
      tableData: [],
      tableName: [],
      market: 'rakuten',
      showPagination: true
    })
    if (!prop.isAdd) {
      state.tableData = cloneDeep(prop?.data?.list || [])
      state.market = cloneDeep(prop?.data?.info?.market || 'Rakuten')
      state.showPagination = true
    } else {
      state.tableData = [
        {
          shop_title: 'shoptitle1',
          item_title: 'title1',
          item_image: '~assets/img/sample_img_4@1x.png',
          category: [
            { cid_path: 'lv1name' },
            { cid_path: 'lv2name' },
            { cid_path: 'lv3name' }
          ],
          pre_price: 1000,
          after_price: 2000,
          update_date: '2021-02-01'
        },
        {
          shop_title: 'shoptitle2',
          item_title: 'title2',
          item_image: 'src/assets/img/tile_footer.png',
          category: [
            { cid_path: 'lv1name' },
            { cid_path: 'lv2name' },
            { cid_path: 'lv3name' }
          ],
          pre_price: 1000,
          after_price: 2000,
          update_date: '2021-02-01'
        },
        {
          shop_title: 'shoptitle3',
          item_title: 'title3',
          item_image: 'src/assets/img/tile_footer.png',
          category: [
            { cid_path: 'lv1name' },
            { cid_path: 'lv2name' },
            { cid_path: 'lv3name' }
          ],
          pre_price: 1000,
          after_price: 2000,
          update_date: '2021-02-01'
        },
        {
          shop_title: 'shoptitle4',
          item_title: 'title4',
          item_image: 'src/assets/img/tile_footer.png',
          category: [
            { cid_path: 'lv1name' },
            { cid_path: 'lv2name' },
            { cid_path: 'lv3name' }
          ],
          pre_price: 1000,
          after_price: 2000,
          update_date: '2021-02-01'
        },
        {
          shop_title: 'shoptitle5',
          item_title: 'title5',
          item_image: 'src/assets/img/tile_footer.png',
          category: [
            { cid_path: 'lv1name' },
            { cid_path: 'lv2name' },
            { cid_path: 'lv3name' }
          ],
          pre_price: 1000,
          after_price: 2000,
          update_date: '2021-02-01'
        }
      ]
      state.showPagination = true
    }
    state.tableName = [
      {
        label: $t('$shopName'),
        prop: 'shop_title',
        minWidth: '140'
      },
      {
        label: $t('$itemImg'),
        prop: 'item_image',
        width: '70',
        render(h, scope) {
          return h(<img src={scope.item_image} height="60" width="60" />)
        }
      },
      {
        label: $t('$itemName'),
        prop: 'item_title',
        minWidth: '140'
      },
      {
        label: $t('$category'),
        prop: 'category',
        minWidth: '140',
        render(h, scope) {
          return h(
            <div class="category">
              {scope?.category?.map((item, index) => (
                <span>
                  {' '}
                  {index > 0 ? <span style="color:#FF8000">»</span> : ''}{' '}
                  {item.cid_path}
                </span>
              ))}
            </div>
          )
        }
      },
      {
        label: $t('$dashboard_price_change'),
        minWidth: '140',
        render(h, scope) {
          return h(
            <div class="title-change">
              <span>
                <span class="blue">{$t('$dashboard_new')}:</span>
                {scope.after_price}
                <i
                  class={
                    scope.after_price > scope.pre_price
                      ? 'fa fa-2x fa-arrow-up up-icon'
                      : 'fa fa-2x fa-arrow-down down-icon'
                  }
                ></i>
              </span>
              <span>
                <span class="black">{$t('$dashboard_old')}:</span>
                {scope.pre_price}
              </span>
            </div>
          )
        }
      },
      {
        label: $t('$AdjustDate'),
        prop: 'update_date',
        minWidth: '100'
      }
    ]
    function goToItemTrack() {
      window.open(
        `${process.env.BASEURL}/v/shop?Cpage=${state.market}&type=price&more=1`
      )
    }
    return {
      ...toRefs(state),
      goToItemTrack
    }
  }
}
</script>
