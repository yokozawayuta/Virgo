# 商品検索・キーワード関連 API 仕様（Repo 準拠版）

## 事前情報

| 項目 | 内容 |
| --- | --- |
| Base URL | `/api`（axios baseURL） |
| 認証 | Cookie ベース（`withCredentials: true`） |
| 必須ヘッダー | `Lang: ja|en-us|zh-cn` / `Calculation: <token>` |
| 推奨ヘッダー | `Accept-Language: ja` |
| 日付形式 | `YYYY-MM-DD`（一部 `YYYYMM`） |
| 通貨 | 日本円（整数） |
| 成功レスポンス雛形 | `{ "code": 20000, "message": "", "data": <payload>, "page": <pageInfo?>, "authVersion"?: <number> }` |
| エラーコード方針 | 20001: 処理中 / 300xx: 認証系 / 6000x: 権限・範囲制限 / 70003: タイムアウト |

> 送信形式（重要）
> - 本リポジトリの axios インターセプタにより、すべての POST Body は `{ data: <payload> }` の形で送信され、`ENV in [pre, local, prod]` では RSA で暗号化されます（サーバは `data` を復号・展開）。
> - クライアントは通常どおり本仕様の Body を渡せばよく、ラップと暗号化はフロント層で自動適用されます。

> 必須ヘッダー（重要）
> - `Lang`: UI 言語。既定は `ja`。
> - `Calculation`: マーケット別計算トークン。Body に `market` が含まれる場合はそれを元に付与。`market` が無い場合は URL の `?Cpage=` または UI 状態から決定。
> - ダウンロード系のみ `X-Requested-With: XMLHttpRequest` を付与。

---

## 2. キーワード検索（商品検索内タブ）

- 概要: キーワードで商品を横断検索し、売上/露出/順位などでソート・絞り込み

### 2.1 POST `/item/search-item`

#### Request Body

```json
{
  "market": "rakuten",
  "page": 1,
  "pageSize": 30,
  "sort": { "field": "relevance", "desc": true },
  "date_start": "2025-06-01",
  "date_end": "2025-06-30",
  "filter": {
    "keyword": "ゲーミング ノートPC",
    "matchType": "phrase",
    "mustKeywords": ["RTX"],
    "excludeKeywords": ["中古", "ジャンク"],
    "searchScope": ["title", "attributes"],
    "categoryIds": ["100000/200000"],
    "brandIds": ["BR12345"],
    "shopIds": ["SHP9999"],
    "priceRange": { "from": 50000, "to": 250000 },
    "includeAd": "both",
    "device": "pc",
    "locale": "JP",
    "highlight": true
  }
}
```

| フィールド | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| page | Integer | ✔ | 1 以上 |
| pageSize | Integer | ✔ | 1-100 |
| sort | Object | ✖ | ソート指定 |
| └ field | String | ✖ | `relevance / revenue / totalSales / price / ctr / conversionRate / organicRank / adRank` |
| └ desc | Boolean | ✖ | 降順なら `true` |
| market | String | ✔ | `rakuten / yahoo / amazon` など |
| date_start | String | ✔ | 集計開始日 |
| date_end | String | ✔ | 集計終了日 |
| filter | Object | ✔ | AND 条件 |
| └ keyword | String | ✔ | 検索語（スペース区切り可） |
| └ matchType | String | ✖ | `exact / phrase / broad`（既定: `broad`） |
| └ mustKeywords | Array<String> | ✖ | 必須語（AND） |
| └ excludeKeywords | Array<String> | ✖ | 除外語（NOT） |
| └ searchScope | Array<String> | ✖ | `title / description / attributes`（既定: `["title"]`） |
| └ categoryIds | Array<String> | ✖ | `cid_path` 群 |
| └ brandIds | Array<String> | ✖ |  |
| └ shopIds | Array<String> | ✖ |  |
| └ priceRange | Object `{from,to}` | ✖ | 円 |
| └ includeAd | String | ✖ | `organic / ad / both`（既定: `both`） |
| └ platformId | Integer | ✖ | プラットフォーム識別子 |
| └ locale | String | ✖ | 例: `JP` |
| └ device | String | ✖ | `pc / mobile`（既定: `pc`） |
| └ highlight | Boolean | ✖ | 一致箇所ハイライトを返す |

#### Response Body

