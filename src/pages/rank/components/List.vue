<template>
  <div id="item-list-container" v-loading="loading">
    <template v-if="result?.length > 0">
      <ul id="item-list-ul" class="no-left item-list-ul">
        <li class="item-list-li" :key="item" v-for="item in result">
          <div class="item-rank-container" v-if="type === 'index'">
            <i
              :class="[
                'fa',
                'icon-background',
                item['rank'] <= 3 ? 'fa-trophy' : 'fa-circle'
              ]"
              :style="{
                color:
                  item['rank'] <= 3
                    ? iconColors[item['rank'] - 1]
                    : defaultColor
              }"
            ></i>
            <span
              :class="[
                'item-info-rank-number',
                item['rank'] < 1000 ? '' : 'item-info-rank-number-lg'
              ]"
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
            <a
              class="info-link b-pointer b-img-center"
              @click="jumpToDetail(item.unique_item_code, item.cid_path)"
              v-if="type !== 'detail'"
            >
              <img :src="item['item_image']" />
            </a>
            <span
              class="info-link b-pointer b-img-center"
              style="width: 160px"
              v-else
            >
              <img :src="item['item_image']" />
            </span>
          </div>

          <div class="item-info-container">
            <div class="item-info item-info-shop item-info-platform">
              <span>
                <i class="fa fa-shopping-bag"></i>
                <a target="_blank" class="ec-link" :href="item['shop_url']">
                  &nbsp;{{ item['shop_title'] }}
                </a>
                |
                <i :class="platFormIcons[item['market']]">
                  {{ platFormNames[item['market']] }}
                </i>
                <span v-if="type === 'index'">| {{ item['cid_name'] }}</span>
                <span v-if="type === 'detail'">
                  |
                  <a
                    v-for="(cate, index) in item.category"
                    :key="cate.cid_path"
                    class="b-pointer b-hover-underline"
                    @click="jumpToIndex(cate.cid_path)"
                  >
                    {{ cate.cid_name }}
                    <span v-if="index !== item.category.length - 1">></span>
                  </a>
                </span>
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

              <template v-if="item['price'] > 0 && false">
                <button
                  v-if="item.sales_show_type * 1 === 0"
                  class="btn btn-primary btn-ec btn-sm overflow-hidden hover-lighting b-pointer"
                  @click="showDialog(item)"
                >
                  <i class="fas fa-yen-sign"></i>
                  {{ $t('$viewSales') }}
                </button>

                <div
                  v-else
                  class="btn-ec-div btn-sm overflow-hidden hover-lighting"
                >
                  <span class="">
                    <i class="fas fa-yen-sign"></i>
                    {{ $t('$sales') }}:
                    {{ numFormat(item['sales_total'] / 1000) }}
                    {{ $t('$thousandYen') }}
                  </span>
                </div>
              </template>
            </div>
            <div class="item-info item-info-judge-level star">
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

              <span v-if="type === 'detail'">
                / {{ numFormat(item.review_num) }}件
              </span>
            </div>
            <template v-if="type === 'search' || type === 'detail'">
              <div class="tit">
                <i class="fa fa-calendar"></i>
                {{ $t('$latestRankingInfo') }}({{ item.early_date }})
              </div>
            </template>
            <template v-if="type === 'search'">
              <div
                class="rank b-flex"
                v-for="item2 in item.rank"
                :key="item2.cid_path"
              >
                <p class="flex-inline flex-center">
                  <i class="fa fa-trophy" style="color: #dcb400"></i>
                  <font>
                    &nbsp;
                    <a class="ec-link" @click="jumpToIndex(item2.cid_path)">
                      {{ item2.cid_name }}:
                    </a>
                    {{ item2.rank }}位
                  </font>
                </p>
              </div>
            </template>
          </div>
        </li>
        <span class="seg-span"></span>
      </ul>
    </template>
    <div v-else-if="noCondition" class="b-flex b-justify-center">
      {{ $t('$enterKeyword') }}
    </div>
    <div v-else-if="!loading" class="b-flex b-justify-center">
      {{ $t('$noResults') }}
    </div>

    <div class="shop-pagination-content" v-if="type !== 'detail'">
      <el-pagination
        background
        layout="prev, pager, next"
        :total="totalNum"
        v-model:current-page="curPage"
        :pageSize="pageSize"
        class="b-justify-end q-mt-md"
        @click="scrollIntoView"
      />
    </div>
  </div>

  <el-dialog-v2
    v-model="isShow"
    title="売上をご覧になりますか？"
    width="600px"
    modal-class="nint-dialog"
    @keyup.enter="setNoticeItems"
  >
    <div style="font-weight: 500 !important">
      <span v-if="count === 0">
        <p
          class="flex-inline flex-center b-flex"
          style="margin-bottom: 0; width: 100%"
        >
          {{ $t('$and') }}
          <span class="text-ec" style="color: #bf1300; font-size: 20px">0</span>
          {{ $t('$viewProduct') }}
        </p>
        <p style="margin-bottom: 0; text-align: right; width: 100%">
          {{ $t('$oneMonth') }}
          <span class="text-ec" style="font-size: 20px">5</span>
          {{ $t('$viewOnlyProducts') }}
        </p>
        <p style="color: #08a0e3; font-size: 14px; margin-bottom: 0">
          {{ $t('$paidVersionBenefits') }}
        </p>
      </span>
      <span v-else>
        <p
          class="flex-inline flex-center b-flex"
          style="margin-bottom: 0; width: 100%"
        >
          {{ $t('$and') }}
          <span class="text-ec" style="color: #08a0e3; font-size: 20px">
            {{ count }}
          </span>
          {{ $t('$viewProduct') }}
        </p>
        <p style="margin-bottom: 0; text-align: right; width: 100%">
          {{ $t('$oneMonth') }}
          <span class="text-ec" style="font-size: 20px">5</span>
          {{ $t('$viewOnlyProducts') }}
        </p>
        <p style="color: #08a0e3; font-size: 14px; margin-bottom: 0">
          {{ $t('$paidVersionBenefits') }}
        </p>
      </span>
    </div>

    <template #footer>
      <span class="">
        <el-button @click="hideDialog">
          {{ $t('$cancel') }}
        </el-button>
        <el-button class="active" @click="viewSales()">
          {{ $t('$confirm') }}
        </el-button>
      </span>
    </template>
  </el-dialog-v2>
