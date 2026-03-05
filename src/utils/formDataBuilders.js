/**
 * FormData Builder Utilities
 * 
 * Standardized FormData builders for API endpoints that handle file uploads.
 * All builders follow the same pattern for consistency.
 */

import { normalizeWhatsAppNumber } from './whatsappFormatter';

/**
 * Build FormData for Product create/update
 */
export const productCreate = (data) => {
  const formData = new FormData();

  formData.append('name', data.name);
  formData.append('item_code', data.item_code);
  formData.append('category_id', data.category_id != null ? data.category_id : '');
  formData.append('original_price', data.original_price != null ? data.original_price : '');
  formData.append('discount_type', data.discount_type || 'none');
  formData.append('discount_value', data.discount_value != null ? data.discount_value : '');
  formData.append('discount_start_date', data.discount_start_date || '');
  formData.append('discount_end_date', data.discount_end_date || '');
  formData.append('stock_quantity', data.stock_quantity != null ? data.stock_quantity : '');
  formData.append('stock_unit', data.stock_unit || '');
  formData.append('product_type', data.product_type || 'daily');
  formData.append('enabled', data.enabled != null ? data.enabled : true);
  if (data.image != null && data.image[0] != null) {
    formData.append('image', data.image[0]);
  }
  // Handle image removal flag (for updates)
  // FormData converts booleans to strings, so we send '1' for true, '0' for false
  if (data.image_removed !== undefined) {
    formData.append('image_removed', data.image_removed === true || data.image_removed === 'true' || data.image_removed === 1 || data.image_removed === '1' ? '1' : '0');
  }

  // Handle variations
  if (data.variations && Array.isArray(data.variations) && data.variations.length > 0) {
    data.variations.forEach((variation, index) => {
      formData.append(`variations[${index}][quantity]`, variation.quantity);
      formData.append(`variations[${index}][unit]`, variation.unit);
      formData.append(`variations[${index}][price]`, variation.price);
      formData.append(`variations[${index}][stock_quantity]`, variation.stock_quantity);
      if (variation.sku) {
        formData.append(`variations[${index}][sku]`, variation.sku);
      }
      // Convert boolean to "1" or "0" for FormData (Laravel will convert to boolean)
      // FormData converts booleans to strings, so we normalize it here
      if (variation.enabled !== undefined) {
        const enabledValue = variation.enabled === true || variation.enabled === 'true' || variation.enabled === 1 || variation.enabled === '1' ? '1' : '0';
        formData.append(`variations[${index}][enabled]`, enabledValue);
      }
    });
  }

  return formData;
};

/**
 * Build FormData for Category create/update
 */
export const categoryCreate = (data) => {
  const formData = new FormData();

  formData.append('name', data.name);
  formData.append('slug', data.slug || '');
  formData.append('description', data.description || '');
  formData.append('is_active', data.is_active != null ? data.is_active : true);
  // Only append display_order if it has a valid numeric value
  if (data.display_order != null && data.display_order !== '') {
    formData.append('display_order', data.display_order);
  }
  // Only append parent_id if it has a valid value
  if (data.parent_id != null && data.parent_id !== '') {
    formData.append('parent_id', data.parent_id);
  }
  if (data.image != null && data.image[0] != null) {
    formData.append('image', data.image[0]);
  }

  return formData;
};

/**
 * Build FormData for Customer create/update
 * Note: Customers don't have image upload, but using FormData for consistency
 */
export const customerCreate = (data) => {
  const formData = new FormData();

  formData.append('name', data.name);
  // Normalize WhatsApp number before sending (removes formatting, ensures +971 prefix)
  formData.append('whatsapp_number', normalizeWhatsAppNumber(data.whatsapp_number || ''));
  formData.append('address', data.address || '');
  formData.append('area', data.area || '');
  formData.append('landmark', data.landmark || '');
  formData.append('remarks', data.remarks || '');
  formData.append('active', data.active != null ? data.active : true);

  return formData;
};

