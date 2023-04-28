import { _post } from 'boot/axios'

const ITEM_URL = {
  GETITEMLIST: 'item/get-item-list'
}
export async function getItemList(params) {
  const res = await _post(ITEM_URL.GETITEMLIST, params)
  if (res.data.code === 20000) {
    // console.log(res.data.data)
  }
  return res
}
