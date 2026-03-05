import { useEffect, useState } from 'react'

// material-ui
import { Box, Alert, CircularProgress } from '@mui/material'

// project import
import { PageHeader } from 'components/PageHeader'
import { useDashboard } from './hooks/useDashboard'
import { DashboardContent } from './list/Dashboard.List.Content'
import ProductHistoryDialog from '../price-history/components/ProductHistoryDialog'
import SectionTitle from './components/SectionTitle'

/**
 * Dashboard page base component
 */
const DashboardList = () => {
    return (<>

        <SectionTitle title="Dashboard Overview" variant='h4' sx={{ mt: 3, mb: 5 }} />
        <DashboardTable />
    </>)
}

/**
 * Dashboard table component
 * Handles state orchestration and data loading
 */
const DashboardTable = () => {
    const { stats, loading, error, loadDashboard } = useDashboard()
    const [historyDialogOpen, setHistoryDialogOpen] = useState(false)
    const [historyProductId, setHistoryProductId] = useState(null)

    useEffect(() => {
        loadDashboard()
    }, [])

    const handleViewHistory = (productId) => {
        if (productId) {
            setHistoryProductId(productId)
            setHistoryDialogOpen(true)
        }
    }

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress sx={{ color: '#10b981' }} />
            </Box>
        )
    }

    if (error) {
        return (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => {}}>
                {error}
            </Alert>
        )
    }

    if (!stats) return null

    return (
        <>
            <DashboardContent
                stats={stats}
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

export default DashboardList

