<template>
  <div id="item-list-container" v-loading="loading">
    <ul
      id="item-list-ul"
      class="no-left item-list-ul"
      v-for="item in tableData"
      :key="item.unique_item_code"
    >
      <li class="item-list-li">
        <div class="item-rank-container">
          <i
            :class="[
              'fa',
              'icon-background',
              item['rank'] <= 3 ? 'fa-trophy' : 'fa-circle'
            ]"
            :style="{
              color: item['rank'] <= 3 ? iconColors[item['rank']] : defaultColor
            }"
          ></i>
          <span
            class="item-info-rank-number <?=item['rank']<1000?'':'item-info-rank-number-lg'?>"
          >
            {{ item.rank }}
          </span>
          <i
            :class="[
              'fa',
              'fa-trend',
              'text-bold',
              'icon-trend',
              rankClass[item['last_rank']]
            ]"
          ></i>
        </div>

        <div class="item-img-container">
          <a class="info-link" href="javascript:void(0);" target="_blank">
            <img :src="item['img']" />
          </a>
        </div>

        <div class="item-info-container">
          <div class="item-info item-info-shop item-info-platform">
            <span>
              <i class="fa fa-shopping-bag"></i>
              {{ item['shop_title'] }} |
              <i :class="platFormIcons[item['market']]">
                {{ platFormNames[item['market']] }}
              </i>
              | {{ item['cid_name'] }}
            </span>
          </div>
          <div class="item-info item-info-name">
            <span>
              <i class="fa fa-quote-left"></i>
              <a target="_blank" class="ec-link" :href="item['item_url']">
                &nbsp;{{ item['item_title'] }}
              </a>
            </span>
          </div>
          <div class="item-info item-info-price">
            <span class="text-danger">
              <span class="text-lg">
                {{ item['price'] == 0 ? '--' : numFormat(item['price']) }}
              </span>
              円
            </span>
            <!-- 查看商品价格详情 没有单价不提供销售额查看-->

            <template
              v-if="item['price'] > 0 && getAllAuthPro('ShareSalesVisible')"
            >
              <button
                v-if="item.sales_show_type * 1 === 0"
                class="btn btn-primary btn-ec btn-sm overflow-hidden hover-lighting"
              >
                <i class="fas fa-yen-sign"></i>
                売上を見る
              </button>

              <div
                v-else
                class="btn-ec-div btn-sm overflow-hidden hover-lighting"
              >
                <span class="">
                  <i class="fas fa-yen-sign"></i>
                  売上：
                  {{ numFormat(item['sales_total']) }}
                  千円
                </span>
              </div>
            </template>
          </div>
          <div class="item-info item-info-judge-level">
            <span style="color: #dcb400">
              <i
                class="fas fa-star"
                v-for="item2 in item.rateAll"
                :key="item2"
              ></i>

              <i class="fas fa-star-half-alt" v-if="item.rateHalf"></i>

              <template v-if="item.rateEmpty">
                <i
                  class="far fa-star"
                  v-for="item2 in item.rateEmpty"
                  :key="item2"
                ></i>
              </template>
            </span>
            <span class="text-danger">
              <span class="text-lg">{{ item['review_rate'] }}</span>
              点
            </span>
          </div>
        </div>
      </li>
    </ul>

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
  </div>
