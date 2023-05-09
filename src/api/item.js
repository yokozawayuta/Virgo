import { _post } from 'boot/axios'

const ITEM_URL = {
  ITEMFOLDERLISTFOLDER: 'item/get-catalog-list',
  GETITEMLIST: 'item/get-item-list',
  ADDCATALOG: 'item/add-catalog',
  DELETECATALOG: 'item/delete-catalogs',
  ORDERCATALOG: 'item/order-catalog'
}
export async function getItemFolderListFolder(params) {
  console.log(params)

  const res = await _post(ITEM_URL.ITEMFOLDERLISTFOLDER, params)
  if (res.data.code === 20000) {
    console.log(res.data)
  }
  return res
}
export async function getItemList(params) {
  const res = await _post(ITEM_URL.GETITEMLIST, params)
  if (res.data.code === 20000) {
    // console.log(res.data.data)
  }
  return res
}
export async function addCatalog(params) {
  const res = await _post(ITEM_URL.ADDCATALOG, params)
  if (res.data.code === 20000) {
    // console.log(res.data .data)
  }
  return res
}

export async function deleteCatalog(params) {
  // console.log(params)
  const res = await _post(ITEM_URL.DELETECATALOG, params)
  if (res.data.code === 20000) {
    console.log(res.data.data)
  }
  return res
}

export async function orderCatalog(params) {
  // console.log(params)
  const res = await _post(ITEM_URL.ORDERCATALOG, params)
  if (res.data.code === 20000) {
    console.log(res.data.data)
  }
  return res
}
