<template>
  <div 
    class="pdf-export-button" 
    :class="{ 'exporting': isExporting }"
    @click="handleExport"
  >
    <i v-if="!isExporting" class="fas fa-file-pdf"></i>
    <i v-else class="fas fa-spinner fa-spin"></i>
    <span class="tooltip">{{ isExporting ? '正在生成PDF...' : '导出PDF' }}</span>
  </div>
</template>

<script>
import { exportToPDF } from '@/util/pdfExport'

export default {
  name: 'PdfExportButton',
  props: {
    // 要导出的元素选择器，默认为整个页面
    targetSelector: {
      type: String,
      default: '.main-content'
    },
    // 文件名
    filename: {
      type: String,
      default: 'statistics-report'
    },
    // 是否包含CSV数据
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
          console.error(`未找到选择器为 "${this.targetSelector}" 的元素`)
          this.showMessage('导出失败：未找到目标元素', 'error')
          return
        }

        // 临时隐藏浮动按钮，避免在PDF中出现
        const button = document.querySelector('.pdf-export-button')
        if (button) {
          button.style.display = 'none'
        }

        const success = await exportToPDF(element, this.filename, {
          includeCsv: this.includeCsv
        })
        
        if (success) {
          this.showMessage('PDF导出成功！', 'success')
        } else {
          this.showMessage('PDF导出失败，请重试', 'error')
        }
      } catch (error) {
        console.error('PDF导出失败:', error)
        this.showMessage('PDF导出失败，请重试', 'error')
      } finally {
        this.isExporting = false
        
        // 恢复浮动按钮显示
        const button = document.querySelector('.pdf-export-button')
        if (button) {
          button.style.display = 'flex'
        }
      }
    },
    
    showMessage(message, type = 'info') {
      // 尝试使用Element Plus的消息组件
      if (this.$message) {
        this.$message[type](message)
      } else {
        // 降级到原生alert
        alert(message)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.pdf-export-button {
  position: fixed;
  top: 70px; /* 10px (banner top) + 48px (banner height) + 12px (spacing) */
  right: 20px;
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
      transform: translateX(-50%) translateY(-100%);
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
      transform: translateX(-50%) translateY(-100%);
    }
  }

  i {
    color: white;
    font-size: 20px;
  }

  .tooltip {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%) translateY(-120%);
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 6px 12px;
    border-radius: 4px;
    font-size: 12px;
    white-space: nowrap;
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
    pointer-events: none;

    &::after {
      content: '';
      position: absolute;
      top: 100%;
      left: 50%;
      transform: translateX(-50%);
      border: 4px solid transparent;
      border-top-color: rgba(0, 0, 0, 0.8);
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .pdf-export-button {
    width: 45px;
    height: 45px;
    top: 65px; /* 10px (banner top) + 48px (banner height) + 7px (spacing) */
    right: 15px;

    i {
      font-size: 18px;
    }
  }
}
</style>
