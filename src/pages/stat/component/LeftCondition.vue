<template>
  <div class="condition">
    <div>
      <p class="title"><q-icon name="fas fa-th"></q-icon>ジャンル</p>
    </div>

    <div>
      <p class="title">ショップ</p>

      <el-select
        v-model="value"
        filterable
        remote
        :remote-method="remoteMethod"
        :loading="shopLoading"
      >
        <el-option
          v-for="item in shopOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </div>

    <div>
      <p class="title">価格</p>
      <el-input></el-input>
      <p class="title">-</p>
      <el-input></el-input>
    </div>

    <div>
      <p class="title">
        年龄<Tooltip
          msg="2021年2月以降の「年齢」別セグメント条件に関しては反映されておりません。過去の情報をご参考下さい。"
        ></Tooltip>
      </p>
      <el-select placeholder="">
        <el-option label="指定しない" :value="0" />
        <el-option label="10~19歳" :value="1" />
        <el-option label="20~29歳" :value="2" />
        <el-option label="30~39歳" :value="3" />
        <el-option label="40~49歳" :value="4" />
        <el-option label="50歳以上" :value="5" />
      </el-select>
    </div>
    <div>
      <p class="title">性別</p>
      <el-select placeholder="">
        <el-option label="指定しない" :value="0" />
        <el-option label="女" :value="1" />
        <el-option label="男" :value="2" />
      </el-select>
    </div>
  </div>
</template>
<script>
import Tooltip from 'src/components/Tooltip'
import { toRefs, reactive } from 'vue'
export default {
  name: 'LeftCondition',
  components: {
    Tooltip
  },
  setup() {
    const shopState = reactive({
      shopLoading: false,
      shopOptions: []
    })
    function remoteMethod(query) {
      console.log(1231)
      if (query) {
        shopState.shopLoading = true
        setTimeout(() => {
          shopState.shopLoading = false
          shopState.ShopOptions = [1, 2, 3]
        }, 200)
      }
    }
    return {
      ...toRefs(shopState),
      remoteMethod
    }
  }
}
</script>
<style lang="scss" scoped>
.condition {
  width: 285px;
  padding: 15px;
  background: white;
  p {
    margin-bottom: 0px;
  }
  .title {
    color: #333;
    font-weight: bold;
    font-size: 14px;
  }
  :deep(.el-select) {
    width: 100%;
  }
  :deep(.el-input__wrapper) {
    border-radius: 4px;
  }
}
</style>