```json
{
  "code": 20000,
  "message": "",
  "data": {
    "list": [
      {
        "productId": "ITM_abc123",
        "title": "【RTX4060搭載】ゲーミング ノートPC 15.6型",
        "imageUrl": "https://example.com/img/abc123.jpg",
        "price": 128000,
        "brandId": "BR12345",
        "brandName": "GigaTech",
        "shopId": "SHP9999",
        "shopName": "公式ストア",
        "categoryId": "100000/200000",
        "categoryName": "ノートPC",
        "metrics": {
          "revenue": 883000,
          "totalSales": 25,
          "impressions": 120000,
          "clicks": 4200,
          "ctr": 0.035,
          "conversionRate": 0.006,
          "organicRank": 12,
          "adRank": 3
        },
        "highlight": {
          "title": ["ゲーミング", "ノートPC", "RTX4060"],
          "matchedFields": ["title", "attributes"]
        },
        "lastUpdated": "2025-06-15"
      }
    ]
  },
  "page": { "page": 1, "pageSize": 30, "total": 2874 }
}
```

| フィールド | 型 | 説明 |
| --- | --- | --- |
| productId | String | 商品ID |
| title | String | 商品名 |
| imageUrl | String | 画像URL |
| price | Integer | 価格（円） |
| brandId / brandName | String | ブランド |
| shopId / shopName | String | ショップ |
| categoryId / categoryName | String | カテゴリ |
| metrics | Object | 指標 |
| └ revenue | Integer | 売上金額 |
| └ totalSales | Integer | 販売個数 |
| └ impressions | Integer | 検索インプレッション |
| └ clicks | Integer | クリック数 |
| └ ctr | Float | クリック率 |
| └ conversionRate | Float | CVR |
| └ organicRank | Integer | 自然検索順位（最良） |
| └ adRank | Integer | 広告表示順位（最良） |
| highlight | Object | 一致語と対象フィールド |
| lastUpdated | String | 最終更新日 |

#### ★ 実装時補足（data-api の呼び方）

- 検索本体: `search/query-product-search-list` に `keywords`, `match_type`, `scope`, `dates`, `device`, `locale`, `platform_id`
- 必須/除外語: 可能なら API パラメータで、未対応なら BFF で in-memory フィルタ
- 指標付与: 同 API の impressions/clicks/ctr を使用。売上/販売は `sales/query-sales-list` を `group_by=["item_id"]` で JOIN
- 絞り込み: `categoryIds/brandIds/shopIds/priceRange` は BFF 側で in-memory フィルタ
- ソート: `relevance` は検索 API スコア、それ以外（revenue 等）は BFF で sort
- JOIN: `product/get-basic-info` でタイトル・画像・ブランド・ショップ名を補完
- ページング: 検索 API の IDs を受け BFF 側で `pageSize` スライス

---

## 3. 商品詳細 — ジャンル頻出ワード（旧キーワードレコメンド）

- 概要: 指定商品の関連キーワード候補と、検索・競合・収益性指標を返却

### 3.1 POST `/item/get-keyword-recommend`

#### Request Body

```json
{
  "market": "rakuten",
  "productId": "ITM_abc123",
  "date_start": "2025-06-01",
  "date_end": "2025-06-30",
  "topN": 100,
  "strategy": "auto",
  "minSearchVolume": null,
  "maxCompetitionIndex": null,
  "seedKeywords": [],
  "device": "pc",
  "locale": "JP"
}
```

#### Response Body

```json
{
  "code": 20000,
  "message": "",
  "data": {
    "list": [
      {
        "keyword": "ゲーミングノート",
        "source": "related_search",
        "searchVolume": 54000,
        "competitionIndex": 0.62,
        "clickShare": 0.08,
        "estCtr": 0.045,
        "estCvr": 0.012,
        "estRevenue": 320000,
        "current": { "organicRank": 9, "adRank": 2 },
        "score": 0.78,
        "isTracked": false,
        "lastSeen": "2025-06-15"
      },
      {
        "keyword": "RTX4060 ノート",
        "source": "title_ngram",
        "searchVolume": 18000,
        "competitionIndex": 0.48,
        "clickShare": 0.06,
        "estCtr": 0.052,
        "estCvr": 0.014,
        "estRevenue": 210000,
        "current": { "organicRank": 15, "adRank": null },
        "score": 0.73,
        "isTracked": true,
        "lastSeen": "2025-06-15"
      }
    ]
  }
}
```

| フィールド | 型 | 説明 |
| --- | --- | --- |
| keyword | String | 推奨キーワード |
| source | String | 生成ソース（戦略） |
| searchVolume | Integer | 期間内推定検索ボリューム（合算または平均×期間日数） |
| competitionIndex | Float | 競合度（0-1） |
| clickShare | Float | クリックシェア（当該商品） |
| estCtr / estCvr | Float | 推定 CTR/CVR |
| estRevenue | Integer | 当該商品の推定売上貢献 |
| current | Object | 現在の順位 |
| └ organicRank / adRank | Integer\|null |  |
| score | Float | 推奨スコア（0-1） |
| isTracked | Boolean | 露出追跡登録済みか |
| lastSeen | String | 最新観測日 |

