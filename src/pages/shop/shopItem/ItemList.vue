<template>
  <ConditionFrame icon="fas fa-sliders-h">
        <el-row>
          <el-col :span="8" class="minWidth">
            <span class="label">{{$t('$condition')}}</span>
            <NInputWithBtn
              v-model="shopName"
              buttonLabel="検索"
              @click="handlefilterNoticeShop"
              style="width: 248px"
              placeholder="ショップ名を入力"
            ></NInputWithBtn>
          </el-col>
        </el-row>
      </ConditionFrame>
</template>
<script>
import { defineComponent } from 'vue'
import ConditionFrame from 'src/components/ConditionFrame.vue'
export default defineComponent({
  name: 'ItemList',
  components: [ConditionFrame],
  setup() {
  }
})
</script>
<style scoped lang="scss">
.mainBox {
  border: 1px solid transparent;
  padding: 0 20px 20px 20px;
  background: white;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
}
</style>
