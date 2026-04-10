<template>
  <div class="bg">
    <div class="tiny-box">
      <div class="head">価格シミュレーションフォーム</div>
      <p class="red text-center" v-if="type === 'ENT' && entNum === 0">
        業種分析(Enterprise)を1本以上お選びください
      </p>
      <p class="red text-center" v-else-if="type === 'PRO' && monthFee < 60000">
        最低消費 60,000円
      </p>
      <p class="red text-center">
        この価格シミュレーションフォームで算出される金額は概算見積金額です。別途担当営業が提示する見積書が最終的な請求金額となります。
      </p>

      <div class="list">
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">コース</el-col>
          <el-col :span="4" class="text-right"></el-col>
          <el-col :span="5" class="text-center">
            <el-select v-model="type" placeholder=" ">
              <el-option label="Professional" value="PRO" />
              <el-option label="Enterprise" value="ENT" />
            </el-select>
          </el-col>
          <el-col :span="4" class="text-right"></el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right"></el-col>
          <el-col :span="4" class="text-right">単価</el-col>
          <el-col :span="5" class="num">本数</el-col>
          <el-col :span="4" class="text-right">価格</el-col>
        </el-row>

        <!-- Rakuten -->
        <el-row class="market">
          <el-col :span="4" :offset="3">Rakuten</el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            業種分析(Professional)
          </el-col>
          <el-col :span="4" class="text-right">￥30,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="rakuten.category_num"
              size="small"
              :min="0"
              @change="changeValue('rakuten', 'category', 30000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(rakuten.category_fee) }}
          </el-col>
        </el-row>

        <el-row v-if="type === 'ENT'">
          <el-col :span="5" :offset="3" class="text-right">
            業種分析(Enterprise)
          </el-col>
          <el-col :span="4" class="text-right">￥100,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="rakuten.category_ent_num"
              size="small"
              :min="0"
              @change="changeValue('rakuten', 'category_ent', 100000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(rakuten.category_ent_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">商品調査</el-col>
          <el-col :span="4" class="text-right">￥15,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="rakuten.item_survey_num"
              size="small"
              :min="0"
              @change="changeValue('rakuten', 'item_survey', 15000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(rakuten.item_survey_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">調査店舗</el-col>
          <el-col :span="4" class="text-right">￥5,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="rakuten.shop_survey_num"
              size="small"
              :min="0"
              @change="changeValue('rakuten', 'shop_survey', 5000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(rakuten.shop_survey_fee) }}
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right"></el-col>
          <el-col :span="4" class="text-right">-</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="rakutenShopNum"
              size="small"
              :min="0"
              :readonly="true"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">-</el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            プレミアムショップ（ゴールド）
          </el-col>
          <el-col :span="4" class="text-right">￥100,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="rakuten.gold_shop_num"
              size="small"
              :min="0"
              @change="changeValue('rakuten', 'gold_shop', 100000)"
            />
            ショップ
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(rakuten.gold_shop_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            プレミアムショップ（シルバー）
          </el-col>
          <el-col :span="4" class="text-right">￥50,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="rakuten.silver_shop_num"
              size="small"
              :min="0"
              @change="changeValue('rakuten', 'silver_shop', 50000)"
            />
            ショップ
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(rakuten.silver_shop_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="21" :offset="3" class="text-left">
            ※プレミアムショップについては
            <a
              href="https://nint.notion.site/1bb173b0087881d38e05e0964325f6ca"
              target="_blank"
            >
              こちら
            </a>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            商品分析(500アイテム)
          </el-col>
          <el-col :span="4" class="text-right">-</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="rakutenItem500Num"
              size="small"
              :min="0"
              :readonly="true"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">-</el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            商品分析(100アイテム)
          </el-col>
          <el-col :span="4" class="text-right">-</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="rakutenItem100Num"
              size="small"
              :min="0"
              :readonly="true"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">-</el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            商品分析(100アイテム)
          </el-col>
          <el-col :span="4" class="text-right">￥5,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="rakuten.item_num"
              size="small"
              :min="0"
              @change="changeValue('rakuten', 'item', 5000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(rakuten.item_fee) }}
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            キーワード追跡(50枠)
          </el-col>
          <el-col :span="4" class="text-right">￥5,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="rakuten.keyword_track_num"
              size="small"
              :min="0"
              @change="changeValue('rakuten', 'keyword_track', 5000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(rakuten.keyword_track_fee) }}
          </el-col>
        </el-row>

        <!-- yahoo -->
        <el-row class="market">
          <el-col :span="4" :offset="3">Yahoo</el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            業種分析(Professional)
          </el-col>
          <el-col :span="4" class="text-right">￥30,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="yahoo.category_num"
              size="small"
              :min="0"
              @change="changeValue('yahoo', 'category', 30000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(yahoo.category_fee) }}
          </el-col>
        </el-row>

        <el-row v-if="type === 'ENT'">
          <el-col :span="5" :offset="3" class="text-right">
            業種分析(Enterprise)
          </el-col>
          <el-col :span="4" class="text-right">￥100,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="yahoo.category_ent_num"
              size="small"
              :min="0"
              @change="changeValue('yahoo', 'category_ent', 100000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(yahoo.category_ent_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">商品調査</el-col>
          <el-col :span="4" class="text-right">￥15,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="yahoo.item_survey_num"
              size="small"
              :min="0"
              @change="changeValue('yahoo', 'item_survey', 15000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(yahoo.item_survey_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">調査店舗</el-col>
          <el-col :span="4" class="text-right">￥5,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="yahoo.shop_survey_num"
              size="small"
              :min="0"
              @change="changeValue('yahoo', 'shop_survey', 5000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(yahoo.shop_survey_fee) }}
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right"></el-col>
          <el-col :span="4" class="text-right">-</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="yahooShopNum"
              size="small"
              :min="0"
              :readonly="true"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">-</el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            プレミアムショップ（ゴールド）
          </el-col>
          <el-col :span="4" class="text-right">￥100,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="yahoo.gold_shop_num"
              size="small"
              :min="0"
              @change="changeValue('yahoo', 'gold_shop', 100000)"
            />
            ショップ
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(yahoo.gold_shop_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            プレミアムショップ（シルバー）
          </el-col>
          <el-col :span="4" class="text-right">￥50,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="yahoo.silver_shop_num"
              size="small"
              :min="0"
              @change="changeValue('yahoo', 'silver_shop', 50000)"
            />
            ショップ
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(yahoo.silver_shop_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="21" :offset="3" class="text-left">
            ※プレミアムショップについては
            <a
              href="https://nint.notion.site/1bb173b0087881d38e05e0964325f6ca"
              target="_blank"
            >
              こちら
            </a>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            商品分析(500アイテム)
          </el-col>
          <el-col :span="4" class="text-right">-</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="yahooItem500Num"
              size="small"
              :min="0"
              :readonly="true"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">-</el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            商品分析(100アイテム)
          </el-col>
          <el-col :span="4" class="text-right">-</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="yahooItem100Num"
              size="small"
              :min="0"
              :readonly="true"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">-</el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            商品分析(100アイテム)
          </el-col>
          <el-col :span="4" class="text-right">￥5,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="yahoo.item_num"
              size="small"
              :min="0"
              @change="changeValue('yahoo', 'item', 5000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(yahoo.item_fee) }}
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            キーワード追跡(50枠)
          </el-col>
          <el-col :span="4" class="text-right">￥5,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="yahoo.keyword_track_num"
              size="small"
              :min="0"
              @change="changeValue('yahoo', 'keyword_track', 5000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(yahoo.keyword_track_fee) }}
          </el-col>
        </el-row>

        <!-- amazon -->
        <el-row class="market">
          <el-col :span="4" :offset="3">Amazon</el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            業種分析(Professional)
          </el-col>
          <el-col :span="4" class="text-right">￥30,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="amazon.category_num"
              size="small"
              :min="0"
              @change="changeValue('amazon', 'category', 30000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(amazon.category_fee) }}
          </el-col>
        </el-row>

        <el-row v-if="type === 'ENT'">
          <el-col :span="5" :offset="3" class="text-right">
            業種分析(Enterprise)
          </el-col>
          <el-col :span="4" class="text-right">￥100,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="amazon.category_ent_num"
              size="small"
              :min="0"
              @change="changeValue('amazon', 'category_ent', 100000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(amazon.category_ent_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">商品調査</el-col>
          <el-col :span="4" class="text-right">￥15,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="amazon.item_survey_num"
              size="small"
              :min="0"
              @change="changeValue('amazon', 'item_survey', 15000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(amazon.item_survey_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">調査店舗</el-col>
          <el-col :span="4" class="text-right">￥5,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="amazon.shop_survey_num"
              size="small"
              :min="0"
              @change="changeValue('amazon', 'shop_survey', 5000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(amazon.shop_survey_fee) }}
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right"></el-col>
          <el-col :span="4" class="text-right">-</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="amazonShopNum"
              size="small"
              :min="0"
              :readonly="true"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">-</el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            プレミアムショップ（ゴールド）
          </el-col>
          <el-col :span="4" class="text-right">￥100,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="amazon.gold_shop_num"
              size="small"
              :min="0"
              @change="changeValue('amazon', 'gold_shop', 100000)"
            />
            ショップ
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(amazon.gold_shop_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            プレミアムショップ（シルバー）
          </el-col>
          <el-col :span="4" class="text-right">￥50,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="amazon.silver_shop_num"
              size="small"
              :min="0"
              @change="changeValue('amazon', 'silver_shop', 50000)"
            />
            ショップ
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(amazon.silver_shop_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="21" :offset="3" class="text-left">
            ※プレミアムショップについては
            <a
              href="https://nint.notion.site/1bb173b0087881d38e05e0964325f6ca"
              target="_blank"
            >
              こちら
            </a>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            商品分析(500アイテム)
          </el-col>
          <el-col :span="4" class="text-right">-</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="amazonItem500Num"
              size="small"
              :min="0"
              :readonly="true"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">-</el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            商品分析(100アイテム)
          </el-col>
          <el-col :span="4" class="text-right">-</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="amazonItem100Num"
              size="small"
              :min="0"
              :readonly="true"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">-</el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            商品分析(100アイテム)
          </el-col>
          <el-col :span="4" class="text-right">￥5,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="amazon.item_num"
              size="small"
              :min="0"
              @change="changeValue('amazon', 'item', 5000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(amazon.item_fee) }}
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            キーワード追跡(50枠)
          </el-col>
          <el-col :span="4" class="text-right">￥5,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="amazon.keyword_track_num"
              size="small"
              :min="0"
              @change="changeValue('amazon', 'keyword_track', 5000)"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(amazon.keyword_track_fee) }}
          </el-col>
        </el-row>
        <!-- 共通 -->
        <el-row class="market">
          <el-col :span="4" :offset="3">共通</el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            JANオプション
          </el-col>
          <el-col :span="4" class="text-right">￥50,000</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="other.jan_num"
              size="small"
              :max="3"
              :min="0"
              @change="changeValue('other', 'jan', 50000)"
            />
            モール
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(other.jan_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            同時ログインオプション（5名）
          </el-col>
          <el-col :span="4" class="text-right">+ 契約総額の30%</el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="other.userlimit_num"
              size="small"
              :min="0"
            />
            本
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(userlimitFee) }}
          </el-col>
        </el-row>

        <div class="split-line"></div>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">利用料(月額)</el-col>
          <el-col :span="4" class="text-right"></el-col>
          <el-col :span="5" class="num"></el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(monthFee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">
            バックデータ購入オプション
          </el-col>
          <el-col :span="4" class="text-right">
            {{ type === 'PRO' ? '￥15,000' : '￥50,000' }}
          </el-col>
          <el-col :span="5" class="num">
            <el-input-number
              v-model="total.ecmonth_num"
              size="small"
              :min="0"
              @change="changeValue('total', 'ecmonth', 15000)"
              v-if="type === 'PRO'"
            />
            <el-input-number
              v-model="total.ecmonth_num"
              size="small"
              :min="0"
              @change="changeValue('total', 'ecmonth', 50000)"
              v-else
            />
            ヶ月
          </el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(total.ecmonth_fee) }}
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="21" :offset="3" class="text-left">
            楽天：2014年9月~／Yahoo：2015年4月~／Amazon：2017年10月~
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="5" :offset="3" class="text-right">契約期間</el-col>
          <el-col :span="4" class="text-right"></el-col>
          <el-col :span="5" class="num"></el-col>
          <el-col :span="4" class="text-right">1年</el-col>
        </el-row>

        <!-- total -->
        <div class="split-line"></div>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">小計</el-col>
          <el-col :span="4" class="text-right"></el-col>
          <el-col :span="5" class="num"></el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(totalResultFee) }}
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">消費税10％</el-col>
          <el-col :span="4" class="text-right"></el-col>
          <el-col :span="5" class="num"></el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(totalResultTaxFee) }}
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="5" :offset="3" class="text-right">合計金額</el-col>
          <el-col :span="4" class="text-right"></el-col>
          <el-col :span="5" class="num"></el-col>
          <el-col :span="4" class="text-right red">
            ￥{{ numFormat(totalResultFinalFee) }}
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>

