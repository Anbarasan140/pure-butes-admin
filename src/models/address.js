import { fetchGet } from '../services/Apiservice'

/**
 * Search UAE areas from API
 */
export const addressSearchUAE = (query) => {
    if (query.length < 3) {
        return Promise.resolve([])
    }
    
    return fetchGet('/addresses/search-uae', { query })
        .then((res) => {
            return res.data || []
        })
        .catch((res) => {
            console.error('Error searching UAE areas:', res)
            return []
        })
}

/**
 * Get dropdown options from API
 */
export const addressGetDropdown = () => {
    return fetchGet('/addresses/dropdown/options')
        .then((res) => {
            return res.data || []
        })
        .catch((res) => {
            console.error('Error fetching dropdown options:', res)
            return []
        })
}

/**
 * Get hardcoded UAE emirates list
 */
export const addressGetEmirates = () => [
    'Dubai',
    'Abu Dhabi',
    'Sharjah',
    'Ajman',
    'Ras Al Khaimah',
    'Fujairah',
    'Umm Al Quwain'
]

// Backward compatibility export
export const addressesApi = {
    searchUAE: addressSearchUAE,
    getDropdown: addressGetDropdown,
    getEmirates: addressGetEmirates,
}
