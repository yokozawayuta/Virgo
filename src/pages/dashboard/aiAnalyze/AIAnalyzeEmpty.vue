<template class="empty-ai">
  <div class="empty-text">
    <el-empty description=" " />
    <p>{{ $t('currentlyGenerating') }}</p>
    <p>{{ $t('pleaseWait') }}</p>
  </div>
</template>

<script setup></script>

<style scoped>
.empty-ai {
  width: 100%;
}

.empty-text {
  text-align: center;
  vertical-align: middle;
}
</style>
