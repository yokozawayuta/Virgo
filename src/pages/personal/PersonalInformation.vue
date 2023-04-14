<template>
    <div class="title">
      <q-icon name="fas fa-sliders-h"></q-icon>
      <span class="personalInformationTitle">&nbsp;&nbsp;{{ $t('$personalList') }}</span>
    </div>
    <div class="mainBox" v-loading="loading">
      <table>
        <thead>
          <tr>
            <th style="width:20px;"></th>
            <th style="width:210px;"></th>
            <th style="width:210px;"></th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>■</td>
            <td>会員ID (ショップID)</td>
            <td>{{ shopIdCopy[0] }}</td>
            <td></td>
          </tr>
          <tr>
            <td>■</td>
            <td>ショップ名</td>
            <td>{{ shopNameCopy[0] }}</td>
            <td></td>
          </tr>
          <tr>
            <td>■</td>
            <td>会社名</td>
            <td>{{ companyNameCopy[0] }}</td>
            <td></td>
          </tr>
          <tr>
            <td>■</td>
            <td>Email</td>
            <td>{{ emailCopy[0] }}</td>
            <td></td>
          </tr>
          <tr>
            <td>■</td>
            <td>利用中の機能</td>
            <td>メンバー</td>
            <td></td>
          </tr>
          <tr v-for="item in itemsCopy" :key="item.name">
            <td></td>
            <td></td>
            <td>{{ item.name }}</td>
            <td>{{ item.limit }}</td>
          </tr>
          <tr>
            <td>■</td>
            <td>利用開始日</td>
            <td>{{ startDateCopy[0] }}</td>
            <td></td>
          </tr>
          <tr>
            <td>■</td>
            <td>利用終了日</td>
            <td>{{ endDateCopy[0] }}</td>
            <td></td>
          </tr>
        </tbody>
      </table>
    </div>
</template>
<script>
import { reactive, toRefs, ref } from 'vue'
import { getInformation } from 'src/api/personalInformation.js'
import { useRouter } from 'vue-router'
export default {
  name: 'NoticeLog',
  components: {},
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      activeNames: undefined
    })

    const shopIdConst = []
    const shopIdCopy = reactive(shopIdConst)
    const shopNameConst = []
    const shopNameCopy = reactive(shopNameConst)
    const companyNameConst = []
    const companyNameCopy = reactive(companyNameConst)
    const emailConst = []
    const emailCopy = reactive(emailConst)
    const itemsConst = []
    const startDateConst = []
    const startDateCopy = reactive(startDateConst)
    const endDateConst = []
    const endDateCopy = reactive(endDateConst)

    const itemsCopy = reactive(itemsConst)
    const loading = ref(true)

    getInformation().then((res) => {
      if (res.data.code === 20000) {
        shopIdCopy.splice(0, itemsCopy.length, ...res.data.data.shopId)
        shopNameCopy.splice(0, itemsCopy.length, ...res.data.data.shopName)
        companyNameCopy.splice(0, itemsCopy.length, ...res.data.data.companyName)
        emailCopy.splice(0, itemsCopy.length, ...res.data.data.email)
        itemsCopy.splice(0, itemsCopy.length, ...res.data.data.item)
        startDateCopy.splice(0, itemsCopy.length, ...res.data.data.startDate)
        endDateCopy.splice(0, itemsCopy.length, ...res.data.data.endDate)
      }
      loading.value = false
    })

    return {
      shopIdCopy,
      shopNameCopy,
      companyNameCopy,
      emailCopy,
      itemsCopy,
      startDateCopy,
      endDateCopy,
      ...toRefs(state)
    }
  }
}
</script>
<style lang="scss" scoped>
.mainBox {
  border: 1px solid #cccccc;
  padding: 15px 15px 15px 15px;
  line-height: 1.42857;
  font-family: 'Noto Sans', sans-serif;
  font-size: 13px;
  background-color: #fafafa;
}
.title {
  margin-bottom: 20px;
  font-size: 18px;
  color:#777
}

</style>
