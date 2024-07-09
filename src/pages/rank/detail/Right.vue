<template>
  <div v-loading="loading">
    <label for="" class="header-label no-hover" style="margin-left: 10px">
      <font-awesome-icon :icon="['fas', 'fa-bookmark']" class="q-mr-sm" />
      商品情報
    </label>
    <List
      :condition="{ market: condition.market }"
      :api="getItemInfo"
      ref="listRef"
      type="detail"
    ></List>

    <label for="" class="header-label no-hover" style="margin-left: 10px">
      <font-awesome-icon :icon="['fas', 'fa-trophy']" class="q-mr-sm" />
      ランキング履歴
    </label>
    <Chart :data="data" v-if="Object.keys(data).length > 0"></Chart>
    <!-- 排名变化列表 -->
    <div
      id="item-rank-list-container"
      style="margin-top: 20px"
      v-if="Object.keys(data).length > 0"
    >
      <ul
        id="item-info-ul"
        class="no-left item-list-ul no-border-bottom"
        style=" background: white; padding-left: 0;position: relative"
      >
        <li class="item-list-li b-flex" style="padding: 0">
          <div class="item-img-container">
            <a class="b-img-center">
              <img :src="data.item_infos.item_image" />
            </a>
          </div>
          <!-- 按日期快速检索 -->
          <div
            :class="['input-group', active ? 'active' : '']"
            id="searchRankGroup"
          >
            <label for="search-rank-input" class="inline-addon text-muted">
              <i class="fa fa-search"></i>
            </label>
            <select
              id="search-rank-input"
              placeholder="日付による問い合わせ"
              class="control-input circle-border form-control"
              style=" border: unset;height: 34px"
              autocomplete="off"
              name=""
              @change="jumpToAnchor($event, val)"
              @blur="changeActive(false)"
              @focus="changeActive(true)"
            >
              <option value="">日付を指定</option>
              <option
                :value="item['date']"
                v-for="item in rankList"
                :key="item.date"
              >
                {{ item['date'] }}
              </option>
            </select>
          </div>
          <div class="item-info-container">
            <ul class="item-rank-ul no-style" id="item-rank-ul">
              <span class="seg-span"></span>
              <li
                class="item-rank-li item-list-li"
                v-for="item in rankList"
                :key="item.date"
                :id="item.date"
              >
                <div class="item-rank-info-date item-rank-info text-bold">
                  {{ item['date'] }}
                </div>
                <div class="item-rank-info item-rank-info-category">
                  <span
                    class="flex-center flex-inline"
                    v-for="rank in item.formatRank"
                    :key="rank.title"
                  >
                    <i class="fa fa-trophy" style="color: #dcb400"></i>
                    {{ rank.title }}
                    ：
                    {{ rank.rank }}
                    位
                  </span>
                </div>
              </li>
            </ul>
          </div>
        </li>
      </ul>
    </div>
    <!-- 排名变化列表 END-->

    <!-- 商品标签 -->
    <label for="" class="header-label no-hover" style="margin-left: 10px">
      <font-awesome-icon :icon="['fas', 'fa-tags']" class="q-mr-sm" />
      商品のタグ
    </label>
    <div class="hotSearch" id="hotTagsItem">
      <div>
        <a class="myTags" v-for="tag in data.item_keywords" :key="tag">
          {{ tag }}
        </a>
      </div>
    </div>
    <!-- 商品标签 END -->

    <!-- 同类商品列表 -->
    <div
      class=""
      style="margin-bottom: 10px"
      v-if="topTenSimilar?.list?.length > 0"
    >
      <label
        style="margin-left: 10px; margin-right: 10px"
        class="header-label no-hover"
      >
        <q-icon
          name="fas fa-list-ol"
          class="q-mr-sm"
          style="font-size: 18px"
        ></q-icon>
        {{ topTenSimilar['cid_name'] }}ランキング
      </label>
      <a
        class="btn btn-ec-div btn-primary hover-lighting circle-border btn-sm btn-hollow b-pointer"
        @click="jumpToIndex(condition.cid_path)"
      >
        {{ topTenSimilar['cid_name'] }}ランキング一覧

        <font-awesome-icon :icon="['fas', 'fa-chevron-right']" />
      </a>
    </div>
    <div class="item-similar-list-container">
      <ul class="item-similar-ul no-style" style="padding: 5px">
        <li
          class="item-list-li"
          v-for="item in topTenSimilar.list"
          :key="item.unique_item_code"
        >
          <div class="item-img-container b-img-center">
            <a
              class="info-link"
              target="_blank"
              @click="jumpToDetail(item.unique_item_code, condition.cid_path)"
            >
              <img :src="item['item_image']" v-if="item['item_image']" />

              <img src="~assets/img/sample_img_4@1x.png" v-else />
            </a>
            <i
              :class="[
                'item-rank-icon',
                item['rank'] <= 3 ? '' : 'default-form'
              ]"
              :style="{
                background:
                  item['rank'] <= 3 ? iconColors[item['rank'] - 1] : ''
              }"
            >
              {{ item['rank'] }}
            </i>
          </div>
          <div class="item-info-container item-info-name">
            <a
              :href="item['item_url']"
              class="ec-link b-hover-underline"
              v-if="item['item_title']"
            >
              {{ item['item_title'] }}
            </a>
            <span v-else>-</span>
          </div>
          <div class="item-info-container item-info-price">
            <font-awesome-icon :icon="['fas', 'fa-jpy']" class="q-mr-xs" />

            <span class="text-rakuten text-lg">
              {{ numFormat(item['price']) }}
            </span>
            円
          </div>
        </li>
      </ul>
    </div>
    <!-- 同类商品排名列表 -->

    <!-- 本日综合 -->
    <div
      class=""
      style="margin-bottom: 10px"
      v-if="topTenAll?.list?.length > 0"
    >
      <label
        style="margin-left: 10px; margin-right: 10px"
        class="header-label no-hover"
      >
        <q-icon
          name="fas fa-list-ol"
          class="q-mr-sm"
          style="font-size: 18px"
        ></q-icon>
        総合ランキング
      </label>
      <a
        class="btn btn-ec-div btn-primary hover-lighting circle-border btn-sm btn-hollow b-pointer"
        @click="jumpToIndex('')"
      >
        総合ランキング一覧

        <font-awesome-icon :icon="['fas', 'fa-chevron-right']" />
      </a>
    </div>
    <div class="item-similar-list-container">
      <p v-if="market === 'amazon'" class="text-muted">
        <i class="fa fa-bell-o"></i>
        Amazonは総合ランキングを持っていません
      </p>
      <ul v-else class="item-similar-ul no-style" style="padding: 5px">
        <li
          class="item-list-li"
          v-for="item in topTenAll.list"
          :key="item.unique_item_code"
        >
          <div class="item-img-container b-img-center">
            <a
              class="info-link"
              target="_blank"
              @click="jumpToDetail(item.unique_item_code, item.cid_path)"
            >
              <img :src="item['item_image']" v-if="item['item_image']" />
              <img src="~assets/img/sample_img_4@1x.png" v-else />
            </a>
            <i
              :class="[
                'item-rank-icon',
                item['rank'] <= 3 ? '' : 'default-form'
              ]"
              :style="{
                background:
                  item['rank'] <= 3 ? iconColors[item['rank'] - 1] : ''
              }"
            >
              {{ item['rank'] }}
            </i>
          </div>
          <div class="item-info-container item-info-name">
            <a
              :href="item['item_url']"
              class="ec-link b-hover-underline"
              v-if="item['item_title']"
            >
              {{ item['item_title'] }}
            </a>
            <span v-else>-</span>
          </div>
          <div class="item-info-container item-info-price">
            <font-awesome-icon :icon="['fas', 'fa-jpy']" class="q-mr-xs" />

            <span class="text-rakuten text-lg">
              {{ numFormat(item['price']) }}
            </span>
            円
          </div>
        </li>
      </ul>
    </div>
    <!-- 本日综合 -->
  </div>
