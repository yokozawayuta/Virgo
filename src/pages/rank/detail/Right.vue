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
        style="position: relative; padding-left: 0; background: white"
      >
        <li class="item-list-li b-flex" style="padding: 0px">
          <div class="item-img-container">
            <a href="#" class="b-img-center">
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
              style="height: 34px; border: unset"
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
      v-if="Object.keys(topTenSimilar).length > 0"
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
      v-if="Object.keys(topTenAll).length > 0"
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
  position: relative;
  margin-bottom: 5px;
  display: inline-block;
  font-size: 14px;
  font-weight: bold;
  color: #333;
}
.header-label::before {
  content: '';
  position: absolute;
  height: 100%;
  top: 0;
  left: -9px;
  width: 3px;
  background: #08a0e3;
}

/* hotSearch */
#hotSearch,
div.hotSearch {
  background-color: whitesmoke;
  min-height: 50px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  box-shadow: 0px 0px 2px rgba(0, 0, 0, 0.3);
}
#hotSearch-header,
div.hotSearch-header {
  width: auto;
  padding: 10px 20px;
  height: 100%;
  min-height: 50px;
  /* color: #fb7560; */
  color: #08a0e3;

  font-size: 20px;
  font-weight: 200;
}
#hotSearch-content,
div.hotSearch-content {
  min-width: 500px;
  width: calc(100% - 65px);
  height: auto;
  min-height: 0;
  display: inline-flex;
  justify-content: flex-start;
  flex-wrap: wrap;
}
.myTags {
  color: inherit;
  background-color: white;
  border: 1px solid #ccc;
  padding: 5px;
  cursor: pointer;
  display: inline-block;
  margin: 5px 1rem 5px 0;
  border-radius: 2px;
  font-size: 12px;
}
.myTags:hover,
.myTags.hover {
  text-decoration: none;
  color: inherit;
  background-color: #ccc;
  color: white;
}
.myTags.clone-tag {
  position: absolute;
  z-index: 99999999999999;
  margin: 0;
  transition: all 0.7s ease-in-out;
  opacity: 1;
}
/* hotSearch */

/* 商品热门标签 */
#hotTagsItem {
  margin: 0px 0px 10px 0px;
  box-shadow: none;
}
#hotTagsItem div.hotSearch-header {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100px;
}
#hotTagsItem div.hotSearch-content {
  width: 100%;
  padding: 5px 10px;
}
/* 商品热门标签 */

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

.btn-ec-div {
  opacity: 1;

  border-color: #08a0e3 !important;
  color: #08a0e3 !important;
  background-color: transparent;
  user-select: all;
  margin-top: 5px;
}
.btn-sm {
  padding: 3px 5px;
  color: #fff;
  font-size: 14px !important;
  border-top-left-radius: 1.5em !important;
  border-bottom-left-radius: 1.5em !important;
  border-top-right-radius: 1.5em !important;
  border-bottom-right-radius: 1.5em !important;
  border: 1px solid #ccc;
}

/* 商品列表 */
ul.item-similar-ul {
  display: flex;
  flex-wrap: wrap;
  max-width: 950px;
}
ul.item-similar-ul li.item-list-li {
  width: 170px;
  height: auto;
  display: inline-block;
  flex-wrap: wrap;
  justify-content: center;
  padding: 5px;
  transition: all 0.3s;
  margin-right: 10px;
  margin-bottom: 10px;
  transition: box-shadow 0.3s, transform 0.3s;
}
ul.item-similar-ul li.item-list-li:hover {
  box-shadow: 0px 0px 5px rgba(0, 0, 0, 0.2);
  transform: scale(1.05);
}
ul.item-similar-ul div.item-img-container,
ul.item-similar-ul div.item-img-container > a,
ul.item-similar-ul div.item-img-container > a > img {
  max-width: 160px;
  max-height: 160px;
  display: inline-block;
}
ul.item-similar-ul div.item-info-container {
  width: 100%;
}
ul.item-similar-ul div.item-img-container {
  position: relative;
}
i.item-rank-icon {
  width: 2em;
  height: 2em;
  display: flex;
  font-weight: bold;
  align-items: center;
  justify-content: center;
  position: absolute;
  top: 2px;
  left: 2px;
  border-radius: 100%;
  font-style: normal;
  color: white;
  transition: all 0.3s;
  box-shadow: 0px 0px 2px rgba(0, 0, 0, 0.5);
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
/* 商品列表 */
.no-hover {
  cursor: unset;
}

/* 商品排名变化search */

#searchRankGroup {
  position: absolute;
  top: 10px;
  right: 10px;
  overflow: hidden;
  display: inline-block;
  transition: width 0.5s;
  border-radius: 35px;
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
  content: '';
  display: flex;
  width: 220px;
  height: 60px;
  background-image: url(/images/logo/logo_chart_bg.png);
  position: absolute;
  background-repeat: no-repeat;
  background-size: contain;
  background-position: center;
  pointer-events: none;
  opacity: 0.5;
  top: calc(50% - 60px);
  left: calc(50% - 110px);
}