#### ★ 実装時補足（data-api の呼び方）

- 候補生成: `keyword/query-related`（商品ID or seed）/ `keyword/query-category-hot` / `keyword/query-from-title-ngrams`
- 広告由来: `ads/query-search-ads` を `group_by=["keyword"]`
- 指標付与: 検索量 `search/query-keyword-volume`、競合度 `keyword/query-competition-index`
- 商品別クリック/売上: `sales/query-by-keyword-item`（`group_by=["keyword","item_id"]`）
- 現順位: `search/query-rank-list`（`item_id`, `keyword`）
- 追跡済み判定: `item/get-keyword-track-list` を商品IDで引き、キーワード集合で突合
- 推奨スコア例: `0.5*normalized(searchVolume) + 0.3*(1-competition) + 0.2*clickShare`

---

## 4. 商品詳細 — キーワード露出追跡

- 概要: 指定商品のキーワードごとの順位/露出を時系列で管理

### 4.1 POST `/item/set-keyword-track`

- 用途: 追跡キーワードの新規登録・更新（upsert）

#### Request Body

```json
{
  "market": "rakuten",
  "productId": "ITM_abc123",
  "keywords": ["ゲーミングノート", "RTX4060 ノート"],
  "searchType": "both",
  "device": "pc",
  "locale": "JP",
  "schedule": { "enabled": true, "time": "02:30", "timezone": "Asia/Tokyo" },
  "alerts": { "rankDrop": { "enabled": true, "threshold": 10 }, "noImpression": { "enabled": true, "days": 2 } },
  "notes": "主力KW"
}
```

| フィールド | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| keywords | Array<String> | ✔ | 1-500 語 |
| searchType | String | ✖ | `organic / ad / both`（既定: `both`） |
| device / locale / platformId | - | ✖ | 任意 |
| schedule | Object | ✖ | 定期クロール設定（`enabled`, `time: HH:mm`, `timezone`） |
| alerts | Object | ✖ | アラート条件（`rankDrop.threshold`, `noImpression.days`） |
| notes | String | ✖ | 備考 |

#### Response Body

```json
{ "code": 20000, "message": "", "data": { "registered": ["ゲーミングノート", "RTX4060 ノート"], "skipped": [], "nextRunAt": "2025-06-16T02:30:00+09:00" } }
```

### 4.2 POST `/item/get-keyword-track-list`

- 用途: 登録済みキーワード一覧と最新スナップショット

#### Request Body（任意フィルタ）

```json
{ "market": "rakuten", "productId": "ITM_abc123", "page": 1, "pageSize": 100, "status": "active", "searchType": "both", "device": "pc", "locale": "JP" }
```

#### Response Body

```json
{
  "code": 20000,
  "message": "",
  "data": {
    "list": [
      {
        "trackId": "TRK_001",
        "keyword": "ゲーミングノート",
        "searchType": "both",
        "device": "pc",
        "locale": "JP",
        "latest": {
          "checkedAt": "2025-06-15",
          "organicRank": 8,
          "adRank": 2,
          "impressions": 4200,
          "clicks": 160,
          "ctr": 0.038
        },
        "schedule": { "enabled": true, "time": "02:30", "timezone": "Asia/Tokyo" },
        "status": "active",
        "notes": "主力KW"
      }
    ]
  },
  "page": { "page": 1, "pageSize": 100, "total": 2 }
}
```

### 4.3 POST `/item/get-keyword-track-metrics`

- 用途: 時系列メトリクスの取得

#### クエリパラメータ

#### Request Body

```json
{ "market": "rakuten", "trackId": "TRK_001", "date_start": "2025-05-15", "date_end": "2025-06-15", "granularity": "day" }
```

#### Response Body

```json
{
  "code": 20000,
  "message": "",
  "data": {
    "series": [
      {
        "date": "2025-06-01",
        "organicRank": 10,
        "adRank": 3,
        "page": 1,
        "impressions": 260,
        "clicks": 10,
        "ctr": 0.038,
        "adImpressions": 120,
        "adClicks": 6,
        "adCtr": 0.05,
        "revenue": 12000,
        "orders": 3,
        "price": 128000,
        "availability": "in_stock"
      }
    ],
    "total": { "impressions": 4200, "clicks": 160, "adImpressions": 2000, "adClicks": 90, "revenue": 320000, "orders": 25 },
    "average": { "organicRank": 9, "adRank": 2, "ctr": 0.038, "adCtr": 0.045 }
  }
}
```

