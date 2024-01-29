import { _post } from 'boot/axios'
import { ElMessage } from 'element-plus'

import { isDateIntervalExceedsOneYear } from 'src/util/date'
import { NDownLoad } from 'src/util/download'
import { open, close } from 'src/util/loading.js'
export const SHOP_URL = {
  GETITEMLISTTRACK: '/shop/get-item-list-track',
  GETITEMLIST: '/shop/get-item-list',
  GETCOMPARESHOPITEMS: '/shop/get-compare-shop-items',
  MARKETINGTRACK: '/marketing/get-track-data',
  GETTRACKDATA: '/shop/get-track-data',
  GETSALESTOTAL: '/shop/get-sales-total',
  GETTOPITEMLIST: '/marketing/get-top-item-list',
  GETANALYSISITEMAD: '/marketing/get-analysis-item-ad',
  GETANALYSISITEMDETAIL: '/marketing/get-analysis-item-detail',
  GETANALYSISITEMList: '/marketing/get-analysis-item-list',
  GETSHOPSCALESALES: '/shop/get-shop-scale-sales',
  GETTRENDDETAIL: '/shop/get-trend-detail',
  NOTICESHOPITEM: '/shop/notice-shop-item',
  GETDATERANGE: '/auth/get-date-range',
  GETAMAZONITEMTREND: '/shop/get-amazon-item-trend'
}

//  改名追击， 价格追击列表
export function getItemListTrack(params) {
  return _post(SHOP_URL.GETITEMLISTTRACK, params)
}
//  店铺详细
export function getItemList(params) {
  return _post(SHOP_URL.GETITEMLIST, params)
}
// 获取店铺比较商品数据
export function getCompareShopItems(params) {
  return _post(SHOP_URL.GETCOMPARESHOPITEMS, params)
}
// 获取店铺追击数据
export function getTrackData(params) {
  return _post(SHOP_URL.GETTRACKDATA, params)
}
// 获取marketing店铺追击数据
export function getTrack(params) {
  return _post(SHOP_URL.MARKETINGTRACK, params)
}
// 获取构造分析
export function getSalesTotal(params) {
  return _post(SHOP_URL.GETSALESTOTAL, params)
}
// 获取商品别广告解析
export function getTopItemList(params) {
  return _post(SHOP_URL.GETTOPITEMLIST, params)
}
// 获取店铺详细下商品别下钻 商品广告
export function getAnalysisItemAd(params) {
  return _post(SHOP_URL.GETANALYSISITEMAD, params)
}
// 获取店铺详细下商品别下钻 广告解析
export function getAnalysisItemDetail(params) {
  return _post(SHOP_URL.GETANALYSISITEMDETAIL, params)
}
// 获取店铺详细下广告解析下 商品别广告解析
export function getAnalysisItemList(params) {
  return _post(SHOP_URL.GETANALYSISITEMList, params)
}
// 获取店铺情势详细日，月接口
export function getTrendDetail(params) {
  return _post(SHOP_URL.GETTRENDDETAIL, params)
}
// 获取比较店铺类目
export function getShopScaleSales(params) {
  if (!params.show_type) {
    params.show_type = 'sales'
  }
  if (params.show_type === 's_item_count') {
    if (isDateIntervalExceedsOneYear(params.date_start, params.date_end)) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })

      return Promise.reject('')
    }
  }

  return new Promise((resolve, reject) => {
    let timeout = 0
    const func = () => {
      _post(SHOP_URL.GETSHOPSCALESALES, params)
        .then((res) => {
          if (res.data.code === 20000) {
            resolve(res)
          } else if (res.data.code === 20001) {
            if (timeout >= 20) {
              ElMessage.warning(
                'リクエストがタイムアウトしました。後でもう一度お試しください。!'
              )
              reject('')
            } else {
              setTimeout(() => {
                // 在2秒后执行
                timeout++
                func()
              }, 3000)
            }
          } else {
            resolve(res)
          }
        })
        .catch((res) => {
          reject(res)
        })
    }
    func()
  })
}

export function dlGetShopScaleSales(params, type) {
  open()
  if (params.show_type === 's_item_count') {
    if (isDateIntervalExceedsOneYear(params.date_start, params.date_end)) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })
      close()
      return
    }
  }
  let timeout = 0
  const func = async () => {
    try {
      const result = await NDownLoad(params, SHOP_URL.GETSHOPSCALESALES, type)
      if (result === 20001) {
        if (timeout >= 20) {
          ElMessage.warning(
            'リクエストがタイムアウトしました。後でもう一度お試しください。!'
          )
          close()
        } else {
          setTimeout(() => {
            // 在2秒后执行
            timeout++
            func()
          }, 3000)
        }
      } else {
        close()
      }
    } catch (error) {
      close()
    }
  }
  func()
}
// 关注\取消关注商品接口
export function noticeShopItem(params) {
  return _post(SHOP_URL.NOTICESHOPITEM, params)
}
// 关注\取消关注商品接口
export function getDateRange(params) {
  return _post(SHOP_URL.GETDATERANGE, params)
}
// 亚马逊店铺商品详细
export function getAmazonItemTrend(params) {
  params.market = 'amazon'
  return _post(SHOP_URL.GETAMAZONITEMTREND, params)
}