</template>
<script>
// import store from '@/store/index.js'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { getSearchCount, getItemSales } from '@/api/rank.js'
import store from '@/store/index.js'
import {
  getRakutenSmallImg2,
  getYahooSmallImg2,
  getAmazonSmallImg2
} from '@/util/getSmallImg.js'
import { useMixPagination } from '@/util/mixPagination.js'
import { numFormat } from '@/util/numFormat.js'
export default {
  name: 'Index',
  props: {
    condition: {},
    api: {},
    type: {
      default: 'index' // index search detail
    }
  },
  setup(props, { emit }) {
    const route = useRoute()
    const router = useRouter()
    const data = []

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

    const getAllAuth = (auth) => {
      return store.getters['example/getAllAuth'](auth)
    }
    function calcRate(num) {
      return Math.floor(num)
    }

    function formatData(data) {
      data.forEach((item) => {
        item.rateAll = calcRate(item.review_rate)
        item.rateHalf = item.review_rate % 1 !== 0
        item.rateEmpty = calcRate(5 - item.review_rate)
        item.market = route.query.Cpage || 'rakuten'

        if (props.condition.market === 'rakuten') {
          item.item_image = getRakutenSmallImg2(item.item_image, '160')
        } else if (props.condition.market === 'yahoo') {
          item.item_image = getYahooSmallImg2(item.item_image, 'j')
        } else {
          item.item_image = getAmazonSmallImg2(item.item_image, '160')
        }
      })
      return data
    }

    const { loading, curPage, pageSize, result, totalNum, queryData, resData } =
      useMixPagination({
        step: props.type === 'index' ? 3 : 50,
        apiFunc: props.api,
        params: props.condition,
        resultFunc: formatData,
        cancelMountedQuery: true
      })

    const isShow = ref(false)
    const count = ref(0)
    const checkedRow = ref(null)
    const showDialog = function (row) {
      checkedRow.value = row
      getSearchCount({ market: route.query.Cpage || 'rakuten' }).then((res) => {
        if (res.data.code === 20000) {
          count.value = res.data.data.count
          isShow.value = true
        }
      })
    }
    const hideDialog = function () {
      isShow.value = false
    }

    const viewSales = function () {
      if (count.value > 0) {
        getItemSales({
          market: route.query.Cpage || 'rakuten',
          unique_item_code: checkedRow.value.unique_item_code
        })
          .then((res) => {
            if (res.data.code === 20000) {
              checkedRow.value.sales_total = res.data.data.sales_total
              checkedRow.value.sales_show_type = 1
              resData.value.list.forEach((item) => {
                if (
                  item.unique_item_code === checkedRow.value.unique_item_code
                ) {
                  item.sales_total = res.data.data.sales_total
                  item.sales_show_type = 1
                }
              })
            }
          })
          .finally(() => {
            isShow.value = false
          })
      } else {
        isShow.value = false
      }
    }

    function jumpToIndex(cid) {
      const routeData = router.resolve({
        name: 'rankIndex',
        query: {
          cid_path: cid,
          Cpage: route.query.Cpage || 'rakuten'
        }
      })

      window.open(routeData.href, '_blank')
    }

    function jumpToDetail(uniqueItemCode, cidPath) {
      if (props.type !== 'detail') {
        const routeData = router.resolve({
          name: 'rankDetail',
          query: {
            ...route.query,
            unique_item_code: uniqueItemCode,
            cid_path: cidPath,
            type: props.type
          }
        })
        window.open(routeData.href, '_blank')
      }
    }

    function scrollIntoView() {
      const element = document.getElementById('item-list-container')
      element.scrollIntoView()
    }

    return {
      data,
      iconColors,
      defaultColor,
      rankClass,
      platFormIcons,
      platFormNames,
      numFormat,
      getAllAuth,
      calcRate,
      curPage,
      pageSize,
      totalNum,
      result,
      loading,
      queryData,
      showDialog,
      isShow,
      hideDialog,
      count,
      viewSales,
      jumpToIndex,
      scrollIntoView,
      jumpToDetail
    }
  }
}
</script>
<style lang="scss" scoped>
/* 商品列表 */
ul.item-list-ul {
  list-style: none;
}

