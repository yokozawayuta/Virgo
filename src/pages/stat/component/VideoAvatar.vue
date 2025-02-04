<template>
  <div class="chatbot-dialog">
    <iframe
      src="https://nint-nakagawa.click:8086/"
      class="iframe-style"
    ></iframe>
  </div>
</template>

<style scoped>
.chatbot-dialog {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 420px;
  height: 300px;
  border: 1px solid #ddd;
  background-color: white;
  box-shadow: 0 2px 3px rgba(0, 0, 0, 0.15);
  padding: 10px;
}

.iframe-style {
  width: 400px;
  height: 300px;
  border: none;
}
</style>
