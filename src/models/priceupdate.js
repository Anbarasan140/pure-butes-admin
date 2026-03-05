import { fetchPost, fetchGet } from '../services/Apiservice'

/**
 * Get products for price update from API
 */
export const priceUpdateGetProducts = (params = {}) => {
    const queryParams = { ...params }
    if (Array.isArray(queryParams.category_id) && queryParams.category_id.length > 0) {
        queryParams.category_id = queryParams.category_id.join(',')
    }
    if (Array.isArray(queryParams.product_type)) {
        queryParams.product_type = queryParams.product_type.join(',')
    }
    
    return fetchGet('/price-updates/products', queryParams)
        .then((res) => {
            return res.data
        })
        .catch((res) => {
            throw res
        })
}

/**
 * Bulk update product prices through API
 */
export const priceUpdateBulkUpdate = (data) => {
    return fetchPost('/price-updates/bulk-update', data)
        .then((res) => {
            return res
        })
        .catch((res) => {
            throw res
        })
}

/**
 * Get product price history from API
 */
export const priceUpdateGetProductHistory = (productId) => {
    return fetchGet(`/price-updates/product/${productId}/history`)
        .then((res) => {
            return res.data
        })
        .catch((res) => {
            throw res
        })
}

/**
 * Get price updates by date range from API
 */
export const priceUpdateGetByDateRange = (startDate, endDate) => {
    return fetchGet('/price-updates/by-date-range', { start_date: startDate, end_date: endDate })
        .then((res) => {
            return res.data
        })
        .catch((res) => {
            throw res
        })
}

/**
 * Get recent price updates from API
 */
export const priceUpdateGetRecent = () => {
    return fetchGet('/price-updates/recent')
        .then((res) => {
            return res.data
        })
        .catch((res) => {
            throw res
        })
}

// Backward compatibility export
export const priceUpdatesApi = {
    getProducts: priceUpdateGetProducts,
    bulkUpdate: priceUpdateBulkUpdate,
    getProductHistory: priceUpdateGetProductHistory,
    getByDateRange: priceUpdateGetByDateRange,
    getRecent: priceUpdateGetRecent,
}