ul.item-list-ul li.item-list-li {
  display: flex;
  padding: 5px;
  transition: all 0.5s;
}

ul.item-list-ul li.item-list-li:hover {
  background: whitesmoke;
}

ul.item-list-ul li.item-list-li div.item-rank-container {
  display: flex;
  flex-wrap: wrap;
  position: relative;
  width: 100px;
}

ul.item-list-ul li.item-list-li div.item-rank-container i.icon-background {
  align-items: center;
  display: flex;
  font-size: 50px;
  height: 100px;
  justify-content: center;
  width: 100px;
}

ul.item-list-ul
  li.item-list-li
  div.item-rank-container
  span.item-info-rank-number {
  color: white;
  font-size: 25px;
  height: auto;
  left: 0;
  position: absolute;
  text-align: center;
  top: 25px;
  width: 100%;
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
  font-size: 18px;
  font-weight: bold;
  top: 39px;
}

ul.item-list-ul li.item-list-li div.item-rank-container i.icon-trend {
  font-size: 20px;
  height: auto;
  left: 0;
  opacity: 0.8;
  position: absolute;
  text-align: center;
  top: 90px;
  width: 100%;
}

div.item-img-container {
  background-image: url('src/assets/img/Picture-Folder.svg');
  background-position: center;
  background-repeat: no-repeat;
  background-size: 35px;
}

ul.item-list-ul li.item-list-li div.item-img-container {
  align-items: center;
  border: 1px solid #eee;
  display: inline-flex;
  height: 165px;
  justify-content: center;
  width: 165px;
}

div.item-img-container > a {
  align-items: center;
  display: inline-flex;
  height: 165px;
  justify-content: center;
  overflow: hidden;
  position: relative;
  width: 165px;
}

div.item-img-container > a.info-link::before {
  align-items: center;
  background: #08a0e3;
  border-radius: 100%;
  color: white;
  content: '\f0c1';
  display: flex;
  font-family: MyFont;
  font-size: 30px;
  height: 60px;
  justify-content: center;
  opacity: 0;
  position: absolute;
  transform: scale(0.5);
  transition: transform 0.3s, opacity 0.3s;
  width: 60px;
}

body.is-ie div.item-img-container > a.info-link::before {
  left: calc(50% - 30px);
  top: calc(50% - 30px);
}

li.item-list-li:hover div.item-img-container > a.info-link::before {
  opacity: 0.7;
  transform: scale(1);
}

