import dayjs from 'dayjs'
// import diffMatchPatch from 'diff_match_patch'

import { $t } from 'src/boot/i18n'
import {
  getSmallImg,
  numFormat,
  generateURL,
  arrayToString,
  getHtml
} from 'src/util'

import Tooltip from 'src/components/Tooltip.vue'

import HtmlText from 'src/pages/shop/component/htmlText.vue'
// const dmp = new diffMatchPatch.diff_match_patch() // eslint-disable-line new-cap

class TableRow {
  constructor(route) {
    this.route = route
    this.market = arrayToString(this.route.query.Cpage) || 'rakuten'
    this.catalogId = Number(arrayToString(this.route.query.catalogId) || '0')
  }

  getTable(trackType) {
    if (trackType === 'price') return this.tableNamePrice()
    if (trackType === 'title') return this.tableNameTitle()

    console.warn('invalid track_type:', trackType)
  }

  // price:[ ショップ名, 商品名, 単品確認, ジャンル, 旧価格, 新価格, 調整日時 ]
  tableNamePrice() {
    return [
      this._shopName(),
      this._itemImage(),
      this._itemName(),
      this._confirmItem(),
      this._categoryName(),
      this._oldPrice(),
      this._newPrice(),
      this._adjustDate('price')
    ]
  }

  // title:[ ショップ名, 新商品名, 単品確認, ジャンル, 旧商品名, 調整日時 ]
  tableNameTitle() {
    return [
      this._shopName(),
      { ...this._itemImage(), label: this._newItemName().label },
      this._newItemName(),
      this._confirmItem(),
      this._categoryName(),
      this._oldItemName(),
      this._adjustDate('title')
    ]
  }

  externalTableLink(url, name) {
    return (
      <a target="_blank" href={url} rel="noopener">
        {name}
      </a>
    )
  }

  categoryList(category) {
    return Object.keys(category || {})?.map((cid, i) => {
      const categoryName = category[cid]
      const href = generateURL({
        path: this.route.path,
        query: {
          Cpage: this.market,
          catalogId: this.catalogId,
          ...this.route.query,
          cid_path: cid,
          page: undefined,
          unique_item_codes: this.route.query?.unique_item_code
            ? this.route.query?.unique_item_code
            : this.route.query?.unique_item_codes
            ? this.route.query?.unique_item_codes
            : undefined
        }
      })

      return (
        <>
          {i !== 0 && <span class="category-split"> » </span>}
          <router-link to={href}>{categoryName}</router-link>
        </>
      )
    })
  }

  _shopName() {
    return {
      label: $t('$shopName'),
      width: 'auto',
      maxWidth: 200,
      render: (h, scope) => {
        return h(() => [
          h(this.externalTableLink(scope.shop_url, scope.shop_title))
        ])
      }
    }
  }

  _itemImage() {
    return {
      label: $t('$itemName'),
      width: 70,
      render: (h, scope) => {
        const image = scope.item_image
        return (
          <img
            src={image && getSmallImg(this.market, image)}
            style="width: 60px"
          />
        )
      }
    }
  }

  _itemName() {
    return {
      label: $t('$itemName'),
      width: 'auto',
      minWidth: 300,
      render: (h, scope) => {
        return h(() => [
          h(this.externalTableLink(scope.item_url, scope.item_title))
        ])
      }
    }
  }

  _newItemName() {
    return {
      label: $t('$newItemName'),
      width: 'auto',
      minWidth: 300,
      render: (h, scope) => {
        return (
          <div class="table-title">
            <a target="_blank" href={scope.item_url}>
              <HtmlText
                text={getHtml(scope.pre_title, scope.after_title, 'new')}
              ></HtmlText>
            </a>
          </div>
        )
        // if (scope?.pre_title == null && scope?.after_title == null) return ''
        // const preTitle = scope.pre_title ?? scope.after_title
        // const itemTitle = scope.after_title ?? scope.pre_title

        // try {
        //   const diffs = dmp.diff_main(preTitle, itemTitle, 0)
        //   const html = diffs.map(([diff, text]) => {
        //     if (diff === 0) return <>{text}</>
        //     if (diff === 1) return <span class="diff-add">{text}</span>
        //     return ''
        //   })
        //   return h(
        //     () => [h(this.externalTableLink(scope.item_url, <>{html}</>))]
        //   )
        // } catch (ex) {
        //   console.warn(ex)
        // }
      }
    }
  }

  _oldItemName() {
    return {
      label: $t('$oldItemName'),
      width: 'auto',
      minWidth: 300,
      render: (_h, scope) => {
        return _h(
          <HtmlText
            text={getHtml(scope.pre_title, scope.after_title, 'pre')}
          ></HtmlText>
        )
        // if (scope?.pre_title == null && scope?.item_title == null) return ''
        // const preTitle = scope.pre_title ?? scope.item_title
        // const itemTitle = scope.item_title ?? scope.pre_title
        // try {
        //   const diffs = dmp.diff_main(itemTitle, preTitle, 0)
        //   const html = diffs.map(([diff, text]) => {
        //     if (diff === 0) return <>{text}</>
        //     if (diff === 1) return <span class="diff-del">{text}</span>
        //     return ''
        //   })
        //   return <>{html}</>
        // } catch (ex) {
        //   console.warn(ex)
        // }
      }
    }
  }

  _confirmItem() {
    return {
      label: $t('$confirmItem'),
      width: 'auto',
      minWidth: 35,
      render: (_h, scope) => {
        const href = generateURL({
          path: this.route.path,
          query: {
            ...this.route.query,
            unique_item_codes: [scope.unique_item_code]
          }
        })
        return (
          <div class="table-title">
            <router-link to={href}>{$t('$confirmItem')}</router-link>
          </div>
        )
      }
    }
  }

  _categoryName() {
    return {
      label: $t('$category'),
      width: 'auto',
      render: (h, scope) => this.categoryList(scope.category)
    }
  }

  _oldPrice() {
    return {
      label: $t('$oldPrice'),
      minWidth: 80,
      fitColumn: true,
      align: 'right',
      render: (h, scope) => numFormat(scope.pre_price)
    }
  }

  _newPrice() {
    return {
      label: $t('$newPrice'),
      width: 'auto',
      minWidth: 80,
      fitColumn: true,
      align: 'right',
      render: (h, scope) => {
        const isUpper = scope.after_price * 1 > scope.pre_price * 1
        const iconClass = isUpper
          ? 'fa fa-2x fa-arrow-up'
          : 'fa fa-2x fa-arrow-down'
        return (
          <>
            {numFormat(scope.after_price)}
            <span className={isUpper ? 'item-arrow-up' : 'item-arrow-down'}>
              {' '}
              <i className={iconClass} />
            </span>
          </>
        )
      }
    }
  }

  _adjustDate(type) {
    let msg = ''
    if (type === 'price') {
      msg = '価格が変更された日'
    } else if (type === 'title') {
      msg = '商品名が変更された日'
    }
    return {
      label: $t('$AdjustDate'),
      headerRender(h, scope) {
        if (msg) {
          return (
            <div>
              <span>{$t('$AdjustDate')}</span>
              <Tooltip msg={msg}></Tooltip>
            </div>
          )
        } else {
          return (
            <div>
              <span>{$t('$AdjustDate')}</span>
            </div>
          )
        }
      },
      width: 'auto',
      render: (h, scope) => dayjs(scope.update_date).format('YYYY-MM-DD')
    }
  }
}

export { TableRow }
