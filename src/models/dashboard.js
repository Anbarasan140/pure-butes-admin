import { fetchGet } from '../services/Apiservice'

/**
 * Get dashboard statistics from API
 */
export const dashboardGetStats = () => {
    return fetchGet('/dashboard')
        .then((res) => {
            return res.data
        })
        .catch((res) => {
            throw res
        })
}

// Backward compatibility export
export const dashboardApi = {
    getStats: dashboardGetStats,
}
