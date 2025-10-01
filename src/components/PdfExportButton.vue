<template>
  <div 
    class="pdf-export-container-wrapper"
    @mouseenter="showTooltip"
    @mouseleave="hideTooltip"
  >
    <div 
      class="pdf-export-button" 
      :class="{ 'exporting': isExporting }"
      @click="handleExport"
    >
      <i v-if="!isExporting" class="fas fa-file-pdf"></i>
      <i v-else class="fas fa-spinner fa-spin"></i>
    </div>
    <div 
      class="tooltip" 
      :class="{ 'show': tooltipVisible }"
    >
      <div v-if="isExporting">PDFを生成中...</div>
      <div v-else>
        AI用PDF DL<br/>
        Link: <a href="https://nint.notion.site/AI-279173b00878806ea509c5b47e07f8a2?source=copy_link" target="_blank" class="tooltip-link">AI利用のコツ</a>
      </div>
    </div>
    <!-- 不可见的连接区域，确保按钮和弹出框之间没有空隙 -->
    <div 
      class="tooltip-bridge" 
      :class="{ 'show': tooltipVisible }"
    ></div>
  </div>
</template>

<script>
import { useRoute } from 'vue-router'

import { trackPdfDownload } from '@/api/base'
import { smartExportToPDF } from '@/util/pdfExportWrapper'

export default {
  name: 'PdfExportButton',
  setup() {
    const route = useRoute()
    return { route }
  },
  props: {
    // エクスポートする要素のセレクター、デフォルトはページ全体
    targetSelector: {
      type: String,
      default: '.main-content'
    },
    // ファイル名
    filename: {
      type: String,
      default: 'statistics-report'
    },
    // CSVデータを含むかどうか
    includeCsv: {
      type: Boolean,
      default: true
    },
    // 機能名（PDFファイル名から自動抽出、または手動指定）
    featureName: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      isExporting: false,
      tooltipVisible: false
    }
  },
  methods: {
    async handleExport() {
      if (this.isExporting) {
        return
      }

      try {
        this.isExporting = true
        
        const element = document.querySelector(this.targetSelector)
        if (!element) {
          console.error(`セレクター "${this.targetSelector}" の要素が見つかりません`)
          this.showMessage('エクスポート失敗：対象要素が見つかりません', 'error')
          return
        }

        // 一時的にフローティングボタンを非表示にして、PDFに含まれないようにする
        const button = document.querySelector('.pdf-export-button')
        if (button) {
          button.style.display = 'none'
        }

        const success = await smartExportToPDF(element, this.filename, {
          includeCsv: this.includeCsv
        }, async (filename) => {
          // PDFダウンロード成功時のコールバック
          // トラッキングAPIを呼び出し
          try {
            await this.trackPdfDownload()
          } catch (error) {
            console.warn('PDFダウンロードトラッキング失敗:', error)
            // トラッキング失敗はユーザー体験に影響しない、警告のみ記録
          }
        })
        
        if (success) {
          this.showMessage('PDFエクスポート成功！', 'success')
        } else {
          this.showMessage('PDFエクスポート失敗、再試行してください', 'error')
        }
      } catch (error) {
        console.error('PDFエクスポート失敗:', error)
        this.showMessage('PDFエクスポート失敗、再試行してください', 'error')
      } finally {
        this.isExporting = false
        
        // フローティングボタンの表示を復元
        const button = document.querySelector('.pdf-export-button')
        if (button) {
          button.style.display = 'flex'
        }
      }
    },
    
    showMessage(message, type = 'info') {
      // Element Plusのメッセージコンポーネントを使用を試行
      if (this.$message) {
        this.$message[type](message)
      } else {
        // ネイティブのalertにフォールバック
        alert(message)
      }
    },
    
    async trackPdfDownload() {
      try {
        // ユーザー名を取得
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
        const userName = userInfo.userName || null
        
        if (!userName) {
          console.warn('ユーザー名を取得できません、PDFダウンロードトラッキングをスキップします')
          return
        }
        
        // 機能名を取得（優先順位：props > ファイル名から抽出 > ルートパスから推測）
        let fullFeatureName = this.featureName
        
        if (!fullFeatureName) {
          // ファイル名から機能名を抽出
          fullFeatureName = this.extractFeatureFromFilename()
        }
        
        if (!fullFeatureName) {
          // フォールバック: ルートパスから推測
          const currentFeature = this.getCurrentFeature()
          const featureDescription = this.getFeatureDescription()
          fullFeatureName = featureDescription ? `${currentFeature}_${featureDescription}` : currentFeature
        }
        
        // トラッキングAPIを呼び出し
        await trackPdfDownload({
          user_name: userName,
          feature: fullFeatureName
        })
      } catch (error) {
        console.error('PDFダウンロードトラッキング失敗:', error)
        throw error
      }
    },
    
    getCurrentFeature() {
      // 現在のルートパスに基づいて機能名を決定
      const path = this.route.path
      
      // パスから機能へのマッピングを定義（PDFファイル名形式に合わせる）
      const featureMap = {
        '/stat/ent': '業種分析(Enterprise)',
        '/stat/pro': '業種分析(Pro)', 
        '/growth': '成長機会分析',
        '/shop/compare': 'ショップ比較',
        '/shop/detail': 'ショップ分析',
        '/shop/item': 'ショップ分析',
        '/item/asin': 'ASIN分析',
        '/item/search': '商品検索',
        '/item/rank': '商品分析',
        '/item/list': '商品分析'
      }
      
      // マッチする機能を検索
      for (const [pathPattern, feature] of Object.entries(featureMap)) {
        if (path.includes(pathPattern)) {
          return feature
        }
      }
      
      // マッチしない場合は汎用名を返す
      return '不明な機能'
    },
    
    getFeatureDescription() {
      // 現在のタブやページの状態に基づいて具体的な機能説明を取得
      const path = this.route.path
      
      // 業種分析の場合、現在のタブを取得
      if (path.includes('/stat/ent') || path.includes('/stat/pro')) {
        // 業種分析のタブ名を取得
        const tabElement = document.querySelector('.tab-item.active, .el-tabs__item.is-active')
        if (tabElement) {
          const tabText = tabElement.textContent?.trim()
          if (tabText) {
            return tabText
          }
        }
        
        // フォールバック: デフォルトのタブ名
        return 'ジャンル規模'
      }
      
      // ショップ分析の場合
      if (path.includes('/shop/')) {
        return 'ショップ詳細'
      }
      
      // 商品分析の場合
      if (path.includes('/item/')) {
        return '商品一覧'
      }
      
      // 成長機会分析の場合
      if (path.includes('/growth')) {
        return '成長機会'
      }
      
      // デフォルト
      return ''
    },
    
    extractFeatureFromFilename() {
      // PDFファイル名から機能名を抽出
      // 例: "Rakuten_業種分析(Enterprise)_ジャンル規模_20241201" -> "業種分析(Enterprise)_ジャンル規模"
      if (!this.filename) return ''
      
      // ファイル名をアンダースコアで分割
      const parts = this.filename.split('_')
      
      if (parts.length >= 3) {
        // 最初の部分（モール名）と最後の部分（日付）を除く
        const featureParts = parts.slice(1, -1)
        return featureParts.join('_')
      }
      
      return ''
    },
    
    showTooltip() {
      this.tooltipVisible = true
    },
    
    hideTooltip() {
      this.tooltipVisible = false
    }
  }
}
</script>

