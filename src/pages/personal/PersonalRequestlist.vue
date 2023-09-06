<template>
  <div class="title">
    <q-icon name="fas fa-sliders-h"></q-icon>
    <span class="personalInformationTitle">
      &nbsp;&nbsp;{{ $t('$personalRequestList') }}
    </span>
  </div>
  <div v-loading2="loadingRef">
    <ul>
      <li v-for="item in itemRef" :key="item.name">
        <dl>
          <span>{{ item.date }}</span>
          |
          <span>{{ item.title }}</span>
          |
          <span>{{ item.description }}</span>
        </dl>
      </li>
    </ul>
  </div>
</template>

<script>
import { ref } from 'vue'

import { getRequestlist } from 'src/api/personalInformation.js'

export default {
  name: 'PersonalRequestlist',
  components: {},
  setup() {
    const itemRef = ref()
    const loadingRef = ref(true)

    getRequestlist().then((res) => {
      if (res.data.code === 20000) {
        itemRef.value = res.data.data.item
      }
      loadingRef.value = false
    })
    return {
      itemRef
    }
  }
}
</script>

<style lang="scss" scoped>
.title {
  color: #777;
  font-size: 18px;
  margin-bottom: 20px;
}

div {
  border: 1px solid #f00;
}
</style>
