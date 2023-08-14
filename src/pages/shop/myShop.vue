<template>
  <div class="main-box">
    <div class="my-shop">
      <el-row>
        <el-col :span="24">
          <h4>自社ショップ</h4>
        </el-col>
      </el-row>

      <el-row v-loading="isLoading" :gutter="24">
        <el-col :span="8">
          <el-card>
            <template #header>
              <div class="card-header">
                <span size="large">Rakuten</span>
              </div>
            </template>
            <div>
              <ul v-if="rakutenShops.length !== 0">
                <li v-for="shop of rakutenShops" :key="shop.shop_id">
                  {{ shop.shop_title }}
                </li>
              </ul>
              <div v-else>登録している自社ショップがありません</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card>
            <template #header>
              <div class="card-header">
                <span size="large">Amazon</span>
              </div>
            </template>
            <div>
              <ul v-if="amazonShops.length !== 0">
                <li v-for="shop of amazonShops" :key="shop.shop_id">
                  {{ shop.shop_title }}
                </li>
              </ul>
              <div v-else>登録している自社ショップがありません</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card>
            <template #header>
              <div class="card-header">
                <span size="large">Yahoo</span>
              </div>
            </template>
            <div>
              <ul v-if="yahooShops.length !== 0">
                <li v-for="shop of yahooShops" :key="shop.shop_id">
                  {{ shop.shop_title }}
                </li>
              </ul>
              <div v-else>登録している自社ショップがありません</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
      <el-divider />
      <el-row justify="center">
        <el-col :span="8" :offset="8">
          <NButton @click="openTicket">変更申請</NButton>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'

import { ElMessage, ElRow, ElCol } from 'element-plus'

import { NButton } from 'src/components'

const Mock = require('mockjs')
const rakutenShops = ref([])
const amazonShops = ref([])
const yahooShops = ref([])
const isLoading = ref(true)

const getMyShops = async () => {
  try {
    const response = Mock.mock({
      code: 20000,
      message: 'ok',
      success: true,
      data: {
        rakuten_shops: [
          {
            shop_id: 'fdi3d',
            shop_title: 'AAA楽天'
          },
          {
            shop_id: 'dggrcf',
            shop_title: 'コーヒーショップ楽天'
          }
        ],
        amazon_shops: [],
        yahoo_shops: [
          {
            shop_id: 'fdi3d',
            shop_title: 'コーヒーショップYahoo店'
          }
        ]
      }
    })
    rakutenShops.value = response.data.rakuten_shops
    amazonShops.value = response.data.amazon_shops
    yahooShops.value = response.data.yahoo_shops
  } catch (e) {
    ElMessage('通信に失敗しました。')
  }
  isLoading.value = false
}

const openTicket = () => {
  const url =
    'https://docs.google.com/forms/d/1Srp9vMRvb9ZFk3_qZt8aQn0KUkWb6lPMTJE8sBQf4kQ/'
  window.open(url, '_blank')
}

onMounted(() => {
  getMyShops()
})
</script>