<script>
import { reactive, toRefs, computed, watch } from 'vue'

import { numFormat } from '@/util/numFormat.js'
export default {
  name: 'Index',
  setup() {
    const state = reactive({
      type: 'PRO'
    })

    const rakutenShopNum = computed(
      () => data.rakuten.gold_shop_num + data.rakuten.silver_shop_num
    )
    const yahooShopNum = computed(
      () => data.yahoo.gold_shop_num + data.yahoo.silver_shop_num
    )
    const amazonShopNum = computed(
      () => data.amazon.gold_shop_num + data.amazon.silver_shop_num
    )
    const rakutenItem500Num = computed(() =>
      data.rakuten.category_num ? 1 : 0
    )
    const rakutenItem100Num = computed(() =>
      data.rakuten.item_survey_num ? 1 : 0
    )
    const yahooItem500Num = computed(() => (data.yahoo.category_num ? 1 : 0))
    const yahooItem100Num = computed(() => (data.yahoo.item_survey_num ? 1 : 0))
    const amazonItem500Num = computed(() => (data.amazon.category_num ? 1 : 0))
    const amazonItem100Num = computed(() =>
      data.amazon.item_survey_num ? 1 : 0
    )

    const monthFee = computed(() => {
      const KEYARR = ['rakuten', 'yahoo', 'amazon', 'other']
      let total = 0
      KEYARR.forEach((key) => {
        Object.keys(data[key]).forEach((key2) => {
          if (key2.includes('_fee')) {
            total += data[key][key2]
          }
        })
      })
      total += userlimitFee.value
      return total
    })

    const userlimitFee = computed(() => {
      const KEYARR = ['rakuten', 'yahoo', 'amazon']
      let total = 0
      KEYARR.forEach((key) => {
        Object.keys(data[key]).forEach((key2) => {
          if (key2.includes('_fee')) {
            total += data[key][key2]
          }
        })
      })
      total += data.other.jan_fee

      total = total * 0.3 * data.other.userlimit_num
      return total
    })

    const totalResultFee = computed(
      () => monthFee.value * 12 + data.total.ecmonth_fee
    )
    const totalResultTaxFee = computed(() => totalResultFee.value * 0.1)
    const totalResultFinalFee = computed(
      () => totalResultTaxFee.value + totalResultFee.value
    )

    const data = reactive({
      rakuten: {
        category_num: 0,
        category_fee: 0,
        item_survey_num: 0,
        item_survey_fee: 0,
        shop_survey_num: 0,
        shop_survey_fee: 0,
        gold_shop_num: 0,
        gold_shop_fee: 0,
        silver_shop_num: 0,
        silver_shop_fee: 0,
        item_num: 0,
        item_fee: 0,
        keyword_track_num: 0,
        keyword_track_fee: 0,
        category_ent_num: 0,
        category_ent_fee: 0
      },
      yahoo: {
        category_num: 0,
        category_fee: 0,
        item_survey_num: 0,
        item_survey_fee: 0,
        shop_survey_num: 0,
        shop_survey_fee: 0,
        shop_num: 0,
        gold_shop_num: 0,
        gold_shop_fee: 0,
        silver_shop_num: 0,
        silver_shop_fee: 0,
        item500_num: 0,
        item100_num: 0,
        item_num: 0,
        item_fee: 0,
        keyword_track_num: 0,
        keyword_track_fee: 0,
        category_ent_num: 0,
        category_ent_fee: 0
      },
      amazon: {
        category_num: 0,
        category_fee: 0,
        item_survey_num: 0,
        item_survey_fee: 0,
        shop_survey_num: 0,
        shop_survey_fee: 0,
        shop_num: 0,
        gold_shop_num: 0,
        gold_shop_fee: 0,
        silver_shop_num: 0,
        silver_shop_fee: 0,
        item500_num: 0,
        item100_num: 0,
        item_num: 0,
        item_fee: 0,
        keyword_track_num: 0,
        keyword_track_fee: 0,
        category_ent_num: 0,
        category_ent_fee: 0
      },
      other: {
        jan_num: 0,
        jan_fee: 0,
        userlimit_num: 0
      },
      total: {
        ecmonth_num: 0,
        ecmonth_fee: 0
      }
    })

    function changeValue(scoped, key, price) {
      data[scoped][key + '_fee'] = data[scoped][key + '_num'] * price
    }

    watch(
      () => state.type,
      () => {
        Object.values(data).forEach((data1) => {
          Object.keys(data1).forEach((key) => {
            data1[key] = 0
          })
        })
      }
    )

    const entNum = computed(() => {
      return (
        data.rakuten.category_ent_num +
        data.yahoo.category_ent_num +
        data.amazon.category_ent_num
      )
    })
    return {
      ...toRefs(state),
      ...toRefs(data),
      numFormat,
      changeValue,
      rakutenShopNum,
      yahooShopNum,
      amazonShopNum,
      rakutenItem500Num,
      rakutenItem100Num,
      yahooItem500Num,
      yahooItem100Num,
      amazonItem500Num,
      amazonItem100Num,
      monthFee,
      userlimitFee,
      totalResultFee,
      totalResultTaxFee,
      totalResultFinalFee,
      entNum
    }
  }
}
</script>
<style scoped lang="scss">
.tiny-box .head {
  background: url('src/assets/img/bg-group.png') repeat-x scroll 0 0 #dbebf0;
  border: 1px solid #e1e1e1;
  border-radius: 5px 5px 0 0;
  font-weight: bold;
  padding: 10px 0 6px;
  text-align: center;
}

.red {
  color: red;
}

.text-center {
  text-align: center;
}

.text-right {
  text-align: right;
}

p {
  margin: 0 0 10px;
}

:deep(.el-row) {
  margin: 10px 0;
}

.num {
  padding-left: 50px;
}

.market {
  border-bottom: 1px dashed #d9e5ed;
}

.bg {
  margin: 0 auto;
  max-width: 1200px;
  padding-top: 20px;
}

.list {
  background: #f3feff;
  border: 1px solid #eaeaea;
}

.split-line {
  // height: 1px;
  border-bottom: 1px solid #eaeaea;
}
</style>