</template>
<script>
import { reactive, toRefs, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { getTopItem, getItemDetail } from 'src/api/rank.js'
import {
  getRakutenSmallImg2,
  getYahooSmallImg2,
  getAmazonSmallImg2
} from 'src/util/getSmallImg.js'
import { numFormat } from 'src/util/numFormat'

import List from '../components/List'
import Chart from './Chart'
export default {
  name: 'Index',
  components: { List, Chart },
  props: {},
  setup() {
    const route = useRoute()
    const router = useRouter()
    const state = reactive({
      data: {},
      topTenSimilar: {},
      topTenAll: {},
      listRef: null,
      loading: false,
      active: false
    })

    const rankList = computed(() => {
      let result = []
      state.data.rank_infos.rank.forEach((rank) => {
        if (!('price' in rank) || Object.keys(rank).length > 2) {
          rank.formatRank = []
          for (let i = 0; i < 10; i++) {
            if ('lv' + i + 'rank' in rank) {
              rank.formatRank.push({
                rank: rank['lv' + i + 'rank'],
                title: state.data.rank_infos.category['lv' + i + 'name']
              })
            }
          }

          result.push(rank)
        }
      })
      result = result.reverse()
      return result
    })
    const iconColors = ['#DCB400', '#8b8b8b', '#D26400']

    const condition = {
      market: route.query?.Cpage || 'rakuten',
      unique_item_code: route.query?.unique_item_code,
      cid_path: route.query?.cid_path
    }

    onMounted(() => {
      state.loading = true

      if (condition.cid_path) {
        getTopItem({
          cid_path: condition.cid_path,
          market: condition.market
        }).then((res) => {
          if (res.data.code === 20000) {
            state.topTenSimilar = res.data.data
            state.topTenSimilar.list.forEach((item) => {
              if (condition.market === 'rakuten') {
                item.item_image = getRakutenSmallImg2(item.item_image, '160')
              } else if (condition.market === 'yahoo') {
                item.item_image = getYahooSmallImg2(item.item_image, 'j')
              } else {
                item.item_image = getAmazonSmallImg2(item.item_image, '160')
              }
            })
          }
        })
      }
      if (condition.market !== 'amazon') {
        getTopItem({
          market: condition.market
        }).then((res) => {
          if (res.data.code === 20000) {
            state.topTenAll = res.data.data
            state.topTenAll.list.forEach((item) => {
              if (condition.market === 'rakuten') {
                item.item_image = getRakutenSmallImg2(item.item_image, '160')
              } else if (condition.market === 'yahoo') {
                item.item_image = getYahooSmallImg2(item.item_image, 'j')
              } else {
                item.item_image = getAmazonSmallImg2(item.item_image, '160')
              }
            })
          }
        })
      }

      getItemDetail({
        market: condition.market,
        unique_item_code: condition.unique_item_code
      })
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
            if (condition.market === 'rakuten') {
              state.data.item_infos.item_image = getRakutenSmallImg2(
                state.data.item_infos.item_image,
                '240'
              )
            } else if (condition.market === 'yahoo') {
              state.data.item_infos.item_image = getYahooSmallImg2(
                state.data.item_infos.item_image,
                'j'
              )
            } else {
              state.data.item_infos.item_image = getAmazonSmallImg2(
                state.data.item_infos.item_image,
                '240'
              )
            }

            state.listRef.queryData(1, true)
          }
        })
        .finally(() => {
          state.loading = false
        })
    })

    function getItemInfo() {
      return Promise.resolve({
        data: {
          code: 20000,
          data: {
            cur_page: 1,
            list: [state.data.item_infos],
            total_num: 1
          }
        }
      })
    }

    function jumpToIndex(cid) {
      router.push({
        name: 'rankIndex',
        query: { Cpage: route.query?.Cpage || 'rakuten', cid_path: cid }
      })
    }

    function jumpToDetail(uniqueItemCode, cid) {
      if (!uniqueItemCode || !cid) {
        return
      }
      router.push({
        name: 'rankDetail',
        query: {
          ...route.query,
          unique_item_code: uniqueItemCode,
          cid_path: cid
        }
      })
    }

    function jumpToAnchor(id) {
      document
        .getElementById(id.target.value)
        .scrollIntoView({ block: 'nearest' })
    }

    function changeActive(value) {
      state.active = value
    }
    return {
      ...toRefs(state),
      condition,
      iconColors,
      numFormat,
      getItemInfo,
      rankList,
      jumpToIndex,
      jumpToDetail,
      jumpToAnchor,
      changeActive
    }
  }
}
</script>
<style lang="scss" scoped>
.header-label {
  color: #333;
  display: inline-block;
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 5px;
  position: relative;
}

