import { Box, Button, Grid, Paper, Stack, Typography } from '@mui/material'
import { DashboardStats } from './Dashboard.List.Stats'
import { DashboardRecentActivity, DashboardRecentOrder } from './Dashboard.List.RecentActivity'
import { DashboardQuickActions } from './Dashboard.List.QuickActions'
import MainCard from '../../../components/MainCard'
import IncomeAreaChart from '../components/IncomeAreaChart'
import { useState } from 'react'
import MonthlyBarChart from '../components/MonthlyBarChart'
import SectionTitle from '../components/SectionTitle'
import { TrendingUp } from '@mui/icons-material'
import CategoryCard from './CategoryCard'
import DirhamIcon from '../../../assets/images/dirham-symbol.png'
import DirhamIconColor from '../../../assets/images/Dirham-Symbol-color.png'
import { getCurrencyData } from '../../../utils/helpers'

/**
 * Dashboard content component
 * Orchestrates the layout of stats, recent activity, and quick actions
 */
export const DashboardContent = ({ stats, onViewHistory }) => {
    const [view, setView] = useState('weekly'); 
    const CurrencyWithIcon = ({ amount, color = false, ...props }) => {
        const currencyData = getCurrencyData(amount);
        
        return (
            <Stack direction="row" spacing={0.5} alignItems="center" {...props}>
                <img
                    src={color ? DirhamIconColor : DirhamIcon}
                    width={20}
                    alt="AED"
                />
                <span>{currencyData.amount}</span>
            </Stack>
        );
    };
    return (
        <>
        <Grid container spacing={5}>
            <Grid item size={{ xs: 12 }} sx={{ order: { xs: 1, lg: 1 } }} >
                <DashboardStats stats={stats} />
            </Grid>
            <Grid item size={{ lg:8, xs:12}} sx={{ order: { xs: 2, lg: 2 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }} >
                    <SectionTitle title="Order Overview" variant='h4' sx={{ mt: 3, mb: 5 }} />
                    <Stack direction="row" sx={{ alignItems: 'center', gap: '5px' }}>
                        <Button
                        size="medium"
                        onClick={() => setView('monthly')}
                        sx={{'&:hover':{ background: '#10b981', color: 'white' }}}
                        color={view === 'monthly' ? 'primary' : 'primary'}
                        variant={view === 'monthly' ? 'contained' : 'outlined'}
                        >
                        Month
                        </Button>
                        <Button
                        size="medium"
                        sx={{'&:hover':{ background: '#10b981', color: 'white' }}}
                        onClick={() => setView('weekly')}
                        color={view === 'weekly' ? 'primary' : 'primary'}
                        variant={view === 'weekly' ? 'contained' : 'outlined'}
                        >
                        Week
                        </Button>
                    </Stack>
                </Box>
                <MainCard content={false}>
                    <Box sx={{ p: 2 }}>
                        <IncomeAreaChart view={view} data={stats.charts} />
                    </Box>
                </MainCard>
            </Grid>

            <Grid item size={{ lg:4, xs:12}} sx={{ order: { xs: 3, lg: 3 } }}>
                <SectionTitle title="Revenue Overview" variant='h4' sx={{ mt: 3, mb: 5 }} />
                <MainCard content={false}>
                <Box sx={{ p: 3, pb: 0 }}>
                    <Stack sx={{ gap: 2 }}>
                    <Typography variant="h6" color="text.secondary">
                        This Week Statistics
                    </Typography>
                    <Typography variant="h3">
                        <CurrencyWithIcon amount={stats.charts.order_summary.total || 0} />
                    </Typography>
                    </Stack>
                </Box>
                <MonthlyBarChart item={stats.charts} />
                </MainCard>
            </Grid>


            <Grid item size={{ xs: 12, lg: 9 }} sx={{ order: { xs: 4, lg: 4 } }}>
                <Box sx={styles.headerLeft}>
                    <SectionTitle title="Recent Orders" variant='h4' sx={{ mt: 3, mb: 5 }} />
                    <TrendingUp sx={styles.headerIcon} />
                </Box>
                <DashboardRecentOrder
                    updates={stats.recent_orders || []}
                    onViewHistory={onViewHistory}
                />
            </Grid>

            <Grid item size={{ xs: 12, md: 6, lg: 3 }} sx={{ order: { xs: 5, md: 5 } }}>
                <DashboardQuickActions />
            </Grid>

            <Grid item size={{ xs: 12, lg: 9 }} sx={{ order: { xs: 7, lg: 6 } }}>
                <Box sx={styles.headerLeft}>
                    <SectionTitle title="Recent Price Updates" variant='h4' sx={{ mt: 3, mb: 5 }} />
                    <TrendingUp sx={styles.headerIcon} />
                </Box>
                <DashboardRecentActivity
                    updates={stats.recent_price_changes || []}
                    onViewHistory={onViewHistory}
                />
            </Grid>

            <Grid item size={{ xs: 12, md: 6, lg: 3 }} sx={{ order: { xs: 6, lg: 7 } }}>
                <CategoryGrid categories={stats.statistics.categories.data} />
            </Grid>

        </Grid>
        </>
    )
}
const CategoryGrid = ({ categories }) => {
  return (
    <Box>
        <SectionTitle title="Categories" variant='h4' sx={{ mt: 3, mb: 5 }} />
        <Paper
        elevation={0}
        sx={{
            px: 2.5,
            py: 1.8,
            borderRadius: 2.5,
            cursor: 'pointer',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            transition: 'all 0.25s ease',
            boxShadow: '0 6px 16px rgba(0,0,0,0.07)',
            '&:hover': {
            boxShadow: '0 6px 16px rgba(0,0,0,0.07)',
            transform: 'translateY(-1px)',
            },
        }}
        >
            {categories.map((cat) => (
            <CategoryCard
                name={cat.name}
                image={cat.image_url}
                productCount={cat.products_count}
                onClick={() => console.log(cat)}
            />
            ))}
        </Paper>
    </Box>
  );
};

const styles = {
    headerLeft: {
        display: 'flex',
        alignItems: 'baseline',
        gap: 1.5,
    },

    headerIcon: {
        color: '#10b981',
        fontSize: 24,
    },
}