<style scoped lang="scss">
.pdf-export-container-wrapper {
  position: relative;
  display: inline-block;
}

.pdf-export-button {
  position: relative;
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
  z-index: 1000;
  user-select: none;

  &:hover:not(.exporting) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
  }

  &:active:not(.exporting) {
    transform: translateY(0);
  }

  &.exporting {
    cursor: not-allowed;
    opacity: 0.8;
  }

  i {
    color: white;
    font-size: 20px;
  }
}

.tooltip {
  position: absolute;
  top: 50%;
  right: 100%;
  transform: translateY(-50%) translateX(0px);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 12px 16px;
  border-radius: 6px;
  font-size: 12px;
  white-space: nowrap;
  text-align: right;
  line-height: 1.4;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
  pointer-events: auto;
  margin-right: 10px;
  min-width: 150px;
  max-width: 200px;
  z-index: 1001;

  &.show {
    opacity: 1;
    visibility: visible;
    transform: translateY(-50%) translateX(0px);
  }

  &::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 100%;
    transform: translateY(-50%);
    border: 4px solid transparent;
    border-left-color: rgba(0, 0, 0, 0.8);
  }

  .tooltip-link {
    color: #4fc3f7;
    text-decoration: underline;
    cursor: pointer;
    transition: color 0.2s ease;

    &:hover {
      color: #81d4fa;
      text-decoration: none;
    }
  }
}

.tooltip-bridge {
  position: absolute;
  top: 0;
  right: 100%;
  width: 20px;
  height: 50px;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  z-index: 1000;

  &.show {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .pdf-export-button {
    width: 45px;
    height: 45px;

    i {
      font-size: 18px;
    }
  }
}
</style>
