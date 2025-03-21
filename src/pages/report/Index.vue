<template>
  <div style="width: 100%; height: 100%; position: absolute">
    <!-- // if dev,add base url here -->
    <iframe
      src="/v/report/index1.html"
      style="width: 100%; height: 100%; border: none"
    ></iframe>
  </div>
</template>
<script setup>
  import { getCurrentInstance } from "vue";
  const vue3GlobalProperties = getCurrentInstance().appContext.config.globalProperties
  window.vue3GlobalProperties = vue3GlobalProperties
</script>
