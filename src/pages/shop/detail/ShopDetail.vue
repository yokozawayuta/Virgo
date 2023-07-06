<template>
  <div class="shop_detail">
    <div class="border">
      <div>
        <span class="title">{{ $t('$shop_detail_21') }}: &nbsp;</span>
        {{ result.shop_title }}
      </div>
      <div>
        <a :href="result.shop_url" target="_blank">{{ result.shop_url }}</a>
      </div>
    </div>
    <div class="border b-flex b-space-between">
      <div>
        <div v-if="['rakuten', 'yahoo'].includes(market)">
          <span class="title">{{ $t('$shop_detail_22') }}: &nbsp;</span>
          {{ result.main_category_title }}
        </div>
        <div>
          <span class="title">{{ $t('$shop_detail_23') }}: &nbsp;</span>
          {{ result.region }}
        </div>
        <div v-if="['rakuten'].includes(market)">
          <span class="title">{{ $t('$shop_detail_29') }}: &nbsp;</span>
          {{ numFormat(result.item_num) }}
        </div>
        <div>
          <span class="title">{{ $t('$shop_detail_24') }}: &nbsp;</span>
          {{ numFormat(result.hot_item_num) }}
        </div>
        <div>
          <span class="title">{{ $t('$shop_detail_25') }} : &nbsp; &nbsp;</span>
          {{ numFormat(result.last_30_sales / 1000) }}
        </div>
      </div>

      <div class="rate_div2">
        <h4>{{ $t('$shop_detail_26') }}</h4>
        <div class="star">
          <div
            class="star-value"
            :style="{ width: (result.review_rate / 5) * 100 + '%' }"
          ></div>
        </div>
        <div class="rate">{{ result.review_rate }}</div>
        <div>
          <span class="title">
            {{ $t('$shop_detail_27') }}: &nbsp; {{ numFormat(result.review_num)
            }}{{ $t('$shop_detail_28') }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { getShopDetail } from 'src/api/shop.js'
import { numFormat } from 'src/util/numFormat.js'
export default {
  name: 'ShopDetail',
  setup() {
    const route = useRoute()
    const state = reactive({
      market: route.query.Cpage || 'rakuten',
      result: {}
    })
    onMounted(() => {
      getShopDetail({
        market: state.market,
        platform_shop_code: decodeURIComponent(route.query?.platform_shop_code)
      }).then((res) => {
        if (res.data.code === 20000) {
          state.result = res.data.data
        }
      })
    })
    return {
      ...toRefs(state),
      numFormat
    }
  }
}
</script>

<style scoped lang="scss">
.shop_detail {
  width: 900px;
  margin-top: 10px;
  margin-left: 5%;
  .title {
    font-weight: bold;
  }
  a {
    &:hover {
      text-decoration: underline;
    }
  }
  .border {
    padding: 5px 30px;

    border: 1px solid #ddd;
    div {
      margin-bottom: 4px;
    }
    &:first-child {
      border-radius: 15px 15px 0 0;
      border-bottom: 0;
    }
    &:nth-child(2) {
      padding: 10px 40px;
    }
    .rate_div {
      height: 240px;
      padding: 10px 40px;
      width: fit-content;
      margin-top: 10px;
      display: flex;
      background: -webkit-linear-gradient(top, #fefefe, #ececec);
      flex-direction: column;
      align-items: center;
      h4 {
        font-weight: bold;
        margin: 25px 0 15px;
        font-size: 18px;
      }
      .rate {
        color: #fe0000;
        font-weight: bold;
        font-size: 18px;
      }
      .star {
        background-image: url(../../../assets/img/star.png);
        background-repeat: no-repeat;
        background-color: transparent;
        height: 27px;
        width: 145px;
        display: block;
        background-position: 0 -29px;
        .star-value {
          background-image: url(../../../assets/img/star.png);
          background-repeat: no-repeat;
          background-color: transparent;
          height: 27px;
          display: block;
        }
      }
    }
    .rate_div2 {
      padding: 0px 40px;
      width: fit-content;
      display: flex;

      flex-direction: column;
      align-items: center;
      h4 {
        font-weight: bold;
        margin: 0;
        font-size: 18px;
      }
      .rate {
        color: #fe0000;
        font-weight: bold;
        font-size: 18px;
      }
      .star {
        background-image: url(../../../assets/img/star.png);
        background-repeat: no-repeat;
        background-color: transparent;
        height: 27px;
        width: 145px;
        display: block;
        background-position: 0 -29px;
        .star-value {
          background-image: url(../../../assets/img/star.png);
          background-repeat: no-repeat;
          background-color: transparent;
          height: 27px;
          display: block;
        }
      }
    }
  }
}
</style>
