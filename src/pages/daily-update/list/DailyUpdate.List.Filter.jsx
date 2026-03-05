import { Box, Button, FormControl, MenuItem, Select, Typography } from '@mui/material'
import { FilterList as FilterIcon } from '@mui/icons-material'

/**
 * Daily Update filters component
 * Matches Category filter pattern with improved selects
 */
const DailyUpdateFilters = ({ filters, categories, productsCount, selectedCount, onFilterChange, onClearFilters }) => {

    const getSingleValue = (value) => {
        if (Array.isArray(value)) {
            return value.length > 0 ? String(value[0]) : 'all'
        }
        if (value === null || value === undefined || value === '') {
            return 'all'
        }
        return String(value)
    }
    
    const categoryValue = getSingleValue(filters.category_id)
    const productTypeValue = getSingleValue(filters.product_type)

    const hasActiveFilters = (categoryValue && categoryValue !== 'all') || (productTypeValue && productTypeValue !== 'all')

    return (
        <Box sx={{ p: 1.5, borderBottom: '1px solid #eeeeee', bgcolor: '#fafafa' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FilterIcon color="primary" />
                        <Typography variant="h6" fontWeight={600}>
                            Filters
                        </Typography>
                    </Box>
                    
                    <FormControl size="small" sx={{ minWidth: 180 }}>
                        <Select
                            value={categoryValue}
                            onChange={(e) => {
                                const value = e.target.value
                                if (value === 'all') {
                                    onFilterChange('category_id', [])
                                } else {
                                    const categoryId = parseInt(value, 10)
                                    onFilterChange('category_id', isNaN(categoryId) ? value : categoryId)
                                }
                            }}
                            displayEmpty
                            renderValue={(selected) => {
                                if (!selected || selected === 'all') {
                                    return <Box component="span" sx={{ fontStyle: 'normal', color: 'text.secondary' }}>All Categories</Box>
                                }
                                const selectedId = typeof selected === 'string' ? parseInt(selected, 10) : selected
                                const category = categories.find(c => c.id === selectedId)
                                return category?.name || selected
                            }}
                        >
                            <MenuItem value="all">
                                <em>All Categories</em>
                            </MenuItem>
                            {categories.map((c) => (
                                <MenuItem key={c.id} value={c.id}>
                                    {c.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl size="small" sx={{ minWidth: 150 }}>
                        <Select
                            value={productTypeValue || 'all'}
                            onChange={(e) => {
                                const value = e.target.value

                                if (value === 'all') {
                                    onFilterChange('product_type', null)
                                } else {
                                    onFilterChange('product_type', value)
                                }
                            }}
                            displayEmpty
                            renderValue={(selected) => {
                                if (!selected || selected === 'all') {
                                    return (
                                        <Box component="span" sx={{ fontStyle: 'normal', color: 'text.secondary' }}>
                                            All Types
                                        </Box>
                                    )
                                }
                                return selected === 'daily' ? 'Daily' : 'Standard'
                            }}
                        >
                            <MenuItem value="all">
                                <em>All Types</em>
                            </MenuItem>
                            <MenuItem value="daily">Daily</MenuItem>
                            <MenuItem value="standard">Standard</MenuItem>
                        </Select>
                    </FormControl>

                    {hasActiveFilters && (
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={onClearFilters}
                            sx={{ height: '40px' }}
                        >
                            Clear Filters
                        </Button>
                    )}
                </Box>
                
                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    {productsCount} product{productsCount !== 1 ? 's' : ''} found
                    {selectedCount > 0 && (
                        <Typography component="span" sx={{ ml: 1, color: 'primary.main', fontWeight: 600 }}>
                            • {selectedCount} selected
                        </Typography>
                    )}
                </Typography>
            </Box>
        </Box>
    )
}

export default DailyUpdateFilters

