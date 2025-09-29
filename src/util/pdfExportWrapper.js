// PDF Export Wrapper - Provides fallback between advanced and basic PDF export
import { exportToAdvancedPDF } from './advancedPdfExport'
import { exportToPDF } from './pdfExport'

/**
 * Smart PDF export that tries advanced export first, falls back to basic export
 * @param {HTMLElement} element - Element to export
 * @param {string} filename - Base filename
 * @param {Object} options - Export options
 * @param {Function} onSuccess - Success callback
 * @returns {Promise<boolean>} Success status
 */
export async function smartExportToPDF(element, filename = 'export', options = {}, onSuccess = null) {
  try {
    // Try advanced PDF export first
    console.log('Attempting advanced PDF export...')
    const success = await exportToAdvancedPDF(element, filename, options, onSuccess)
    
    if (success) {
      console.log('Advanced PDF export successful')
      return true
    }
    
    console.warn('Advanced PDF export failed, falling back to basic export')
  } catch (error) {
    console.warn('Advanced PDF export error, falling back to basic export:', error)
  }
  
  try {
    // Fallback to basic PDF export
    console.log('Attempting basic PDF export...')
    const success = await exportToPDF(element, filename, options, onSuccess)
    
    if (success) {
      console.log('Basic PDF export successful')
      return true
    }
    
    console.error('Basic PDF export also failed')
    return false
  } catch (error) {
    console.error('Basic PDF export error:', error)
    return false
  }
}

/**
 * Force advanced PDF export (no fallback)
 * @param {HTMLElement} element - Element to export
 * @param {string} filename - Base filename
 * @param {Object} options - Export options
 * @param {Function} onSuccess - Success callback
 * @returns {Promise<boolean>} Success status
 */
export async function forceAdvancedPDFExport(element, filename = 'export', options = {}, onSuccess = null) {
  return await exportToAdvancedPDF(element, filename, options, onSuccess)
}

/**
 * Force basic PDF export (no fallback)
 * @param {HTMLElement} element - Element to export
 * @param {string} filename - Base filename
 * @param {Object} options - Export options
 * @param {Function} onSuccess - Success callback
 * @returns {Promise<boolean>} Success status
 */
export async function forceBasicPDFExport(element, filename = 'export', options = {}, onSuccess = null) {
  return await exportToPDF(element, filename, options, onSuccess)
}

// Default export is the smart wrapper
export default smartExportToPDF
