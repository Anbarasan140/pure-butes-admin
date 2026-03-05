import { Stack } from '@mui/material'
import { Inventory as InventoryIcon, TrendingUp as TrendingUpIcon, People as PeopleIcon, Warning as WarningIcon } from '@mui/icons-material'
import StatCard from '../components/StatCard'

/**
 * Dashboard stats component
 * Displays summary statistics cards
 */
export const DashboardStats = ({ stats }) => {
    const statCards = [
        {
            title: 'Total Products',
            value: stats.statistics.products.total,
            icon: InventoryIcon,
            color: '#3b82f6',
            borderColor: '#3b82f6',
            background: '#DDEAFF'
        },
        {
            title: 'Active Products',
            value: stats.statistics.products.active,
            icon: TrendingUpIcon,
            color: '#10b981',
            borderColor: '#10b981',
            background: '#D5FFF1'
        },
        {
            title: 'Total Customers',
            value: stats.statistics.customers.total,
            icon: PeopleIcon,
            color: '#8b5cf6',
            borderColor: '#8b5cf6',
            background: '#EEE6FE'
        },
        {
            title: 'Updates Sent Today',
            value: stats.statistics.price_updates?.today || 0,
            icon: WarningIcon,
            color: '#f59e0b',
            borderColor: '#f59e0b',
            background: '#FFECCD'
        },
    ]

    return (
            <Stack
                direction={{ md: "row", xs: "column" }}
                width="100%"
                spacing={{md: 4, xs: 0}}
                sx={{
                    height: 'auto',
                    gap: { xs: '30px', md: 0 }
                }}
            >  
            {statCards.map((card) => (
                <StatCard key={card.title} {...card} />
            ))}
        </Stack>
    )
}