| フィールド | 型 | 説明 |
| --- | --- | --- |
| series[].date | String | 集計日（/週/月の開始日） |
| series[].organicRank / adRank | Integer\|null |  |
| series[].page | Integer\|null | 最良掲載ページ |
| series[].impressions / clicks / ctr | Integer/Float |  |
| series[].adImpressions / adClicks / adCtr | Integer/Float |  |
| series[].revenue / orders | Integer |  |
| series[].price | Integer | 当日価格の代表値 |
| series[].availability | String | `in_stock / out_of_stock / unknown` |
| total / average | Object | 期間合計・平均 |

### 4.4 POST `/item/update-keyword-track`

- 用途: 追跡設定の変更（スケジュール/アラート/メモ/ステータス）

#### Request Body

```json
{ "market": "rakuten", "trackId": "TRK_001", "status": "paused", "schedule": { "enabled": false }, "alerts": { "rankDrop": { "enabled": false } }, "notes": "繁忙期後に再開" }
```

#### Response Body

```json
{ "code": 20000, "message": "", "data": { "updated": true } }
```

### 4.5 POST `/item/del-keyword-track`

- 用途: 追跡削除

#### Response Body

```json
{ "code": 20000, "message": "", "data": { "deleted": true } }
```

### 4.6 POST `/item/refresh-keyword-track`

- 用途: 即時クロールトリガー（手動計測）

#### Request Body

```json
{ "market": "rakuten", "productId": "ITM_abc123", "keywords": ["ゲーミングノート"], "device": "pc", "locale": "JP" }
```

#### Response Body

```json
{ "code": 20000, "message": "", "data": { "accepted": ["ゲーミングノート"], "runId": "RUN_20250615_023100" } }
```

#### ★ 実装時補足（data-api の呼び方）

- 登録/更新/削除/一覧: `item/set-keyword-track`, `item/update-keyword-track`, `item/del-keyword-track`, `item/get-keyword-track-list`
- 即時クロール: `keyword/track-refresh`（非同期ジョブ発行、`runId` 返却）
- メトリクス: 順位 `search/query-rank-series`、露出 `traffic/query-impressions-series`（keyword × item）、広告 `ads/query-search-ads-series`、売上 `sales/query-by-keyword-item`、価格/在庫 `product/query-sku-daily` を最良 SKU 代表値で集約
- マージ: BFF が date キーで left-join、欠損は null/0 補完
- 集計: `granularity` が week/month の場合は BFF でバケット集計

---

## 5. 補助 API（任意・UI 補助）

### 5.1 POST `/keyword/suggest`

- 用途: サジェスト

#### Request Body

```json
{ "market": "rakuten", "q": "rtx note", "limit": 10, "locale": "JP", "device": "pc" }
```

#### Response Body

```json
{ "code": 20000, "message": "", "data": ["rtx ノート", "rtx4060 ノート", "ゲーミング ノート"] }
```

- 実装補足: `keyword/query-suggest` をそのままプロキシ。`limit` 上限は 20 など

---

## 共通仕様

- ページング: `page: { page, pageSize, total }`
- 並び替え: 未知のフィールド指定は `code=30012`（PARAMSERROR）
- バリデーション:
  - `date_start <= date_end`、期間は最大 366 日を推奨
  - `keywords` 空配列は `code=30012`
- 既定値:
  - `device=pc`, `locale=JP`, `includeAd=both`, `granularity=day`
- 制限:
  - 1 リクエストの `keywords` は最大 500 語
  - `topN` は最大 500
- タイムゾーン: すべて `Asia/Tokyo` を前提（未定の場合は API 側の既定に追従）
- ID 仕様: `productId` はプラットフォーム内一意、`trackId` はシステム生成
- メトリクス定義:
  - ctr = clicks / impressions（0 除算時は 0）
  - conversionRate = orders / clicks（0 除算時は 0）
  - rank は最良順位（数値が小さいほど上位）
- キャッシュ/更新:
  - 検索/順位は日次バッチ + 手動リフレッシュ
  - サジェストは 5 分キャッシュ推奨

> 注記: API 名や data-api 名は仮称のため、既存に合わせてリネーム可能です。

---

## エラーコード（参考）

- 成功: `20000`（SUCCESS）
- 処理中: `20001`（長時間処理時のポーリング用）
- 認証/ログイン系: `30001`〜（例: `30002 UNKNOWN_TOKEN`, `30006 NO_TOKEN`, `31001 NOTLOGIN`）
- パラメータ不正: `30012`（PARAMSERROR）
- 権限・範囲制限: `60001`（CID_NO_AUTH）/ `60002`（DATE_NO_AUTH）/ `60003`（DL_NO_AUTH）
- タイムアウト: `70003`

サーバは `{ code, message, data }` を返し、フロントは `code` の桁・プレフィックスに基づき共通ハンドリング（リダイレクト、トースト表示等）を行います。
