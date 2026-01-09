<template>
  <div class="success-page">
    <div class="success-screen">
      <div class="success-icon">
        <font-awesome-icon :icon="['fas', 'check-circle']" />
      </div>
      <div class="success-message">
        {{ $t('$agreementSuccessMessage1') }}
        <br />
        {{ $t('$agreementSuccessMessage2') }}
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Index',
  setup() {
    return {}
  }
}
</script>

<style scoped>
.success-page {
  align-items: center;
  display: flex;
  height: 100vh;
  justify-content: center;
  padding: 20px;
}

.success-screen {
  align-items: center;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px hsl(0deg 0% 0% / 10%);
  display: flex;
  flex-direction: column;
  justify-content: center;
  max-width: 600px;
  min-height: 300px;
  padding: 40px;
  text-align: center;
  width: 100%;
}

.success-icon {
  margin-bottom: 30px;
}

.success-icon svg {
  color: #67c23a;
  font-size: 100px;
  height: 100px;
  width: 100px;
}

.success-message {
  color: #333;
  font-size: 20px;
  font-weight: 500;
  line-height: 1.6;
}
</style>
