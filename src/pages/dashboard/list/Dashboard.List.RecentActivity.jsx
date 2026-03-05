import { useNavigate } from 'react-router-dom'
import RecentPriceUpdates from '../components/RecentPriceUpdates'
import RecentOrders from '../components/RecentOrders'

/**
 * Dashboard recent activity component
 * Displays recent price updates table
 */
export const DashboardRecentActivity = ({ updates, onViewHistory }) => {
    const navigate = useNavigate()

    return (
        <RecentPriceUpdates
            updates={updates}
            onViewAll={() => navigate('/price-history')}
            onViewUpdate={(update) => {
                const productId = update.product?.id || update.product_id
                onViewHistory(productId)
            }}
        />
    )
}


export const DashboardRecentOrder = ({ updates, onViewHistory }) => {
    const navigate = useNavigate()

    return (
        <RecentOrders
            updates={updates}
            onViewAll={() => navigate('/orders')}
            onViewUpdate={(update) => {
                const productId = update.product?.id || update.product_id
                onViewHistory(productId)
            }}
        />
    )
}