.header-label::before {
  background: #08a0e3;
  content: '';
  height: 100%;
  left: -9px;
  position: absolute;
  top: 0;
  width: 3px;
}

/* hotSearch */
#hotSearch,
div.hotSearch {
  align-items: center;
  background-color: whitesmoke;
  box-shadow: 0 0 2px rgb(0 0 0 / 30%);
  display: flex;
  justify-content: flex-start;
  min-height: 50px;
}

#hotSearch-header,
div.hotSearch-header {
  color: #08a0e3;
  font-size: 20px;
  font-weight: 200;
  height: 100%;
  min-height: 50px;
  padding: 10px 20px;
  width: auto;
}

#hotSearch-content,
div.hotSearch-content {
  display: inline-flex;
  flex-wrap: wrap;
  height: auto;
  justify-content: flex-start;
  min-height: 0;
  min-width: 500px;
  width: calc(100% - 65px);
}

.myTags {
  background-color: white;
  border: 1px solid #ccc;
  border-radius: 2px;
  color: inherit;
  cursor: pointer;
  display: inline-block;
  font-size: 12px;
  margin: 5px 1rem 5px 0;
  padding: 5px;
}

.myTags:hover,
.myTags.hover {
  background-color: #ccc;
  color: inherit;
  color: white;
  text-decoration: none;
}

