import { _post } from 'boot/axios'

const ITEM_URL = {
  ITEMFOLDERLISTFOLDER: 'item/get-catalog-list',
  GETITEMLIST: 'item/get-item-list',
  ADDCATALOG: 'item/add-catalog',
  DELETECATALOG: 'item/delete-catalogs',
  ORDERCATALOG: 'item/order-catalog',
  RENAMECATALOG: 'item/rename-catalog',
  GETITEMINFO: 'item/get-item-info'
}
export async function getItemFolderListFolder(params) {
  const res = await _post(ITEM_URL.ITEMFOLDERLISTFOLDER, params)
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
  return res
}

export async function deleteCatalog(params) {
  const res = await _post(ITEM_URL.DELETECATALOG, params)
  return res
}

export async function orderCatalog(params) {
  const res = await _post(ITEM_URL.ORDERCATALOG, params)
  return res
}

export async function renameCatalog(params) {
  const res = await _post(ITEM_URL.RENAMECATALOG, params)
  return res
}
export function getItemInfo(params) {
  return _post(ITEM_URL.GETITEMINFO, params)
}
