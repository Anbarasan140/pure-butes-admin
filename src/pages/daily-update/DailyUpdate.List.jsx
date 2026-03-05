import { useEffect, useState } from 'react'

// material-ui
import { Button, Box, Alert, CircularProgress, Typography, FormControl, InputLabel, Select, MenuItem, Paper } from '@mui/material'
import { Save as SaveIcon, Download as DownloadIcon } from '@mui/icons-material'
import useMediaQuery from '@mui/material/useMediaQuery'

// project import
import { useAuthContext } from 'services/provider/AuthProvider'
import { useSnackbar } from 'notistack'
import { PageHeader } from 'components/PageHeader'
import { priceUpdatesApi } from 'models/priceupdate'
import { categoryList } from 'models/category'
import { sanitizeFilters } from 'utils/helpers'
import DailyUpdateFilters from './list/DailyUpdate.List.Filter'
import DailyUpdateTableComponent from './list/DailyUpdate.List.Table'
import { whatsappGeneratePriceList } from '../../models/whatsapp'

/**
 * Daily Update page base component
 */
const DailyUpdateList = () => {
    return (<>
        <PageHeader title="Daily Price Update" breadcrumbs={[{ path: '#', label: 'Daily Price Update' }]} />
        <DailyUpdateTable />
    </>)
}

/**
 * Daily Update table component
 */
const DailyUpdateTable = () => {
    const { signOut } = useAuthContext()
    const { enqueueSnackbar } = useSnackbar()
    const is_mobile = useMediaQuery('(max-width:991px)')
    
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(null)
    const [updates, setUpdates] = useState({})
    const [selectedProducts, setSelectedProducts] = useState(new Set())
    const [pdfLayout, setPdfLayout] = useState('regular')
    const [filters, setFilters] = useState({
        category_id: [],
        product_type: [],
    })

    useEffect(() => {
        loadCategories()
        loadProducts()
    }, [])

    useEffect(() => {
        loadProducts()
        setSelectedProducts(new Set())
    }, [filters])

    const loadCategories = async () => {
        try {
            const response = await categoryList({ limit: 100 })
            setCategories(response.data || [])
        } catch (err) {
            console.error('Failed to load categories:', err)
        }
    }

    const loadProducts = async () => {
        try {
            setLoading(true)
            // Sanitize filters to remove empty/null/undefined/empty array values
            const sanitizedFilters = sanitizeFilters(filters)
            const data = await priceUpdatesApi.getProducts(sanitizedFilters)
            setProducts(data)
        } catch (err) {
            setError(err.message || 'Failed to load products')
            enqueueSnackbar(err.message || 'Failed to load products', { variant: 'error' })
        } finally {
            setLoading(false)
        }
    }

    const handleUpdate = (productId, field, value) => {
        setUpdates((prev) => ({
            ...prev,
            [productId]: {
                ...(prev[productId] || {}),
                [field]: value,
            },
        }))
    }

    const handleSave = async () => {
        try {
            setSaving(true)
            setError(null)
            setSuccess(null)

            const updateData = Object.entries(updates)
                .filter(([_, data]) => Object.keys(data).length > 0)
                .map(([productId, data]) => ({
                    product_id: parseInt(productId),
                    ...data,
                }))

            if (updateData.length === 0) {
                setError('No changes to save')
                enqueueSnackbar('No changes to save', { variant: 'warning' })
                return
            }

            await priceUpdatesApi.bulkUpdate({ updates: updateData })
            setSuccess('Prices updated successfully!')
            enqueueSnackbar('Prices updated successfully!', { variant: 'success', autoHideDuration: 1500 })
            setUpdates({})
            loadProducts()
        } catch (err) {
            setError(err.message || 'Failed to update prices')
            enqueueSnackbar(err.message || 'Failed to update prices', { variant: 'error' })
        } finally {
            setSaving(false)
        }
    }

    const handleGeneratePDF = async () => {
        try {
            setError(null)
            setSuccess(null)
            
            const productIds = selectedProducts.size > 0 
                ? Array.from(selectedProducts).map(id => parseInt(id))
                : products.map((p) => p.id)
            
            if (productIds.length === 0) {
                setError('Please select at least one product to generate PDF')
                enqueueSnackbar('Please select at least one product to generate PDF', { variant: 'warning' })
                return
            }
            
            const result = await whatsappGeneratePriceList(productIds, pdfLayout)
            if (result.pdf_url) {
                window.open(result.pdf_url, '_blank')
                setSuccess(`PDF generated successfully with ${productIds.length} product(s)!`)
                enqueueSnackbar(`PDF generated successfully with ${productIds.length} product(s)!`, { variant: 'success', autoHideDuration: 1500 })
            }
        } catch (err) {
            setError(err.message || 'Failed to generate PDF')
            enqueueSnackbar(err.message || 'Failed to generate PDF', { variant: 'error' })
        }
    }

    const handleSelectProduct = (productId) => {
        setSelectedProducts((prev) => {
            const newSet = new Set(prev)
            if (newSet.has(productId)) {
                newSet.delete(productId)
            } else {
                newSet.add(productId)
            }
            return newSet
        })
    }

    const handleSelectAll = (checked) => {
        if (checked) {
            setSelectedProducts(new Set(products.map((p) => p.id)))
        } else {
            setSelectedProducts(new Set())
        }
    }

    const handleFilterChange = (field, value) => {
        setFilters((prev) => ({
            ...prev,
            [field]: value,
        }))
    }

    const handleClearFilters = () => {
        setFilters({
            category_id: [],
            product_type: [],
        })
    }

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        )
    }

    return (
        <>
            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
                    {success}
                </Alert>
            )}

            <Paper sx={{ boxShadow: (theme) => theme.customShadows.soft }}>
                <Box sx={{ p: 2, borderBottom: '1px solid #eeeeee' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                        <Box sx={{ flexGrow: 1 }}></Box>
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                            <FormControl size="small" sx={{ minWidth: 150 }}>
                                <InputLabel>PDF Type</InputLabel>
                                <Select
                                    value={pdfLayout}
                                    label="PDF Type"
                                    onChange={(e) => setPdfLayout(e.target.value)}
                                >
                                    <MenuItem value="regular">Regular PDF</MenuItem>
                                    <MenuItem value="catalog">Catalog PDF</MenuItem>
                                </Select>
                            </FormControl>
                            <Button
                                variant="outlined"
                                startIcon={<DownloadIcon />}
                                onClick={handleGeneratePDF}
                                disabled={products.length === 0}
                            >
                                Generate PDF {selectedProducts.size > 0 && `(${selectedProducts.size})`}
                            </Button>
                            <Button
                                variant="contained"
                                startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                                onClick={handleSave}
                                disabled={saving || Object.keys(updates).length === 0}
                            >
                                {saving ? 'Saving...' : 'Save Updates'}
                            </Button>
                        </Box>
                    </Box>
                </Box>

                <DailyUpdateFilters
                    filters={filters}
                    categories={categories}
                    productsCount={products.length}
                    selectedCount={selectedProducts.size}
                    onFilterChange={handleFilterChange}
                    onClearFilters={handleClearFilters}
                />

                <DailyUpdateTableComponent
                    products={products}
                    updates={updates}
                    selectedProducts={selectedProducts}
                    onUpdate={handleUpdate}
                    onSelectProduct={handleSelectProduct}
                    onSelectAll={handleSelectAll}
                />
            </Paper>
        </>
    )
}

export default DailyUpdateList