</template>
<script>
// import store from 'src/store/index.js'
import { getIndexData } from 'src/api/rank.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { numFormat } from 'src/util/numFormat.js'
export default {
  name: 'Index',
  props: {
    condition: {}
  },
  setup(props) {
    const data = [
      {
        unique_item_code: '1#:bbb#:aaa',
        item_title: 'asdasdsasd',
        item_image: 'img.url',
        item_url: 'https://item.rakuten.co.jp/bbb/aaa',
        shop_title: '店铺bbb',
        price: 1231,
        review_num: 13123,
        review_rate: 0,
        cid_path: '1#0@1#10000@',
        cid_name: '类目',
        rank: 2,
        last_rank: 'stay', // new down up stay,
        market: 'rakuten',
        sales_show_type: 1,
        sales_total: 122315
      },
      {
        unique_item_code: '1#:bbb#:aaa',
        item_title: 'asdasdsasd',
        item_image: 'img.url',
        item_url: 'https://item.rakuten.co.jp/bbb/aaa',
        shop_title: '店铺bbb',
        price: 1231,
        review_num: 13123,
        review_rate: 1.3,
        cid_path: '1#0@1#10000@',
        cid_name: '类目',
        rank: 2,
        last_rank: 'new', // new down up stay,
        market: 'yahoo',
        sales_show_type: 0
      },
      {
        unique_item_code: '1#:bbb#:aaa',
        item_title: 'asdasdsasd',
        item_image: 'img.url',
        item_url: 'https://item.rakuten.co.jp/bbb/aaa',
        shop_title: '店铺bbb',
        price: 1231,
        review_num: 13123,
        review_rate: 2.3,
        cid_path: '1#0@1#10000@',
        cid_name: '类目',
        rank: 2,
        last_rank: 'down', // new down up stay,
        market: 'amazon',
        sales_show_type: 0
      },
      {
        unique_item_code: '1#:bbb#:aaa',
        item_title: 'asdasdsasd',
        item_image: 'img.url',
        item_url: 'https://item.rakuten.co.jp/bbb/aaa',
        shop_title: '店铺bbb',
        price: 1231,
        review_num: 13123,
        review_rate: 3.3,
        cid_path: '1#0@1#10000@',
        cid_name: '类目',
        rank: 2,
        last_rank: 'up', // new down up stay,
        market: 'rakuten',
        sales_show_type: 0
      },
      {
        unique_item_code: '1#:bbb#:aaa',
        item_title: 'asdasdsasd',
        item_image: 'img.url',
        item_url: 'https://item.rakuten.co.jp/bbb/aaa',
        shop_title: '店铺bbb',
        price: 1231,
        review_num: 13123,
        review_rate: 4.3,
        cid_path: '1#0@1#10000@',
        cid_name: '类目',
        rank: 2,
        last_rank: 'up', // new down up stay,
        market: 'rakuten',
        sales_show_type: 0
      },
      {
        unique_item_code: '1#:bbb#:aaa',
        item_title: 'asdasdsasd',
        item_image: 'img.url',
        item_url: 'https://item.rakuten.co.jp/bbb/aaa',
        shop_title: '店铺bbb',
        price: 1231,
        review_num: 13123,
        review_rate: 5,
        cid_path: '1#0@1#10000@',
        cid_name: '类目',
        rank: 2,
        last_rank: 'up', // new down up stay,
        market: 'rakuten',
        sales_show_type: 0
      }
    ]

    const iconColors = ['#DCB400', '#8b8b8b', '#D26400']
    const defaultColor = '#ccc'
    const rankClass = {
      stay: 'fa-trend-stay',
      new: 'fa-trend-new',
      up: 'fa-trend-up text-green',
      down: 'fa-trend-down text-red'
    }

    const platFormIcons = {
      rakuten: 'fa text-rakuten text-bold',
      yahoo: 'fa text-yahoo text-bold',
      amazon: 'fa text-amazon text-bold'
    } // rakuten,yahoo,amazon图标代码
    const platFormNames = {
      rakuten: 'Rakuten',
      yahoo: 'Yahoo',
      amazon: 'Amazon'
    }

    function getAllAuthPro(auth) {
      return true
    }
    function calcRate(num) {
      return Math.floor(num)
    }

    function formatData(data) {
      data.forEach((item) => {
        item.rateAll = calcRate(item.review_rate)
        item.rateHalf = item.review_rate % 1 !== 0
        item.rateEmpty = calcRate(5 - item.review_rate)
      })
    }
    formatData()

    const {
      loading,
      curPage,
      pageSize,
      result: tableData,
      totalNum
    } = useMixPagination({
      step: 10,
      apiFunc: getIndexData,
      params: props.condition,
      resultFunc: formatData
    })
    return {
      data,
      iconColors,
      defaultColor,
      rankClass,
      platFormIcons,
      platFormNames,
      numFormat,
      getAllAuthPro,
      calcRate,
      curPage,
      pageSize,
      totalNum,
      tableData,
      loading
    }
  }
}
</script>
<style lang="scss" scoped>
/* 商品列表 */
ul.item-list-ul {
  list-style: none;
  border-bottom: 1px solid #eee;
}

