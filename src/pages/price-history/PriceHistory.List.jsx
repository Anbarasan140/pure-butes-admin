import { useEffect, useState } from 'react'

// material-ui
import { Box, Alert, CircularProgress } from '@mui/material'

// project import
import { PageHeader } from 'components/PageHeader'
import { priceUpdatesApi } from 'models/priceupdate'
import { productList } from 'models/product'
import { formatDateForApi } from 'utils/helpers'
import { PriceHistoryFilters } from './list/PriceHistory.List.Filter'
import { PriceHistoryTable as PriceHistoryTableComponent } from './list/PriceHistory.List.Table'
import { PriceHistoryToolbar } from './list/PriceHistory.List.Toolbar'
import ProductHistoryDialog from './components/ProductHistoryDialog'

/**
 * Price History page base component
 */
const PriceHistoryList = () => {
    return (<>
        <PageHeader title="Price Change History" breadcrumbs={[{ path: '#', label: 'Price History' }]} />
        <PriceHistoryTable />
    </>)
}

/**
 * Price History table component
 * Handles state orchestration and data loading
 */
const PriceHistoryTable = () => {
    const [products, setProducts] = useState([])
    const [updates, setUpdates] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    
    // Filter state
    const [selectedProduct, setSelectedProduct] = useState('all')
    const today = formatDateForApi(new Date())
    const [fromDate, setFromDate] = useState(today)
    const [toDate, setToDate] = useState(today)
    
    // Dialog state
    const [historyDialogOpen, setHistoryDialogOpen] = useState(false)
    const [historyProductId, setHistoryProductId] = useState(null)

    useEffect(() => {
        loadInitialData()
    }, [])

    const loadInitialData = async () => {
        try {
            setLoading(true)
            setError(null)

            // Load products
            const productsResponse = await productList({ limit: 100 })
            setProducts(productsResponse?.data || productsResponse || [])

            // Set default dates to current date
            const currentDate = formatDateForApi(new Date())
            setFromDate(currentDate)
            setToDate(currentDate)

            // Load updates with current date as default
            const updatesData = await priceUpdatesApi.getByDateRange(currentDate, currentDate)
            setUpdates(updatesData || [])
        } catch (err) {
            setError(err.message || 'Failed to load price history')
        } finally {
            setLoading(false)
        }
    }

    const handleFilter = async () => {
        try {
            setLoading(true)
            setError(null)
            
            // Validate dates
            if (fromDate && toDate && new Date(fromDate) > new Date(toDate)) {
                setError('From date cannot be after To date')
                setLoading(false)
                return
            }

            const updatesData = await priceUpdatesApi.getByDateRange(
                fromDate || undefined,
                toDate || undefined
            )
            setUpdates(updatesData || [])
        } catch (err) {
            setError(err.message || 'Failed to load price history')
        } finally {
            setLoading(false)
        }
    }

    const handleReset = async () => {
        const currentDate = formatDateForApi(new Date())
        setFromDate(currentDate)
        setToDate(currentDate)
        setSelectedProduct('all')
        
        // Load updates with reset dates
        try {
            setLoading(true)
            setError(null)
            const updatesData = await priceUpdatesApi.getByDateRange(currentDate, currentDate)
            setUpdates(updatesData || [])
        } catch (err) {
            setError(err.message || 'Failed to load price history')
        } finally {
            setLoading(false)
        }
    }

    const handleViewHistory = (productId) => {
        if (productId) {
            setHistoryProductId(productId)
            setHistoryDialogOpen(true)
        }
    }

    // Filter updates by selected product
    const filteredUpdates =
        selectedProduct === 'all'
            ? updates
            : updates.filter(
                (update) =>
                    update.product_id === selectedProduct ||
                    update.product?.id === selectedProduct
            )

    return (
        <>
            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            <PriceHistoryToolbar onReset={handleReset} />

            <PriceHistoryFilters
                products={products}
                selectedProduct={selectedProduct}
                fromDate={fromDate}
                toDate={toDate}
                loading={loading}
                onProductChange={setSelectedProduct}
                onFromDateChange={setFromDate}
                onToDateChange={setToDate}
                onFilter={handleFilter}
            />

            <PriceHistoryTableComponent
                updates={filteredUpdates}
                loading={loading}
                onViewHistory={handleViewHistory}
            />

            <ProductHistoryDialog
                open={historyDialogOpen}
                onClose={() => setHistoryDialogOpen(false)}
                productId={historyProductId}
            />
        </>
    )
}

export default PriceHistoryList

