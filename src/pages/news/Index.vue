<template>
  <div class="main q-mt-md" v-loading2="loading">
    <div class="site-guide" style="overflow: hidden">
      <div class="mainCont">
        <div class="clearfix">
          <div class="wide-wave-section" v-if="Object.keys(result).length > 0">
            <div class="" style="margin-left: 30px; font-size: 16px">
              <strong>
                {{ result.title }}
              </strong>
            </div>

            <div class="body">
              <div class="state-box clearfix">
                <div v-html="result.content"></div>
              </div>
              <div class="content_foot">
                <p class="content_foot_title">Nint 運営事務局</p>
                <p class="content_foot_date">
                  {{ dayjs(result.create_time).format('YYYY-MM-DD') }}
                </p>
              </div>
            </div>
          </div>
          <div class="wide-wave-section" v-else-if="fetchDataFlag">
            <div class="" style="margin-left: 30px; font-size: 16px">
              <strong>NO DATA</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="notice_ul">
      <div class="clearfix">
        <div class="wide-wave-section">
          <div class="" style="margin-left: 15px; font-size: 16px">
            <strong>お知らせ</strong>
          </div>
          <div class="list">
            <div class="list_body">
              <div v-for="notice in list" :key="notice.notice_id">
                <div
                  v-if="notice.notice_id === result.notice_id"
                  class="b-flex"
                >
                  <span class="list_title">
                    {{ notice.title }}
                  </span>
                  <q-space></q-space>
                  <span>
                    {{ dayjs(notice.create_time).format('YYYY-MM-DD') }}
                  </span>
                </div>

                <div
                  @click="geneUrl(notice.notice_id)"
                  class="shop-hover-underline b-flex"
                  v-else
                >
                  <span class="list_title">
                    {{ notice.title }}
                  </span>
                  <q-space></q-space>
                  <span class="list_date">
                    {{ dayjs(notice.create_time).format('YYYY-MM-DD') }}
                  </span>
                </div>
                <div style="margin: 0px"><hr /></div>
              </div>

              <ul v-if="list.length === 0 && fetchDataFlag">
                <li>NO DATA</li>
              </ul>
            </div>

            <div>
              <el-pagination
                layout="prev, pager, next"
                small
                background
                v-model:current-page="currentPage"
                :total="totalListLength"
                :pageSize="8"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="clear"></div>
  </div>
</template>

<script>
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import dayjs from 'dayjs'

import { getNoticeList } from 'src/api/base.js'
export default {
  name: 'Index',
  setup() {
    const fetchDataFlag = ref(false)
    const loading = ref(false)
    const totalList = ref([])
    const currentPage = ref(1)
    const route = useRoute()
    const router = useRouter()
    const Cpage = computed(() => route.query.Cpage || 'rakuten')
    const noticeId = computed(() => route.query.notice_id)
    const result = computed(() => {
      if (totalList.value.length > 0) {
        if (noticeId.value) {
          const found = totalList.value.find(
            (notice) => notice.notice_id === noticeId.value
          )
          if (found) {
            return found
          } else {
            return totalList.value[0]
          }
        } else {
          return totalList.value[0]
        }
      } else {
        return {}
      }
    })
    const totalListLength = computed(() => totalList.value.length)

    const list = computed(() => {
      return totalList.value.slice(
        (currentPage.value - 1) * 8,
        currentPage.value * 8
      )
    })

    const geneUrl = function (noticeId) {
      router.push({
        name: 'news',
        query: {
          Cpage: Cpage.value,
          notice_id: noticeId
        }
      })
    }
    function _warpToBr(value) {
      let str = value
      try {
        str = str.replace(/<br>/g, '')
        str = str.replace(/\r\n/g, '<br>')
        str = str.replace(/\r/g, '<br>')
        str = str.replace(/\n/g, '<br>')
      } catch (e) {
        console.error(e)
      }
      return str
    }
    async function getData() {
      loading.value = false
      fetchDataFlag.value = false
      const params = {
        market: Cpage.value
      }
      const res = await getNoticeList(params)
      totalList.value = res.data.data.list
      totalList.value.forEach((item) => {
        item.content = _warpToBr(item.content)
      })

      const foundIndex = totalList.value.findIndex(
        (notice) => notice.notice_id === noticeId.value
      )
      if (foundIndex > -1) {
        currentPage.value = parseInt(foundIndex / 8) + 1
      }
      fetchDataFlag.value = true
      loading.value = false
    }

    onMounted(getData)

    watch(
      () => Cpage.value,
      () => {
        getData()
      }
    )
    return {
      result,
      list,
      loading,
      geneUrl,
      totalListLength,
      totalList,
      currentPage,
      dayjs
    }
  }
}
</script>

<style>
.clear {
  clear: both;
}
hr {
  margin: 10px 0;
  border: 0;
  border-top: 1px solid #eee;
}
ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.list_page {
  float: left;
  margin-left: 40%;
}
.content_foot {
  float: right;
  margin-top: 50px;
}
.content_foot_date {
  float: right;
  margin-right: 12px;
}
.state-box {
  min-height: 470px;
}
.main {
  width: 100%;
  height: 100%;
  justify-content: center;
}
.mainCont {
  min-width: 80%;
  float: left;
}
.notice_ul {
  float: right;
  width: 40%;
  padding-right: 30px;
  border-left: 1px solid #eee;
}
.site-guide {
  float: left;
  width: 60%;
  padding-left: 30px;
}
.list {
  width: 100%;
  float: left;
  margin-left: 10px;
}
.list_body {
  min-height: 490px;
  width: 100%;
  margin-top: 30px;
}
.list_page {
  margin-top: 30px;
}
.pull-left {
  width: 70%;
}
.site-guide .inner-guide {
  padding: 10px;
}
@media screen and (max-width: 1159px) {
  .site-guide .inner-guide {
    padding: 10px 0px;
  }
  .site-guide .section {
    padding: 20px 0px;
  }
}
@media screen and (max-width: 849px) {
  .pull-left {
    width: auto;
    float: none !important;
  }
  .site-guide .section .info {
    margin: 10px 0;
  }
  .section .border-right {
    border-right: 0;
    border-bottom: 2px solid #ebebeb;
  }
  .col-lg-6 {
    width: 100%;
  }
}
@media screen and (max-width: 649px) {
  .site-guide .section {
    padding: 20px 0px;
  }
}
.state-box {
  padding: 25px 40px;
}
a:hover {
  text-decoration: underline;
}
</style>
