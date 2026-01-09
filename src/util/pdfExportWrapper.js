// PDF Export Wrapper - Provides fallback between advanced and basic PDF export
import { exportToAdvancedPDF } from './advancedPdfExport'
import { exportToPDF } from './pdfExport'

/**
 * Smart PDF export - uses advanced PDF export only (no fallback)
 * @param {HTMLElement} element - Element to export
 * @param {string} filename - Base filename
 * @param {Object} options - Export options
 * @param {Function} onSuccess - Success callback
 * @returns {Promise<boolean>} Success status
 */
export async function smartExportToPDF(element, filename = 'export', options = {}, onSuccess = null) {
  try {
    // eslint-disable-next-line no-console
    console.log('Attempting advanced PDF export...')
    const success = await exportToAdvancedPDF(element, filename, options, onSuccess)
    
    if (success) {
      // eslint-disable-next-line no-console
      console.log('Advanced PDF export successful')
      return true
    }
    
    // eslint-disable-next-line no-console
    console.error('Advanced PDF export failed')
    return false
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Advanced PDF export error:', error)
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