/* chart nint logo */

/* IE下word-break */
body.is-ie div.item-info-container a {
  word-wrap: break-word;
  display: inline-flex;
}

/* IE下word-break */

@media screen and (min-width: 768px) {
  ul.item-list-ul li.item-list-li div.item-info-container {
    width: calc(-160px + 100%);
  }
  #searchRankGroup {
    width: 34px;
    background: #08a0e3;
    height: 34px;
    opacity: 0.8;
    z-index: 999;
    right: 12px;
    box-shadow: 0px 0px 5px 1px rgba(0, 0, 0, 0.1);
  }
  #searchRankGroup > label.inline-addon {
    color: white !important;
    transition: all 0.1s;
  }
  body.is-ie #searchRankGroup > label.inline-addon,
  body.is-Safari #searchRankGroup > label.inline-addon {
    color: #333 !important;
  }

  #searchRankGroup #search-rank-input {
    padding-left: 0px;
    width: 100%;
  }
  body.is-ie #search-rank-input,
  body.is-Safari #search-rank-input {
    padding-left: 30px;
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
    width: 14em;
    background: transparent;
    box-shadow: 0px 0px 3px 0px rgba(0, 0, 0, 0.5);
  }
  #searchRankGroup:hover #search-rank-input,
  #searchRankGroup.active #search-rank-input,
  body.is-ie #searchRankGroup #search-rank-input,
  body.is-Safari #searchRankGroup #search-rank-input {
    padding-left: 1.5em;
    text-indent: 1.5em;
    color: #333;
    opacity: 1;
  }
  #searchRankGroup:hover > label.inline-addon,
  #searchRankGroup.active > label.inline-addon {
    color: #333 !important;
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

/* 商品排名变化 ul*/
#item-rank-list-container div.item-img-container {
  width: 245px;
  height: 245px;
}
#item-rank-list-container div.item-img-container > a,
#item-rank-list-container div.item-img-container > a > img {
  max-width: 240px;
  max-height: 240px;
}
#item-rank-list-container div.item-info-container {
  width: calc(100% - 250px);
  padding-left: 0;
}
#item-rank-list-container li.item-list-li:hover {
  background: unset;
}
#item-rank-list-container li.item-list-li {
  flex-wrap: wrap;
  margin: 5px 0px;
}
div.item-rank-info {
  width: 100%;
  margin-bottom: 5px;
}

div.item-rank-info > span {
  margin-right: 5px;
  margin-bottom: 5px;
}

div.item-rank-info-category > span {
  background-color: #e6e6e6;
  padding: 5px 5px;
  padding-left: 15px;
}
/* 商品排名变化 ul*/
ul {
  list-style: none;
}
/* 右半部分 */
#share-items {
  width: calc(100% - 400px);
  min-width: 500px;
  padding: 0px 10px 0px 20px;
}
#indexSearch {
  background: #eeeeee;
  padding: 20px 5px;
  font-size: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  margin-bottom: 10px;
}
#indexSearch > .input-group {
  width: 33.333333%;
  margin-right: 10px;
}
.input-group label.inline-addon {
  position: absolute;
  z-index: 3;
  left: 10px;
  height: 100%;
  margin-bottom: 0;
  display: flex;
  align-items: center;
}
.input-group label.inline-addon + .control-input {
  padding-left: 1.5em;
  text-indent: 1.5em;
}
/* 右半部分 */
::-webkit-scrollbar {
  width: 5px;
  height: 240px;
  background: white;
}
::-webkit-scrollbar-thumb {
  background: #828282;
  border-radius: 10px;
}
</style>
