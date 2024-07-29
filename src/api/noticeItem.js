import Validator from './validator'

import { _post } from '@/boot/axios'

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
  const rules = []
  rules.push({
    key: 'trigger_value',
    rules: ['maxNumber'],
    errorHandle: 'errorMax'
  })
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject() // need catch the error   like api().then().catch(()=>{ //do nothing //})
  }
  return _post(NOTICEITEM_URL.SETITEMNOTIFICATION, params)
}
