<template>
  <div>
    <div class="b-flex header">
      <div class="dateHeader">时间header</div>
      <div>标题header</div>
    </div>
    <el-collapse v-model="activeNames" @change="handleChange">
      <el-collapse-item name="1">
        <template v-slot:title> <span class="collapseTitle">Consistency</span></template>

        <el-row class="detail">
          <div class="date">时间</div>
          <div>标题</div>
        </el-row>
        <el-row class="detail">
          <div class="date">时间</div>
          <div>标题</div></el-row
        >
        <el-row class="detail">
          <div class="date">时间</div>
          <div>标题</div></el-row
        >
        <el-row class="detail">
          <div class="date">时间</div>
          <div>标题</div></el-row
        >
        <el-row class="detail">
          <div class="date">时间</div>
          <div>标题</div></el-row
        >
      </el-collapse-item>
      <el-collapse-item name="2">
        <template v-slot:title> <span class="collapseTitle">Feedback</span></template>
        <el-row class="detail">
          <div class="date">时间</div>
          <div>标题</div></el-row
        >
        <el-row class="detail">
          <div class="date">时间</div>
          <div>标题</div></el-row
        >
        <el-row class="detail">
          <div class="date">时间</div>
          <div>标题</div></el-row
        >
        <el-row class="detail">
          <div class="date">时间</div>
          <div>标题</div></el-row
        >
        <el-row class="detail">
          <div class="date">时间</div>
          <div>标题</div></el-row
        >
      </el-collapse-item>
    </el-collapse>

     <el-pagination background layout="prev, pager, next" :total="1000" class="b-justify-end "/>
  </div>
</template>
<script>
export default {
  name: 'NoticeLog',
  components: {},
  setup() {
    return {}
  }
}
</script>
<style lang="scss" scoped>
.detail {
  padding: 20px 0px;
  padding-left: 30px;
  border-bottom: 1px solid red;
  display: flex;
}
:deep(.el-collapse-item__header) {
  border-bottom: 1px solid red;
}
:deep(.el-collapse-item__content) {
  padding-bottom: 0;
}
.date {
  width: 200px;
}
.dateHeader {
  width: 230px;
}
.header {
  height: 38px;
  border-bottom: 1px solid red;
}
.collapseTitle {
  flex: 1 0 90%;
  order: 1;
}
:deep(.el-collapse-item__arrow)  {
  margin-left: 8px;
}
</style>
