import { _post } from 'boot/axios'

const NOTICEITEM_URL = {
  CATALOGDROPDOWN: '/notification/catalog-dropdown',
  GETITEMLIST: '/notification/get-item-list',
  CANCELITEMNOTIFICATION: '/notification/cancel-item-notification',
  SETITEMNOTIFICATION: '/notification/set-item-notification'
}
// 获取下拉列表
export function catalogDropDown(params) {
  return _post(NOTICEITEM_URL.CATALOGDROPDOWN, params)
}
// 获取商品列表
export function getItemList(params) {
  return _post(NOTICEITEM_URL.GETITEMLIST, params)
}
// 取消通知商品
export function cancelItemNotification(params) {
  return _post(NOTICEITEM_URL.CANCELITEMNOTIFICATION, params)
}
// 取消通知商品
export function setItemNotification(params) {
  return _post(NOTICEITEM_URL.SETITEMNOTIFICATION, params)
}
