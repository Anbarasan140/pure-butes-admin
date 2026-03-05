import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Link, CircularProgress } from '@mui/material'
import { formatCurrency, formatDateTime } from 'utils/helpers'

/**
 * Price History table component
 * Displays price update history in a table format
 */
export const PriceHistoryTable = ({ updates, loading, onViewHistory }) => {
    return (
        <Box
            sx={{
                borderRadius: 2,
                bgcolor: 'background.paper',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            }}
        >
            <TableContainer>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Date &amp; Time</TableCell>
                            <TableCell>Product</TableCell>
                            <TableCell align="right">Regular Price</TableCell>
                            <TableCell align="right">Discount</TableCell>
                            <TableCell align="right">Selling Price</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading && (
                            <TableRow>
                                <TableCell colSpan={6} align="center">
                                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 3 }}>
                                        <CircularProgress size={24} />
                                        <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                                            Loading...
                                        </Typography>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        )}

                        {!loading && updates.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} align="center">
                                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                                        No price changes found for the selected filters.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        )}

                        {!loading && updates.map((update) => (
                            <TableRow key={update.id} hover>
                                <TableCell>
                                    {formatDateTime(update.created_at || update.updated_at)}
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2" fontWeight={500}>
                                        {update.product?.name}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {update.product?.item_code}
                                    </Typography>
                                </TableCell>
                                <TableCell align="right">
                                    {formatCurrency(update.new_regular_price ?? 0)}
                                </TableCell>
                                <TableCell align="right">
                                    {update.new_discount_value
                                        ? `${
                                            update.new_discount_type === 'percentage'
                                                ? `${update.new_discount_value}%`
                                                : formatCurrency(update.new_discount_value)
                                        }`
                                        : '-'}
                                </TableCell>
                                <TableCell align="right">
                                    {formatCurrency(
                                        update.new_selling_price ?? update.new_regular_price ?? 0
                                    )}
                                </TableCell>
                                <TableCell align="center">
                                    <Link
                                        component="button"
                                        sx={{
                                            color: '#3b82f6',
                                            textDecoration: 'none',
                                            fontWeight: 500,
                                            fontSize: '0.875rem',
                                            '&:hover': {
                                                textDecoration: 'underline',
                                            },
                                        }}
                                        onClick={() => {
                                            const productId = update.product?.id || update.product_id
                                            onViewHistory(productId)
                                        }}
                                    >
                                        View History
                                    </Link>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    )
}