li.item-list-li div.item-img-container:hover > a.info-link::before {
  content: ' \5546\54c1\8a73\7d30 ' !important;
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif !important;
  font-size: 15px !important;
  font-weight: 200;
  opacity: 0.8;
  padding: 15px;
  white-space: normal;
}

ul.item-list-ul li.item-list-li div.item-img-container:hover {
  opacity: 0.8;
}

ul.item-list-ul li.item-list-li div.item-img-container img {
  max-height: 160px;
  max-width: 160px;
}

ul.item-list-ul li.item-list-li div.item-info-container {
  padding-left: 10px;
}

ul.item-list-ul li.item-list-li div.item-info-container button.btn-sm {
  padding: 3px 5px;
}

div.item-info {
  align-items: center;
  display: flex;
  margin-bottom: 5px;
}

div.item-info-price {
  flex-wrap: wrap;
}

div.item-info-price > span,
div.item-info-price > button {
  margin-top: 5px;
}

div.item-info > span {
  cursor: default;
  margin-right: 20px;
}

span.seg-span {
  align-items: center;
  color: #ccc;
  display: inline-flex;
  justify-content: center;
  margin-bottom: 10px;
  min-height: 2px;
  width: 100%;
}

span.seg-span::before,
span.seg-span::after {
  content: '';
  display: inline-block;
  height: 1px;
  width: 50%;
}

span.seg-span::before {
  background: linear-gradient(to right, rgb(0 0 0 / 0%), #e0e0e0);
}

span.seg-span::after {
  background: linear-gradient(to right, #e0e0e0, rgb(0 0 0 / 0%));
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
  color: #0d54ac;
  content: 'NEW';
}

i.fa-trend-stay::after,
i.fa-trend-new::after {
  background: #777;
  content: '';
  display: block;
  height: 2px;
  left: calc(50% - 12px);
  position: absolute;
  top: 14px;
  width: 24px;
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
  align-items: center;
  background: #bf1300;
  border-radius: 100%;
  color: white;
  content: 'R';
  display: inline-flex;
  font-size: 12px;
  height: 1.5em;
  justify-content: center;
  width: 1.5em;
}

.hover-lighting {
  overflow: hidden;
  position: relative;
}

.hover-lighting::after {
  background-color: rgba(255 255 255 / 50%);
  content: '';
  display: block;
  height: calc(100% + 4px);
  left: -3em;
  position: absolute;
  top: -2px;
  transform: skew(45deg);
  width: 1em;
}

.hover-lighting:hover::after {
  left: calc(100% + 3em);
  transition: left 0.6s;
}

.btn-ec {
  background-color: #08a0e3;
}

.btn-ec-div {
  background-color: transparent;
  border-color: #08a0e3 !important;
  color: #08a0e3 !important;
  cursor: text !important;
  margin-top: 5px;
  opacity: 1;
  user-select: all;
}

.btn-ec:hover {
  background-color: #2fafe6;
}

.btn-ec:active {
  box-shadow: inset 0 3px 5px rgb(0 0 0 / 50%) !important;
}

.btn-sm {
  border: 1px solid #ccc;
  border-radius: 1.5em !important;
  color: #fff;
  font-size: 12px !important;
  padding: 3px 5px;
}

.star {
  font-size: 12px;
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
  color: #0d54ac;
  cursor: pointer;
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

@font-face {
  font-family: MyFont; /* 给你的自定义WebFont命名 */
  font-style: normal;
  font-weight: normal;
  src: url('src/font/fontawesome-webfont.eot?v=4.7.0');
  src: url('src/font/fontawesome-webfont.eot?#iefix&v=4.7.0')
      format('embedded-opentype'),
    url('src/font/fontawesome-webfont.woff2?v=4.7.0') format('woff2'),
    url('src/font/fontawesome-webfont.woff?v=4.7.0') format('woff'),
    url('src/font/fontawesome-webfont.ttf?v=4.7.0') format('truetype'),
    url('src/font/fontawesome-webfont.svg?v=4.7.0#fontawesomeregular')
      format('svg');
}

.rank {
  background-color: #e6e6e6;
  float: left;
  margin-bottom: 5px;
  margin-right: 20px;
  padding-left: 1.5em;
  padding-right: 1.5em;
  position: relative;
  text-align: center;

  p {
    margin-bottom: 5px;
    margin-top: 5px;
  }
}

.shop-pagination-content {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: flex-end;
  margin: 5px 20px 0 0;
}

.no-left {
  padding-left: 0;
}
</style>