ul.item-list-ul li.item-list-li {
  display: flex;
  transition: all 0.5s;
  padding: 5px;
}
ul.item-list-ul li.item-list-li:hover {
  background: whitesmoke;
}

ul.item-list-ul li.item-list-li div.item-rank-container {
  width: 100px;
  display: flex;
  flex-wrap: wrap;
  position: relative;
}
ul.item-list-ul li.item-list-li div.item-rank-container i.icon-background {
  width: 100px;
  height: 100px;
  font-size: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
}
ul.item-list-ul
  li.item-list-li
  div.item-rank-container
  span.item-info-rank-number {
  height: auto;
  width: 100%;
  font-size: 25px;
  position: absolute;
  text-align: center;
  top: 25px;
  color: white;
  left: 0;
}
ul.item-list-ul
  li.item-list-li
  div.item-rank-container
  i.fa-circle
  + span.item-info-rank-number {
  top: 33px;
}
ul.item-list-ul
  li.item-list-li
  div.item-rank-container
  i.fa-circle
  + span.item-info-rank-number.item-info-rank-number-lg {
  top: 39px;
  font-weight: bold;
  font-size: 18px;
}
ul.item-list-ul li.item-list-li div.item-rank-container i.icon-trend {
  height: auto;
  width: 100%;
  text-align: center;
  font-size: 20px;
  position: absolute;
  top: 90px;
  left: 0px;
  opacity: 0.8;
}
ul.item-list-ul li.item-list-li div.item-img-container {
  width: 165px;
  height: 165px;
  border: 1px solid #eee;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
div.item-img-container {
  background-image: url('src/assets/img/Picture-Folder.svg');
  background-size: 35px;
  background-repeat: no-repeat;
  background-position: center;
}
div.item-img-container > a {
  width: 165px;
  height: 165px;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
div.item-img-container > a.info-link::before {
  font-family: 'MyFont';
  content: '\f0c1';
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  font-size: 30px;
  opacity: 0;
  transform: scale(0.5);
  color: white;
  background: #08a0e3;
  transition: transform 0.3s, opacity 0.3s;
  border-radius: 100%;
}
body.is-ie div.item-img-container > a.info-link::before {
  top: calc(50% - 30px);
  left: calc(50% - 30px);
}
li.item-list-li:hover div.item-img-container > a.info-link::before {
  opacity: 0.7;
  transform: scale(1);
}
li.item-list-li div.item-img-container:hover > a.info-link::before {
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif !important;
  content: ' \5546\54c1\8a73\7d30 ' !important;
  font-size: 15px !important;
  padding: 15px;
  white-space: normal;
  font-weight: 200;
  opacity: 0.8;
}
ul.item-list-ul li.item-list-li div.item-img-container:hover {
  opacity: 0.8;
}
ul.item-list-ul li.item-list-li div.item-img-container img {
  width: 160px;
}
ul.item-list-ul li.item-list-li div.item-info-container {
  padding-left: 10px;
}
ul.item-list-ul li.item-list-li div.item-info-container button.btn-sm {
  padding: 3px 5px;
}
div.item-info {
  margin-bottom: 5px;
  display: flex;
  align-items: center;
}
div.item-info-price {
  flex-wrap: wrap;
}
div.item-info-price > span,
div.item-info-price > button {
  margin-top: 5px;
}
div.item-info > span {
  margin-right: 20px;
  cursor: default;
}

span.seg-span {
  display: inline-flex;
  width: 100%;
  min-height: 2px;
  align-items: center;
  color: #ccc;
  justify-content: center;
  margin-bottom: 10px;
}
span.seg-span::before,
span.seg-span::after {
  content: '';
  display: inline-block;
  height: 1px;
  width: 50%;
}
span.seg-span::before {
  background: linear-gradient(to right, rgba(0, 0, 0, 0), #e0e0e0);
}
span.seg-span::after {
  background: linear-gradient(to right, #e0e0e0, rgba(0, 0, 0, 0));
}
span.seg-span.short-seg::before,
span.seg-span.short-seg::after {
  width: 5em;
}
i.fa-trend {
  position: relative;
}
i.fa-trend-stay::before,
i.fa-trend-new::before {
  content: 'STAY';
  display: block;
  font-size: 12px;
}
i.fa-trend-new::before {
  content: 'NEW';
  color: #0d54ac;
}

i.fa-trend-stay::after,
i.fa-trend-new::after {
  content: '';
  width: 24px;
  display: block;
  height: 2px;
  background: #777;
  left: calc(50% - 12px);
  position: absolute;
  top: 14px;
}
i.fa-trend-new::after {
  background: #0d54ac;
}
i.fa-trend-up::before {
  content: '\f0de';
  display: block;
  font-size: 16px;
  height: 10px;
}
i.fa-trend-up::after {
  content: 'UP';
  display: block;
  font-size: 12px;
}
i.fa-trend-down::before {
  content: '\f0dd';
  display: block;
  font-size: 16px;
}
i.fa-trend-down::after {
  content: 'DOWN';
  display: block;
  font-size: 12px;
}
i.fa.fa-rakuten::before {
  content: 'R';
  background: #bf1300;
  display: inline-flex;
  width: 1.5em;
  height: 1.5em;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: white;
  border-radius: 100%;
}

.hover-lighting {
  position: relative;
  overflow: hidden;
}
.hover-lighting::after {
  content: '';
  height: calc(100% + 4px);
  width: 1em;
  transform: skew(45deg);
  background-color: rgba(255, 255, 255, 0.5);
  display: block;
  position: absolute;
  top: -2px;
  left: -3em;
}
.hover-lighting:hover::after {
  transition: left 0.6s;
  left: calc(100% + 3em);
}
.btn-ec {
  background-color: #08a0e3;
}
.btn-ec-div {
  cursor: text !important;
  opacity: 1;

  border-color: #08a0e3 !important;
  color: #08a0e3 !important;
  background-color: transparent;
  user-select: all;
  margin-top: 5px;
}

.btn-ec:hover {
  background-color: #2fafe6;
}
.btn-ec:active {
  box-shadow: inset 0 3px 5px rgba(0, 0, 0, 0.5) !important;
}
.btn-sm {
  padding: 3px 5px;
  color: #fff;
  font-size: 12px !important;
  border-top-left-radius: 1.5em !important;
  border-bottom-left-radius: 1.5em !important;
  border-top-right-radius: 1.5em !important;
  border-bottom-right-radius: 1.5em !important;
  border: 1px solid #ccc;
}

/* 商品列表 */

.text-red {
  color: #a94441;
}
.text-green {
  color: #00ac03;
}
.text-danger {
  color: #a94442;
}
.text-lg {
  font-size: 16px;
}
.ec-link {
  cursor: pointer;
  color: #0d54ac;
  word-break: break-all;
}
.ec-link:hover {
  text-decoration: underline;
}
.text-yahoo {
  color: #431997;
}
.text-rakuten {
  color: #bf1300;
}
.text-amazon {
  color: #fc9d25;
}
</style>