.myTags.clone-tag {
  margin: 0;
  opacity: 1;
  position: absolute;
  transition: all 0.7s ease-in-out;
  z-index: 99999999999999;
}

/* hotSearch */

/* 商品热门标签 */
#hotTagsItem {
  box-shadow: none;
  margin: 0 0 10px;
}

#hotTagsItem div.hotSearch-header {
  align-items: center;
  display: inline-flex;
  justify-content: center;
  width: 100px;
}

#hotTagsItem div.hotSearch-content {
  padding: 5px 10px;
  width: 100%;
}

/* 商品热门标签 */

.hover-lighting {
  overflow: hidden;
  position: relative;
}

.hover-lighting::after {
  background-color: rgb(255 255 255 / 50%);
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

.btn-ec-div {
  background-color: transparent;
  border-color: #08a0e3 !important;
  color: #08a0e3 !important;
  margin-top: 5px;
  opacity: 1;
  user-select: all;
}

.btn-sm {
  border: 1px solid #ccc;
  border-radius: 1.5em !important;
  color: #fff;
  font-size: 14px !important;
  padding: 3px 5px;
}

/* 商品列表 */
ul.item-similar-ul {
  display: flex;
  flex-wrap: wrap;
  max-width: 950px;
}

ul.item-similar-ul li.item-list-li {
  display: inline-block;
  flex-wrap: wrap;
  height: auto;
  justify-content: center;
  margin-bottom: 10px;
  margin-right: 10px;
  padding: 5px;
  transition: all 0.3s;
  transition: box-shadow 0.3s, transform 0.3s;
  width: 170px;
}

ul.item-similar-ul li.item-list-li:hover {
  box-shadow: 0 0 5px rgb(0 0 0 / 20%);
  transform: scale(1.05);
}

ul.item-similar-ul div.item-img-container,
ul.item-similar-ul div.item-img-container > a,
ul.item-similar-ul div.item-img-container > a > img {
  display: inline-block;
  max-height: 160px;
  max-width: 160px;
}

ul.item-similar-ul div.item-info-container {
  width: 100%;
}

ul.item-similar-ul div.item-img-container {
  position: relative;
}

i.item-rank-icon {
  align-items: center;
  border-radius: 100%;
  box-shadow: 0 0 2px rgb(0 0 0 / 50%);
  color: white;
  display: flex;
  font-style: normal;
  font-weight: bold;
  height: 2em;
  justify-content: center;
  left: 2px;
  position: absolute;
  top: 2px;
  transition: all 0.3s;
  width: 2em;
}

i.item-rank-icon.default-form {
  background: white;
  border: 1px solid #bbb;
  color: #333;
}

ul.item-similar-ul div.item-img-container a:hover + i.item-rank-icon {
  opacity: 0.5;
}

.text-rakuten {
  color: #bf1300;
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
  left: calc(50% - 30px);
  opacity: 0;
  position: absolute;
  top: calc(50% - 30px);
  transform: scale(0.5);
  transition: transform 0.3s, opacity 0.3s;
  width: 60px;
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

/* 商品列表 */
.no-hover {
  cursor: unset;
}

/* 商品排名变化search */

#searchRankGroup {
  border-radius: 35px;
  display: inline-block;
  overflow: hidden;
  position: absolute;
  right: 10px;
  top: 10px;
  transition: width 0.5s;
}

#search-rank-input {
  transition: all 0.5s;
}

/* logo hide */
g[aria-labelledby='id-60-title'] > g {
  display: none;
}

/* logo hide */

/* chart nint logo */
#dailyChartContainer,
#dailyChartContainer svg {
  position: relative;
}

#dailyChartContainer::before {
  background-image: url("/images/logo/logo_chart_bg.png");
  background-position: center;
  background-repeat: no-repeat;
  background-size: contain;
  content: '';
  display: flex;
  height: 60px;
  left: calc(50% - 110px);
  opacity: 0.5;
  pointer-events: none;
  position: absolute;
  top: calc(50% - 60px);
  width: 220px;
}

