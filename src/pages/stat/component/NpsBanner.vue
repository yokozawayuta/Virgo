<template>
  <div v-for="(banner,key) in npsBannerList" :key="key">
    <a :href="banner.url" target="_blank">
      <img :src="banner.src" alt="アンケート" style="height: 38px;"/>
    </a>
  </div>
</template>
<script>
import { reactive, toRefs,getCurrentInstance } from 'vue'

export default {
  name: 'NpsBanner',
  components: {},
  props: {},
  emits: [],
  setup(props, { emit }) {
    const state = reactive({
      npsBannerList: [
        {
          src:require('src/assets/img/nps.png'),
          url:'https://share.hsforms.com/1hz9tVFQISBWacrJr-Apcng3vplx',
        },
      ]
    })

    // Get the user's survey status
    function getSurveyStatus(){
      const instance = getCurrentInstance();
      instance?.appContext.config.globalProperties.$axios({
        method: 'get',
        url: `${process.env.BASEURL}/survey/surveystatus`,
        headers: {'Content-Type': 'application/json'}
      }).then(function (res) {
        if(res.data?.status){
          state.npsBannerList.push(
            {
              src:require('src/assets/img/survey.png'),
              url:`${process.env.BASEURL}/survey/survey`,
            }
          )
        }
      })
    }
    getSurveyStatus()

    return {
      ...toRefs(state),
    }
  }
}
</script>