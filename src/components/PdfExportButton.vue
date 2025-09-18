<template>
  <div 
    class="pdf-export-button" 
    :class="{ 'exporting': isExporting }"
    @click="handleExport"
  >
    <i v-if="!isExporting" class="fas fa-file-pdf"></i>
    <i v-else class="fas fa-spinner fa-spin"></i>
    <span class="tooltip" v-html="isExporting ? 'PDFを生成中...' : 'AI用PDF DL<br/>Link:AI利用のコツ（※URL：作成中）'"></span>
  </div>
</template>

<script>
import { exportToPDF } from '@/util/pdfExport'

export default {
  name: 'PdfExportButton',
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
    }
  },
  data() {
    return {
      isExporting: false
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

        const success = await exportToPDF(element, this.filename, {
          includeCsv: this.includeCsv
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
    }
  }
}
</script>

<style scoped lang="scss">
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
    
    .tooltip {
      opacity: 1;
      visibility: visible;
      transform: translateY(-50%) translateX(-10px);
    }
  }

  &:active:not(.exporting) {
    transform: translateY(0);
  }

  &.exporting {
    cursor: not-allowed;
    opacity: 0.8;
    
    .tooltip {
      opacity: 1;
      visibility: visible;
      transform: translateY(-50%) translateX(-10px);
    }
  }

  i {
    color: white;
    font-size: 20px;
  }

  .tooltip {
    position: absolute;
    top: 50%;
    right: 100%;
    transform: translateY(-50%) translateX(-10px);
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 12px;
    white-space: nowrap;
    text-align: right;
    line-height: 1.4;
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
    pointer-events: none;
    margin-right: 8px;
    min-width: 200px;
    max-width: 250px;

    &::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 100%;
      transform: translateY(-50%);
      border: 4px solid transparent;
      border-left-color: rgba(0, 0, 0, 0.8);
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .pdf-export-button {
    width: 45px;
    height: 45px;
    top: 110px; /* 调整移动端位置，避免被header挡住 */
    right: 15px;

    i {
      font-size: 18px;
    }
  }
}
</style>
