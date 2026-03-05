import { Box, Grid, TextField, MenuItem, Button } from '@mui/material'

/**
 * Price History filters component
 * Handles date range and product filters
 */
export const PriceHistoryFilters = ({
    products,
    selectedProduct,
    fromDate,
    toDate,
    loading,
    onProductChange,
    onFromDateChange,
    onToDateChange,
    onFilter,
}) => {
    return (
        <Box
            sx={{
                mb: 3,
                p: 2.5,
                borderRadius: 2,
                bgcolor: 'background.paper',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            }}
        >
            <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={4}>
                    <TextField
                        select
                        fullWidth
                        label="Product"
                        size="small"
                        value={selectedProduct}
                        onChange={(e) =>
                            onProductChange(
                                e.target.value === 'all' ? 'all' : Number(e.target.value)
                            )
                        }
                    >
                        <MenuItem value="all">All Products</MenuItem>
                        {products.map((product) => (
                            <MenuItem key={product.id} value={product.id}>
                                {product.name} ({product.item_code})
                            </MenuItem>
                        ))}
                    </TextField>
                </Grid>
                <Grid item xs={12} md={3}>
                    <TextField
                        fullWidth
                        label="From Date"
                        type="date"
                        size="small"
                        value={fromDate}
                        onChange={(e) => onFromDateChange(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                    />
                </Grid>
                <Grid item xs={12} md={3}>
                    <TextField
                        fullWidth
                        label="To Date"
                        type="date"
                        size="small"
                        value={toDate}
                        onChange={(e) => onToDateChange(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                    />
                </Grid>
                <Grid item xs={12} md={2}>
                    <Button
                        fullWidth
                        variant="contained"
                        color="success"
                        onClick={onFilter}
                        disabled={loading}
                    >
                        {loading ? 'Loading...' : 'Filter'}
                    </Button>
                </Grid>
            </Grid>
        </Box>
    )
}

