import { _post } from '@/boot/axios'

export const PURCHASE_URL = {
  DONWLOADBYJANSCODE: 'purchase/download-csv-by-jan',
}

export function getPurchaseList(params) {
  return _post(PURCHASE_URL.DONWLOADBYJANSCODE, params)
}