/**
 * PDF按钮位置管理器
 * 解决PDF按钮被header遮挡的问题
 */

class PdfButtonPositionManager {
  constructor() {
    this.containers = []
    this.isInitialized = false
    this.resizeObserver = null
    this.debounceTimer = null
    this.init()
  }

  init() {
    if (this.isInitialized) return
    
    this.isInitialized = true
    
    // 等待DOM加载完成
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setup())
    } else {
      this.setup()
    }
  }

  setup() {
    // 查找所有PDF按钮容器
    this.containers = document.querySelectorAll('.pdf-export-container')
    
    if (this.containers.length === 0) {
      // 如果页面加载时没有找到，延迟查找
      setTimeout(() => {
        this.containers = document.querySelectorAll('.pdf-export-container')
        if (this.containers.length > 0) {
          this.adjustPositions()
        }
      }, 1000)
      return
    }

    this.adjustPositions()
    
    // 监听窗口大小变化
    window.addEventListener('resize', this.debouncedAdjust.bind(this))
    
    // 使用ResizeObserver监听header变化（如果支持）
    if (window.ResizeObserver) {
      this.setupResizeObserver()
    }
  }

  setupResizeObserver() {
    const header = document.querySelector('.header, q-header, [role="banner"]')
    if (!header) return

    this.resizeObserver = new ResizeObserver((entries) => {
      this.debouncedAdjust()
    })
    
    this.resizeObserver.observe(header)
  }

  debouncedAdjust() {
    clearTimeout(this.debounceTimer)
    this.debounceTimer = setTimeout(() => {
      this.adjustPositions()
    }, 100)
  }

  adjustPositions() {
    const headerHeight = this.getHeaderHeight()
    const windowWidth = window.innerWidth
    const windowHeight = window.innerHeight
    
    // 基础偏移量
    let topOffset = headerHeight + 10
    
    // 根据屏幕宽度调整
    if (windowWidth <= 360) {
      topOffset += 40 // 超小屏幕
    } else if (windowWidth <= 480) {
      topOffset += 30 // 小屏幕
    } else if (windowWidth <= 640) {
      topOffset += 20 // 中等屏幕
    } else if (windowWidth <= 768) {
      topOffset += 15 // 平板
    } else if (windowWidth <= 1024) {
      topOffset += 5 // 小桌面
    }
    
    // 横屏模式调整
    if (windowHeight < 500 && window.innerWidth > window.innerHeight) {
      topOffset = Math.max(topOffset, 80)
    }
    
    // 应用位置调整
    this.containers.forEach(container => {
      container.style.top = `${topOffset}px`
      container.classList.add('dynamic-position')
    })
    
    // 调试信息
    if (process.env.NODE_ENV === 'development') {
      console.log(`PDF按钮位置调整: header=${headerHeight}px, 最终位置=${topOffset}px, 屏幕=${windowWidth}x${windowHeight}`)
    }
  }

  getHeaderHeight() {
    // 尝试多种方式获取header高度
    const selectors = [
      '.header',
      'q-header',
      '[role="banner"]',
      '.q-header',
      'header'
    ]
    
    for (const selector of selectors) {
      const header = document.querySelector(selector)
      if (header) {
        const height = header.offsetHeight || header.getBoundingClientRect().height
        if (height > 0) {
          return height
        }
      }
    }
    
    // 如果找不到header，根据屏幕大小估算
    const width = window.innerWidth
    if (width <= 480) return 120
    if (width <= 768) return 100
    return 80
  }

  // 手动触发位置调整（供外部调用）
  refresh() {
    this.containers = document.querySelectorAll('.pdf-export-container')
    this.adjustPositions()
  }

  // 销毁管理器
  destroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
    }
    window.removeEventListener('resize', this.debouncedAdjust.bind(this))
    clearTimeout(this.debounceTimer)
    this.isInitialized = false
  }
}

// 创建全局实例
let pdfButtonManager = null

export function initPdfButtonPositionManager() {
  if (!pdfButtonManager) {
    pdfButtonManager = new PdfButtonPositionManager()
  }
  return pdfButtonManager
}

export function refreshPdfButtonPositions() {
  if (pdfButtonManager) {
    pdfButtonManager.refresh()
  }
}

export function destroyPdfButtonPositionManager() {
  if (pdfButtonManager) {
    pdfButtonManager.destroy()
    pdfButtonManager = null
  }
}

// 自动初始化（如果在浏览器环境中）
if (typeof window !== 'undefined') {
  initPdfButtonPositionManager()
}

export default PdfButtonPositionManager
