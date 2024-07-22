<template>
  <div class="main q-mt-md" v-loading2="loading">
    <div class="site-guide" style="overflow: hidden">
      <div class="mainCont">
        <div class="clearfix">
          <div class="wide-wave-section" v-if="Object.keys(result).length > 0">
            <div class="" style="font-size: 16px; margin-left: 30px;">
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
            <div class="" style="font-size: 16px; margin-left: 30px;">
              <strong>NO DATA</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="notice_ul">
      <div class="clearfix">
        <div class="wide-wave-section">
          <div class="" style="font-size: 16px; margin-left: 15px;">
            <strong>お知らせ</strong>
          </div>
          <div class="list">
            <div class="list_body">
              <div v-for="notice in list" :key="notice.id">
                <div v-if="notice.id === result.id" class="b-flex">
                  <span class="list_title">
                    {{ notice.title }}
                  </span>
                  <q-space></q-space>
                  <span>
                    {{ dayjs(notice.create_time).format('YYYY-MM-DD') }}
                  </span>
                </div>

                <div
                  @click="geneUrl(notice.id)"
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
                <div style="margin: 0"><hr /></div>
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
    const id = computed(() => route.query.id)
    const result = computed(() => {
      if (totalList.value.length > 0) {
        if (id.value) {
          const found = totalList.value.find((notice) => notice.id === id.value)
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

    const geneUrl = function (id) {
      router.push({
        name: 'news',
        query: {
          Cpage: Cpage.value,
          id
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
        (notice) => notice.id === id.value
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

<style scoped>
.clear {
  clear: both;
}

hr {
  border: 0;
  border-top: 1px solid #eee;
  margin: 10px 0;
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.list_page {
  float: left;
  margin-left: 40%;
  margin-top: 30px;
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
  padding: 25px 40px;
}

.main {
  height: 100%;
  justify-content: center;
  width: 100%;
}

.mainCont {
  float: left;
  min-width: 80%;
}

.notice_ul {
  border-left: 1px solid #eee;
  float: right;
  padding-right: 30px;
  width: 40%;
}

.site-guide {
  float: left;
  padding-left: 30px;
  width: 60%;
}

.list {
  float: left;
  margin-left: 10px;
  width: 100%;
}

.list_body {
  margin-top: 30px;
  min-height: 490px;
  width: 100%;
}



.pull-left {
  width: 70%;
}

.site-guide .inner-guide {
  padding: 10px;
}

@media screen and (max-width <= 1159px) {
  .site-guide .inner-guide {
    padding: 10px 0;
  }

  .site-guide .section {
    padding: 20px 0;
  }
}

@media screen and (max-width <= 849px) {
  .pull-left {
    float: none !important;
    width: auto;
  }

  .site-guide .section .info {
    margin: 10px 0;
  }

  .section .border-right {
    border-bottom: 2px solid #ebebeb;
    border-right: 0;
  }

  .col-lg-6 {
    width: 100%;
  }
}

@media screen and (max-width <= 649px) {
  .site-guide .section {
    padding: 20px 0;
  }
}

a:hover {
  text-decoration: underline;
}
</style>
