<template>
  <div class="main-box">
    <div class="my-shop">
      <el-row>
        <el-col :span="24">
          <BannerLayout>
            <h4>{{ $t('$ownShop') }}</h4>
          </BannerLayout>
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
              <div v-else>{{ $t('$noRegisteredShop') }}</div>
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
              <div v-else>{{ $t('$noRegisteredShop') }}</div>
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
              <div v-else>{{ $t('$noRegisteredShop') }}</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
      <el-divider />
      <el-row justify="center">
        <el-col :span="8" :offset="8">
          <NButton @click="openTicket">{{ $t('$changeRequest') }}</NButton>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'

import { ElMessage, ElRow, ElCol } from 'element-plus'

import { getMyShop } from '@/api/company'
import { $t } from '@/boot/i18n'
import { NButton } from '@/components'
import BannerLayout from '@/layouts/BannerLayout.vue'
// const Mock = require('mockjs')
const rakutenShops = ref([])
const amazonShops = ref([])
const yahooShops = ref([])
const isLoading = ref(true)

const getMyShops = async () => {
  try {
    const { data } = await getMyShop()

    rakutenShops.value = data.data.rakuten
    amazonShops.value = data.data.amazon
    yahooShops.value = data.data.yahoo
  } catch (e) {
    ElMessage.error($t('$errorMessage'))
  }
  isLoading.value = false
}

const openTicket = () => {
  const url =
    'https://docs.google.com/forms/d/e/1FAIpQLSfbWzLe8Lfdr1cVZbCdYGlLZZCnIEMNvRXY-Faug_DAHhdvFQ/viewform'
  window.open(url, '_blank')
}

onMounted(() => {
  getMyShops()
})
</script>