/* chart nint logo */

/* IE下word-break */
body.is-ie div.item-info-container a {
  display: inline-flex;
  word-wrap: break-word;
}

/* IE下word-break */

@media screen and (width >= 768px) {
  ul.item-list-ul li.item-list-li div.item-info-container {
    width: calc(-160px + 100%);
  }

  #searchRankGroup {
    background: #08a0e3;
    box-shadow: 0 0 5px 1px rgb(0 0 0 / 10%);
    height: 34px;
    opacity: 0.8;
    right: 12px;
    width: 34px;
    z-index: 999;
  }

  #searchRankGroup > label.inline-addon {
    color: white !important;
    transition: all 0.1s;
  }

  #searchRankGroup:hover > label.inline-addon,
  #searchRankGroup.active > label.inline-addon {
    color: #333 !important;
  }

  body.is-ie #search-rank-input,
  body.is-Safari #search-rank-input {
    padding-left: 30px;
  }

  body.is-ie #searchRankGroup > label.inline-addon,
  body.is-Safari #searchRankGroup > label.inline-addon {
    color: #333 !important;
  }

  #searchRankGroup #search-rank-input {
    padding-left: 0;
    width: 100%;
  }

  #searchRankGroup #search-rank-input::placeholder,
  #searchRankGroup #search-rank-input {
    color: white;
    opacity: 0;
  }

  #searchRankGroup:hover,
  #searchRankGroup.active,
  body.is-ie #searchRankGroup,
  body.is-Safari #searchRankGroup {
    background: transparent;
    box-shadow: 0 0 3px 0 rgb(0 0 0 / 50%);
    width: 14em;
  }

  #searchRankGroup:hover #search-rank-input,
  #searchRankGroup.active #search-rank-input,
  body.is-ie #searchRankGroup #search-rank-input,
  body.is-Safari #searchRankGroup #search-rank-input {
    color: #333;
    opacity: 1;
    padding-left: 1.5em;
    text-indent: 1.5em;
  }

  #searchRankGroup:hover #search-rank-input::placeholder,
  #searchRankGroup.active #search-rank-input::placeholder {
    color: inherit;
  }

  body #item-rank-ul {
    max-height: 240px;
    overflow-y: scroll;
  }
}

#item-rank-ul {
  max-height: 400px;
  overflow-y: scroll;
}

/* 商品排名变化search */

/* 商品排名变化 ul */
#item-rank-list-container div.item-img-container {
  height: 245px;
  width: 245px;
}

#item-rank-list-container div.item-img-container > a,
#item-rank-list-container div.item-img-container > a > img {
  max-height: 240px;
  max-width: 240px;
}

#item-rank-list-container div.item-info-container {
  padding-left: 0;
  width: calc(100% - 250px);
}

#item-rank-list-container li.item-list-li {
  flex-wrap: wrap;
  margin: 5px 0;
}

#item-rank-list-container li.item-list-li:hover {
  background: unset;
}

div.item-rank-info {
  margin-bottom: 5px;
  width: 100%;
}

div.item-rank-info > span {
  margin-bottom: 5px;
  margin-right: 5px;
}

div.item-rank-info-category > span {
  background-color: #e6e6e6;
  padding: 5px;
  padding-left: 15px;
}

/* 商品排名变化 ul */
ul {
  list-style: none;
}

/* 右半部分 */
#share-items {
  min-width: 500px;
  padding: 0 10px 0 20px;
  width: calc(100% - 400px);
}

#indexSearch {
  background: #eee;
  box-shadow: 0 1px 3px rgb(0 0 0 / 20%);
  font-size: 16px;
  margin-bottom: 10px;
  padding: 20px 5px;
}

#indexSearch > .input-group {
  margin-right: 10px;
  width: 33.3333%;
}

.input-group label.inline-addon {
  align-items: center;
  display: flex;
  height: 100%;
  left: 10px;
  margin-bottom: 0;
  position: absolute;
  z-index: 3;
}

.input-group label.inline-addon + .control-input {
  padding-left: 1.5em;
  text-indent: 1.5em;
}

/* 右半部分 */
::-webkit-scrollbar {
  background: white;
  height: 240px;
  width: 5px;
}

::-webkit-scrollbar-thumb {
  background: #828282;
  border-radius: 10px;
}
</style>
