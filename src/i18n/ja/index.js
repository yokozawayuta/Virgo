export default {
  // 报错msg
  $permissionDenied: 'permission denied',
  //
  $condition: '詳細表示条件',
  $result: '結果',
  $market: 'モール',
  $maker: '指定メーカー',
  $addMaker: 'メーカーを追加',
  $maxItems: '最大表示件数',
  $showLevel: 'ジャンルの階層表示',
  $showLevel1: 'ジャンルを横断で表示する',
  $show2Level: '二階層表示',
  $show3Level: '三階層表示',
  $dateRange1: '期間1(Before)',
  $dateRange2: '期間2(After)',
  $search: '検索',
  $category: 'ジャンル',
  $amazonType: '推測アルゴリズム',
  $amazonCalculation1: '旧版',
  $amazonCalculation2: '正式版',
  $amazonCalculation3: 'β版',
  $amazontree: 'カテゴリ構造',
  $amazonCategoryType: 'New（ツリー型））',
  $amazonCategoryType2: 'Original（ネット型）',
  $pleaseChoose: '選択してください',
  $pleaseAddMaker: '指定して下さい',
  $notice1: 'ご注意：この設定は固定されます',
  $notice2: 'を貴社のメーカー名として固定します。',
  $addMakerDialogTitle: '貴社のメーカー名を指定して下さい。（残り {num} 項目）',
  $addMakerDialogTitle2: '貴社のメーカー名を指定して下さい。',
  $addMakerNotice: '一度追加したメーカーは、変更できません。',
  $add: '追加',
  $hasNoticed: '追加済み：',
  $resultMakerName: '検索結果（メーカー名）',
  $choose: '選択',
  $cancel: 'キャンセル',
  $confirm: '確認',
  $confirm2: 'OK',
  $cancel2: 'Cancel',
  $errorMsg: '期間の入力が不正です ', // 待翻译
  $growthLoss: '機会損失グラフ',
  $expectedSales: '追加想定売上',
  $kunit: '千円',
  $noData: 'データが見つかりません',
  $growthLoss2: '売上成長機会',
  $noticeRankp1: '注目', // p1+p2 = 注目Rank
  $noticeRankp2: 'Rank',
  $noticeRankTip: `注目Rankは、市場の伸び率と指定メーカーの伸び率を比較し、機会損失を算出して優先度を付けています。
                  成長しているジャンルにおいて、指定メーカーの伸び率が鈍化している場合ほど上に表示されます。`,
  $notSet: '（Not Set）',
  $categorySales: 'ジャンル売上（千円）',
  $range1: '期間 1',
  $range2: '期間 2',
  $makerSales: '指定メーカー売上（千円）',
  $growth: '成長度',
  $market2: '市場',
  $specification: '指定',
  $growthTip: `ご契約中のジャンルは増減を率で表
            示します。未契約のジャンルの場合は
            空白です。下層のジャンルを契約して
            いる場合は、記号で表示します。
            「成長度 / 市場」とは、期間１と期間
            ２のジャンルの売上の増減を率で表
            したものです。「成長度 / 指定」とは
            、期間 1 と期間 2 の指定メーカーの
            売上の増減を率で表したものです。`,
  $diagnostics: '簡易診断',
  $investmentp1: '投資判断', // p1 + p2 = 投資判断（健全性）
  $investmentp2: '（健全性）',
  $chanceLossp1: '機会損失', // p1 + p2 = 機会損失（千円）
  $chanceLossp2: '（千円）',
  $chanceLossTip: `ご契約中のジャンルは機会損失の数
                  字を表示します。未契約のジャンル
                  の場合は空白です。下層のジャンル
                  を契約している場合は、記号で表示
                  します。機会損失「大 / 中 / 小」の
                  判定基準は以下の通りです。表示さ
                  れている機会損失全体に占めるジャ
                  ンルの機会損失の構成比が、50% 以
                  上の場合は「大」10~49% の場合は
                  「中」10% 未満の場合は「小」と表
                  示されます。`,
  $operation: '操作',
  $next: '下の階層へ',
  $hotShop: '人気ショップ',
  $hotJan: 'JAN別人気商品',
  $price: '価格分布',
  $clevel: '第{num}階層',
  $makerGrowthLoss: 'メーカー売上成長機会',
  $growthAnalysis: '成長機会分析',
  $empty: '空白',
  $delete2: 'を削除します',
  $nomoreAdd: '上限を超えているため、追加できません。', // 待翻译
  $pleaseAddKeyword: 'キーワードを入力してください',
  $hotAsin: 'ASIN別人気商品',
  /// ///
  $shopGrowthLoss: 'ショップ売上成長機会',
  $designatedShop: '指定ショップ',
  $addShop: 'ショップを追加',
  $shopSales: '指定ショップ売上（千円）',
  $addShopNotice: '一度追加したショップは、変更できません。',

  $addShopDialogTitle: '貴社のショップを指定して下さい。（残り {num} 項目）',
  $addShopDialogTitle2: '貴社のショップを指定して下さい。',
  $notice4: 'を貴社のショップ名として固定します',
  $growthTip2: `ご契約中のジャンルは増減を率で表
  示します。未契約のジャンルの場合は
  空白です。下層のジャンルを契約して
  いる場合は、記号で表示します。
  「成長度 / 市場」とは、期間１と期間
  ２のジャンルの売上の増減を率で表
  したものです。「成長度 / 指定」とは
  、期間 1 と期間 2 の指定ショップの
  売上の増減を率で表したものです。`,
  $noticeRankTip2: `注目Rankは、市場の伸び率と指定ショップの伸び率を比較し、機会損失を算出して優先度を付けています。
  成長しているジャンルにおいて、指定ショップの伸び率が鈍化している場合ほど上に表示されます。`,
  $resultShopName: '検索結果（ショップ名）'
}
