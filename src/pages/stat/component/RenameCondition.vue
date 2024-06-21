<script setup>
defineProps({
  scope: {}
})

const rename = (index) => {
  console.log('rename' + index)
}
</script>
<template>
  <el-button size="small" @click="rename(scope.$index)">{{ $t('$change') }}</el-button>
</template>
<style scoped lang="scss">
</style>
