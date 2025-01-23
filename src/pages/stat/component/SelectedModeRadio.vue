<template>
        <div>
          <span style="font-weight: bold;">モード：</span>
          <el-radio-group 
            v-model="selectedPlan" 
            @change="changeSelectedMode"
            class="custom-radio-group"
          >
            <el-radio label="pro" class="custom-radio">Professional</el-radio>
            <el-radio label="enter" class="custom-radio">Enterprise</el-radio>
          </el-radio-group>
        </div>
</template>

<script>
import {ref} from 'vue'
import { useRouter } from 'vue-router'

export default {

props: {
    currentSetectedPlan: {
        type: String,
        required: true
    }
},

setup(props) {

    const selectedPlan = ref(props.currentSetectedPlan);
    const router = useRouter();

    function changeSelectedMode(value){
        console.log(value)
    // Cpage（選択しているモール）をパラメータに引き継ぐ（typeは引き続ぐと表示できなくなるので除外）
    const cpageQuery = router.currentRoute.value.query?.Cpage ? 
                        { Cpage: router.currentRoute.value.query.Cpage } : {};
    const path = value === 'enter' ? '/statEnt' : '/statPro';
    router.push({ path, query: cpageQuery });
    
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
</style>