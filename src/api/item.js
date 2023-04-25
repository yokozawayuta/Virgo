import { _post } from 'boot/axios'

const ITEM_URL = {
  FOLDERLIST: 'item/list-folder'
}
export async function getFolderList(params) {
  const res = await _post(ITEM_URL.FOLDERLIST, params)
  if (res.data.code === 20000) {
    // console.log(res.data.data)
  }
  return res.data.data
}
