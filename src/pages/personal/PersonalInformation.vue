<template>
  <div class="title">
    <q-icon name="fas fa-sliders-h"></q-icon>
    <span class="personalInformationTitle">
      &nbsp;&nbsp;{{ $t('$personalList') }}
    </span>
  </div>
  <div class="main" v-loading="loading">
    <table>
      <thead>
        <tr>
          <th style="width: 20px"></th>
          <th style="width: 210px"></th>
          <th style="width: 210px"></th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>■</td>
          <td>会員ID (ショップID)</td>
          <td>{{ data?.name }}</td>
          <td></td>
        </tr>
        <!-- <tr>
          <td>■</td>
          <td>ショップ名</td>
          <td>{{ shopNameCopy[0] }}</td>
          <td></td>
        </tr> -->
        <tr>
          <td>■</td>
          <td>会社名</td>
          <td>{{ data?.company }}</td>
          <td></td>
        </tr>
        <tr>
          <td>■</td>
          <td>Email</td>
          <td>{{ data?.email }}</td>
          <td></td>
        </tr>
        <tr>
          <td>■</td>
          <td>利用中の機能</td>
          <td>{{ data?.role }}</td>
          <td></td>
        </tr>
        <tr v-for="item in rakutenItems" :key="item.name">
          <td></td>
          <td></td>
          <td>{{ item.title }}</td>
          <td>{{ item.value }}{{ item.unit }}</td>
        </tr>
        <tr>
          <td></td>
          <td></td>
          <td><div class="divide"></div></td>
          <td><div class="divide"></div></td>
        </tr>
        <tr v-for="item in yahooItems" :key="item.name">
          <td></td>
          <td></td>
          <td>{{ item.title }}</td>
          <td>{{ item.value }}{{ item.unit }}</td>
        </tr>
        <tr>
          <td></td>
          <td></td>
          <td><div class="divide"></div></td>
          <td><div class="divide"></div></td>
        </tr>
        <tr v-for="item in amazonItems" :key="item.name">
          <td></td>
          <td></td>
          <td>{{ item.title }}</td>
          <td>{{ item.value }}{{ item.unit }}</td>
        </tr>
        <tr>
          <td>■</td>
          <td>利用開始日</td>
          <td>{{ data?.created }}</td>
          <td></td>
        </tr>
        <tr>
          <td>■</td>
          <td>利用終了日</td>
          <td>{{ data?.expire_time }}</td>
          <td></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script>
import { reactive, toRefs, ref } from 'vue'
import { useRouter } from 'vue-router'

import { getInformation } from 'src/api/personalInformation.js'
export default {
  name: 'NoticeLog',
  components: {},
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      activeNames: undefined,
      data: {},
      rakutenItems: [],
      yahooItems: [],
      amazonItems: []
    })

    const loading = ref(true)

    getInformation().then((res) => {
      if (res.data.code === 20000) {
        state.data = res.data.data
        state.rakutenItems.push(
          {
            title: '楽天業種分析(Professional版)',
            value: state.data.rakuten_pro_category,
            unit: '本'
          },
          {
            title: '楽天業種分析(Enterprise版)',
            value: state.data.rakuten_ent_category,
            unit: '本'
          },
          {
            title: 'ショップ分析',
            value: state.data.rakuten_shop,
            unit: 'アイテム'
          },
          {
            title: '商品分析',
            value: state.data.rakuten_item,
            unit: '本'
          },
          {
            title: '広告分析',
            value: state.data.rakuten_marketing,
            unit: '本'
          }
        )

        state.yahooItems.push(
          {
            title: 'Yahoo業種分析(Professional版)',
            value: state.data.yahoo_pro_category,
            unit: '本'
          },
          {
            title: 'Yahoo業種分析(Enterprise版)',
            value: state.data.yahoo_ent_category,
            unit: '本'
          },
          {
            title: 'Yahooショップ分析',
            value: state.data.yahoo_shop,
            unit: 'アイテム'
          },
          {
            title: 'Yahoo商品分析',
            value: state.data.yahoo_item,
            unit: '本'
          },
          {
            title: 'Yahoo広告分析',
            value: state.data.yahoo_marketing,
            unit: '本'
          }
        )

        state.amazonItems.push(
          {
            title: 'Amazon業種分析(Professional版)',
            value: state.data.amazon_pro_category,
            unit: '本'
          },
          {
            title: 'Amazon業種分析(Enterprise版)',
            value: state.data.amazon_ent_category,
            unit: '本'
          },
          {
            title: 'Amazonショップ分析',
            value: state.data.amazon_shop,
            unit: 'アイテム'
          },
          {
            title: 'Amazon商品分析',
            value: state.data.amazon_item,
            unit: '本'
          },
          {
            title: 'Amazon広告分析',
            value: state.data.amazon_marketing,
            unit: '本'
          }
        )
      }
      loading.value = false
    })

    return {
      loading,
      ...toRefs(state)
    }
  }
}
</script>
<style lang="scss" scoped>
.main {
  background-color: #fafafa;
  border: solid 1px #eee;
  border-radius: 4px;
  box-shadow: 0 0 4px rgb(0 0 0 / 8%) inset;
  margin: 0 10px;
  // width: 100%;
  padding: 15px;
}
.title {
  color: #777;
  font-size: 18px;
  margin: 20px 0;
}
.divide {
  border-top: 1px dashed #d9e5ed;
  padding-top: 5px;
  height: 1px;
}
</style>
