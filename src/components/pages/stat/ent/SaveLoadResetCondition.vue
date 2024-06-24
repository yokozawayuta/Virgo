<script setup>
import { ref, provide } from 'vue'

import ButtonGroup from 'src/components/pages/stat/ent/partials/ButtonGroup.vue'
import SavedDialog from 'src/components/pages/stat/ent/partials/SavedDialog.vue'

defineProps({
  condition: {}
})

const emits = defineEmits(['updateCondition'])

const popoverRef = ref()
const popover2Ref = ref()
const showDialogRef =ref(false)

const items = ref([
        {
          title: "新規条件1",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            market: "rakuten",
            product_type: "ent",
            cid_path: "1#0@1#100371@",
            date_start: "2024-01",
            date_end: "2024-01",
            price_start: "1",
            price_end: "200000",
            maker_title: "ユナイテッドアローズ/UNITED ARROWS",
            shop_title: "Rakuten Fashion",
            unique_shop_code: "1#:@stylife",
            brand_title: "",
            brand_id: "",
            gender: "0",
            calculation: "v3",
            genre_name: "レディースファッション",
          }
        },
        {
          title: "新規条件2",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            market: "",
            product_type: "",
            cid_path: "",
            date_start: "",
            date_end: "",
            price_start: "",
            price_end: "",
            maker_title: "",
            shop_title: "",
            unique_shop_code: "",
            brand_title: "",
            brand_id: "",
            gender: "",
            calculation: "",
            genre_name: "",
          }
        },
        {
          title: "新規条件3",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            market: "",
            product_type: "",
            cid_path: "",
            date_start: "",
            date_end: "",
            price_start: "",
            price_end: "",
            maker_title: "",
            shop_title: "",
            unique_shop_code: "",
            brand_title: "",
            brand_id: "",
            gender: "",
            calculation: "",
            genre_name: "",
          }
        },
        {
          title: "新規条件4",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            market: "",
            product_type: "",
            cid_path: "",
            date_start: "",
            date_end: "",
            price_start: "",
            price_end: "",
            maker_title: "",
            shop_title: "",
            unique_shop_code: "",
            brand_title: "",
            brand_id: "",
            gender: "",
            calculation: "",
            genre_name: "",
          }
        },
        {
          title: "新規条件5",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            market: "",
            product_type: "",
            cid_path: "",
            date_start: "",
            date_end: "",
            price_start: "",
            price_end: "",
            maker_title: "",
            shop_title: "",
            unique_shop_code: "",
            brand_title: "",
            brand_id: "",
            gender: "",
            calculation: "",
            genre_name: "",
          }
        },
        {
          title: "新規条件6",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別あああああああああああああああ",
          createdAt: "2024-06-20",
          saveData: {
            market: "",
            product_type: "",
            cid_path: "",
            date_start: "",
            date_end: "",
            price_start: "",
            price_end: "",
            maker_title: "",
            shop_title: "",
            unique_shop_code: "",
            brand_title: "",
            brand_id: "",
            gender: "",
            calculation: "",
            genre_name: "",
          }
        },
        {
          title: "新規条件7",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            market: "",
            product_type: "",
            cid_path: "",
            date_start: "",
            date_end: "",
            price_start: "",
            price_end: "",
            maker_title: "",
            shop_title: "",
            unique_shop_code: "",
            brand_title: "",
            brand_id: "",
            gender: "",
            calculation: "",
            genre_name: "",
          }
        },
        {
          title: "新規条件8",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            market: "",
            product_type: "",
            cid_path: "",
            date_start: "",
            date_end: "",
            price_start: "",
            price_end: "",
            maker_title: "",
            shop_title: "",
            unique_shop_code: "",
            brand_title: "",
            brand_id: "",
            gender: "",
            calculation: "",
            genre_name: "",
          }
        },
        {
          title: "新規条件9",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            market: "",
            product_type: "",
            cid_path: "",
            date_start: "",
            date_end: "",
            price_start: "",
            price_end: "",
            maker_title: "",
            shop_title: "",
            unique_shop_code: "",
            brand_title: "",
            brand_id: "",
            gender: "",
            calculation: "",
            genre_name: "",
          }
        },
        {
          title: "新規条件10",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            market: "",
            product_type: "",
            cid_path: "",
            date_start: "",
            date_end: "",
            price_start: "",
            price_end: "",
            maker_title: "",
            shop_title: "",
            unique_shop_code: "",
            brand_title: "",
            brand_id: "",
            gender: "",
            calculation: "",
            genre_name: "",
          }
        },
        {
          title: "新規条件11",
          description: "ジャンル/期間/メーカー/ブランド/ショップ/価格/性別",
          createdAt: "2024-06-20",
          saveData: {
            market: "",
            product_type: "",
            cid_path: "",
            date_start: "",
            date_end: "",
            price_start: "",
            price_end: "",
            maker_title: "",
            shop_title: "",
            unique_shop_code: "",
            brand_title: "",
            brand_id: "",
            gender: "",
            calculation: "",
            genre_name: "",
          }
        }
      ])

const hidePopover = () => {
  if (popoverRef.value) {
    popoverRef.value.hide()
  }
}

const hidePopover2 = () => {
  if (popover2Ref.value) {
    popover2Ref.value.hide()
  }
}

const load = (index) => {
  emits('updateCondition', items.value[index].saveData)
  if (showDialogRef.value) {
    showDialogRef.value = false
  }
}

const deleteData = (index) => {
  items.value.splice(index, 1)
}

const openDialog = () => {
  hidePopover()
  showDialogRef.value = true
}

const closeDialog = () => {
  showDialogRef.value = false
}

const updateItems = (newData) => {
  items.value = newData
}
provide('updateItems', updateItems)
</script>
<template>
  <!-- {{ condition }} -->
  <ButtonGroup
    :items="items"
    @load="load"
    @hidePopover="hidePopover"
    @hidePopover2="hidePopover2"
    @openDialog="openDialog"
  ></ButtonGroup>
  <SavedDialog
    @deleteData="deleteData"
    @closeDialog="closeDialog"
    :items="items"
    :showDialogRef="showDialogRef"
  >
  </SavedDialog>
</template>
