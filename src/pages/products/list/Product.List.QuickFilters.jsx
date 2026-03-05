import { useEffect, useState } from 'react'
import { FormControl, Select, MenuItem, Box } from '@mui/material'
import { categoryList } from 'models/category'

export const ProductListQuickFilters = ({ filters, onFilterChange }) => {
    const [categories, setCategories] = useState([])
    const [selectedCategory, setSelectedCategory] = useState('')
    const [selectedStock, setSelectedStock] = useState('')

    useEffect(() => {
        categoryList({ limit: 100 }).then(res => {
            setCategories(res.data || [])
        })
    }, [])

    useEffect(() => {
        setSelectedCategory(filters.find(f => f.field === 'category_id')?.value || '')
        setSelectedStock(filters.find(f => f.field === 'stock_status')?.value || '')
    }, [filters])

    const handleCategoryChange = (e) => {
        const value = e.target.value
        setSelectedCategory(value)

        const otherFilters = filters.filter(f => f.field !== 'category_id')

        if (!value) {
            onFilterChange(otherFilters)
            return
        }

        const category = categories.find(c => c.id === Number(value))

        onFilterChange([
            ...otherFilters,
            {
                field: 'category_id',
                value,
                text: category?.name ?? value
            }
        ])
    }

    const handleStockChange = (e) => {
        const value = e.target.value
        setSelectedStock(value)

        const otherFilters = filters.filter(f => f.field !== 'stock_status')

        if (!value) {
            onFilterChange(otherFilters)
            return
        }

        const stockMap = {
            in_stock: 'In Stock',
            out_of_stock: 'Out of Stock',
            low_stock: 'Low Stock'
        }

        onFilterChange([
            ...otherFilters,
            {
                field: 'stock_status',
                value,
                text: stockMap[value]
            }
        ])
    }

    return (
        <Box sx={{ display: 'flex', gap: 2 }}>
            {/* CATEGORY */}
            <FormControl size="small" sx={{ minWidth: 150 }}>
                <Select
                    value={selectedCategory}
                    onChange={handleCategoryChange}
                    displayEmpty
                    renderValue={(selected) =>
                        !selected ? 'All Categories'
                            : categories.find(c => c.id === Number(selected))?.name
                    }
                >
                    <MenuItem value="">
                        <em>All Categories</em>
                    </MenuItem>
                    {categories.map(c => (
                        <MenuItem key={c.id} value={c.id}>
                            {c.name}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>

            {/* STOCK */}
            <FormControl size="small" sx={{ minWidth: 150 }}>
                <Select
                    value={selectedStock}
                    onChange={handleStockChange}
                    displayEmpty
                    renderValue={(selected) =>
                        !selected ? 'All Stock'
                            : selected.replace('_', ' ')
                    }
                >
                    <MenuItem value="">
                        <em>All Stock</em>
                    </MenuItem>
                    <MenuItem value="in_stock">In Stock</MenuItem>
                    <MenuItem value="out_of_stock">Out of Stock</MenuItem>
                    <MenuItem value="low_stock">Low Stock</MenuItem>
                </Select>
            </FormControl>
        </Box>
    )
}
