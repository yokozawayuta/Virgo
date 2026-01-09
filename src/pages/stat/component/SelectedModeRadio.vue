<template>
  <div class="mode-container">
    <div>
      <span style="font-weight: bold">{{ $t('$mode') }}：</span>
      <el-radio-group
        v-model="selectedPlan"
        @change="changeSelectedMode"
        class="custom-radio-group"
      >
        <el-radio label="pro" class="custom-radio">Professional</el-radio>
        <el-radio label="ent" class="custom-radio">Enterprise</el-radio>
      </el-radio-group>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

export const RADIO_PLAN_MAP = {
  ent: 'ent',
  pro: 'pro'
}

export default {
  props: {
    currentSelectedPlan: {
      type: String,
      required: true
    }
  },

  setup(props) {
    const selectedPlan = ref(props.currentSelectedPlan)
    const router = useRouter()

    function changeSelectedMode(value) {
      // Cpage（選択しているモール）をパラメータに引き継ぐ（typeは引き続ぐと表示できなくなるので除外）
      const cpageQuery = router.currentRoute.value.query?.Cpage
        ? { Cpage: router.currentRoute.value.query.Cpage }
        : {}
      const path = value === 'ent' ? '/statEnt' : '/statPro'
      router.push({ path, query: cpageQuery })
    }

    return {
      selectedPlan,
      changeSelectedMode
    }
  }
}
</script>
<style>
.custom-radio {
  margin-right: 10px;
}

.mode-container {
  align-items: flex-end;
  display: flex;
}
</style>
