export default {
  // 报错msg
  $permissionDenied: '権限がありません',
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
  $amazonCalculation2: 'ver2017',
  $amazonCalculation3: '正式版',
  $amazontree: 'カテゴリ構造',
  $amazonCategoryType: 'New',
  $amazonCategoryType2: 'Original',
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
  $growth: '成長率',
  $market2: '市場',
  $specification: '指定',
  $growthTip: `ご契約中のジャンルは増減を率で表示します。未契約のジャンルの場合は空白です。下層のジャンルを契約して
            いる場合は、記号で表示します。
            「成長率 / 市場」とは、期間１と期間
            ２のジャンルの売上の増減を率で表
            したものです。「成長率 / 指定」とは
            、期間 1 と期間 2 の指定メーカーの
            売上の増減を率で表したものです。`,
  $diagnostics: '簡易診断',
  $investmentp1: '投資判断', // p1 + p2 = 投資判断（健全性）
  $investmentp2: '（健全性）',
  $chanceLossp1: '機会損失', // p1 + p2 = 機会損失（千円）
  $chanceLossp2: '（千円）',
  $chanceLossTip: 'クリックすると説明が表示されます',
  $chanceLossTip2: 'ご契約中のジャンルは機会損失の数字を表示します。未契約のジャンルの場合は空白です。下層のジャンルを契約している場合は、記号で表示します。機会損失「大 / 中 / 小」の判定基準は以下の通りです。表示されている機会損失全体に占めるジャンルの機会損失の構成比が、50% 以上の場合は「大」10~49% の場合は「中」10% 未満の場合は「小」と表示されます。',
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
  「成長率 / 市場」とは、期間１と期間
  ２のジャンルの売上の増減を率で表
  したものです。「成長率 / 指定」とは
  、期間 1 と期間 2 の指定ショップの
  売上の増減を率で表したものです。`,
  $noticeRankTip2: `注目Rankは、市場の伸び率と指定ショップの伸び率を比較し、機会損失を算出して優先度を付けています。
  成長しているジャンルにおいて、指定ショップの伸び率が鈍化している場合ほど上に表示されます。`,
  $resultShopName: '検索結果（ショップ名）',

  $chanceLossTipTableTitle: '簡易診断における判断基準',
  $chanceLossTipTableText:
    '簡易診断は「期間1」と「期間2」を比較から導き出される結果です。',
  $chanceLossTipTableTh1: '列',
  $chanceLossTipTableTh2: '記号',
  $chanceLossTipTableTh3: '判断基準',
  $chanceLossTipTableTh4: '表示優先度',

  $chanceLossTipTableTd11: '投資判断（健全性）',
  $chanceLossTipTableTd12: 'メーカーに課題',
  $chanceLossTipTableTd13: '市場はプラス成長で、指定メーカーはマイナス成長。',
  $chanceLossTipTableTd14: '1',
  $chanceLossTipTableTd22: '〇',
  $chanceLossTipTableTd23: '市場と指定メーカー、どちらもプラス成長。',
  $chanceLossTipTableTd24: '2',
  $chanceLossTipTableTd32: '―',
  $chanceLossTipTableTd33: 'どちらもマイナス成長（計算不可能な場合を含む）。',
  $chanceLossTipTableTd34: '3',
  $chanceLossTipTableTd42: '市場に課題',
  $chanceLossTipTableTd43: '市場はマイナス成長で、指定メーカーはプラス成長。',
  $chanceLossTipTableTd44: '4',

  $chanceLossTipTableTd51: '機会損失（千円）　',
  $chanceLossTipTableTd52: '0以上（色付き）',
  $chanceLossTipTableTd53: '特に機会損失が大きい上位3ジャンル。',
  $chanceLossTipTableTd54: '投資判断をベースに降順表示　　',

  $chanceLossTipTableTd62: '0以上',
  $chanceLossTipTableTd63:
    '市場に対して、指定メーカーの機会損失を千円単位で表示。',
  $chanceLossTipTableTd72: '0',
  $chanceLossTipTableTd73: '指定メーカーの機会損失がない状態。',

  $chanceLossTipTableTd122: 'ショップに課題',
  $chanceLossTipTableTd132: '市場はプラス成長で、指定ショップはマイナス成長。',
  $chanceLossTipTableTd232: '市場と指定ショップ、どちらもプラス成長。',
  $chanceLossTipTableTd432: '市場はマイナス成長で、指定ショップはプラス成長。',
  $chanceLossTipTableTd632:
    '市場に対して、指定ショップの機会損失を千円単位で表示。',
  $chanceLossTipTableTd732: '指定ショップの機会損失がない状態。',
  $paramsInValid: 'パラメータ確認して再度アクセスしてください！',

  // 通知设定
  $noticeSettingTitle: '通知方法と連絡先',
  $noticeSettingEmail: 'メールアドレス',
  $noticeSettingPolicyP1: 'プライバシーポリシー',
  $noticeSettingPolicyP2: '記載の「各サービスに関する情報提供」の目的で利用します。',
  $save: '保存',
  $emailEmpty: 'メールアドレスを入力して下さい。',
  $emailDuplicate: '同じメールアドレスが登録されています。別のメールアドレスをご登録ください。',
  $emailError: '正しいメールアドレスではありません。',
  $noChange: '何も変更されていません。入力内容をご確認下さい。',
  $saveSuccess: '連絡先を保存しました。',
  $saveFail: '保存に失敗しました。しばらく時間をおいてお試し下さい。',
  $logList: '通知一覧',
  $logDate: '日時',
  $logTitle: '表題',
  $itemAll: '商品一覧',
  $isAllColumn: 'カラムをすべて表示',
  $itemNotice: '商品通知',
  $addUpdate: '追加・編集',
  $delete: '解除',
  $itemNameOrUrl: '商品名を入力 or 商品URLを入力',
  $filter: 'フィルター',
  $itemAddTitle: '価格通知条件の編集（残り',
  $noticeDialog: '通知条件を設定して下さい。',
  $minPrice: '円以下',
  $beforeDayPrice: '前日価格の',
  $minPercent: '%以下',
  $deleteNotice: '価格通知を解除',
  $deleteItemNotice: '選択された商品の通知を解除します。',
  $itemImg: '画像',
  $itemName: '商品名',
  $shopName: 'ショップ名',
  $price2: '価格',
  $price3: '平均価格',
  $freePostage: '送料',
  $inventory: '在庫',
  $point: 'ポイント',
  $lastSaleAll: '直近売上指数(千円)・販売量',
  $sales7: '7日売上',
  $sales14: '14日売上',
  $sales30: '30日売上',
  $numUnit: '個',
  $review: 'レビュー',
  $reviewNum: '件数',
  $reviewRate: '評価',
  $addTime: '追加時間',
  $status: 'ステータス',
  $operate: '操作',
  $asin: 'ASIN',
  $visitors: '出品者数',
  $visitors1: '出品',
  $visitors2: '者数',
  $fba: 'FBA',
  $updateTime: 'データ更新日',
  $noticeSetting: '連絡先設定',
  $itemNoticeSetting: '商品通知設定',
  $noticeLog: '通知ログ',
  $salesTootip: 'のランキング順位、レビュー数、価格、トレンドから算出した直近の売上推定値です。',
  $rakuten: '楽天',
  $yahoo: 'Yahoo',
  $amazon: 'Amazon',
  $cancleSuccess: '通知を解除しました',
  $isFreePostage: '込',
  $notFreePostage: '別',
  $isInventory: '有',
  $notInventory: '無',
  $pointUnit: '倍',
  $notice: '通知',
  $addPrice: '価格追跡',
  $addChangeName: '改名追跡',
  $close: 'オフ',
  $open: 'オン',
  $itemDetail: '商品詳細',
  $noNoticeData: '追跡している商品がありません。',
  $itemMove: '商品分析へ移動',
<<<<<<< .mine
  $setSuccess: '商品通知設定に成功しました',
  // shop
  $ShopSituation: 'ショップ情勢',
  $shopAnalysis: 'ショップ分析',
  $shopAdd: 'ショップ追跡',
  $shopDetail: 'ショップ詳細',
  $structuralAnalysis: '構造分析',
  $categoryAnalysis: 'ジャンル分析',
  $itemAdvertisement: '商品別広告解析',
  $advertisementAnalysis: '広告解析'
=======
  $setSuccess: '通知を設定しました'









>>>>>>> .theirs

}
