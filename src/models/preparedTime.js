import { fetchPost, fetchGet, fetchDelete } from '../services/Apiservice'

/**
 * Get paginated list of preparation times
 * @param {object} params - { page, limit, sort, orderby, query, enabled }
 */
export const preparedTimeList = (params) => {
    return fetchGet('/preferred-time', params)
        .then(res => res)
        .catch(err => { throw err })
}

/**
 * Get single preparation time detail
 * @param {number} id
 */
export const preparedTimeDetail = (id) => {
    return fetchGet(`/preferred-time/${id}`)
        .then(res => res)
        .catch(err => { throw err })
}

/**
 * Create new preparation time
 * @param {object} data - { time, enabled }
 */
export const preparedTimeCreate = (data) => {
    return fetchPost('/preferred-time', data)
        .then(res => res)
        .catch(err => { throw err })
}

/**
 * Edit preparation time  – mirrors the customer POST /{id}/edit pattern
 * @param {number} id
 * @param {object} data - { time, enabled }
 */
export const preparedTimeEdit = (id, data) => {
    return fetchPost(`/preferred-time/${id}/edit`, data)
        .then(res => res)
        .catch(err => { throw err })
}

/**
 * Delete preparation time
 * @param {number} id
 */
export const preparedTimeDelete = (id) => {
    return fetchDelete(`/preferred-time/${id}`)
        .then(res => res)
        .catch(err => { throw err })
}

/**
 * Toggle enabled / disabled status
 * @param {number} id
 */
export const preparedTimeToggleStatus = (id) => {
    return fetchPost(`/preferred-time/${id}/toggle-status`)
        .then(res => res)
        .catch(err => { throw err })
}

// Backward-compatible object export (mirrors customersApi pattern)
export const preparedTimesApi = {
    getAll:       preparedTimeList,
    getById:      preparedTimeDetail,
    create:       preparedTimeCreate,
    update:       preparedTimeEdit,
    delete:       preparedTimeDelete,
    toggleStatus: preparedTimeToggleStatus,
}