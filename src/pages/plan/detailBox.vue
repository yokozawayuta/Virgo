<template>
  <el-container id="detailBox">
    <el-header class="boxTitle">
      <q-icon name="fas fa-sliders-h"></q-icon>
      <span class="boxTitleText">{{ $t('$planDetail') }}</span>
    </el-header>
    <el-main>
      <el-card>
        <template #header>
          <div class="cardHeader">plan detail</div>
        </template>
        <div class="cardContent">plan content</div>
      </el-card>
    </el-main>
  </el-container>
</template>

<script setup></script>

<style lang="scss" scoped>
.boxTitleText {
  margin-left: 10px;
}

.cardHeader {
  display: flex;
  justify-content: space-between;
}

.cardContent {
  height: 500px;
}
</style>
