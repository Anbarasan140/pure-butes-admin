import { useEffect, useState } from 'react';
import { Box, Grid, Typography, TextField, MenuItem, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Link } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import MainCard from 'components/MainCard';
import { priceUpdatesApi } from '../../models/priceupdate';
import { productsApi } from '../../models/product';
import { formatDateTime } from '../../utils/helpers';
import DirhamIcon from '../../assets/images/dirham-symbol.png'
import DirhamIconColor from '../../assets/images/Dirham-Symbol-color.png'


const formatDateForApi = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return '—';

    return (
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{paddingRight: '1px' }}>₹</span>
          {parseFloat(amount).toFixed(2)}
        </span>
    );
};

const PriceHistory = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [selectedProduct, setSelectedProduct] = useState('all');
  // Set default dates to current date
  const today = formatDateForApi(new Date());

  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load products
        const productsData = await productsApi.getAll({ per_page: 1000 });
        setProducts(productsData?.data || []);

        // Set default dates to current date
        const currentDate = formatDateForApi(new Date());

        setFromDate(currentDate);
        setToDate(currentDate);

        // Load updates with current date as default
        const updatesData = await priceUpdatesApi.getByDateRange(currentDate, currentDate);
        setUpdates(updatesData || []);
      } catch (err) {
        console.error('Error loading price history:', err);
        setError(err.message || 'Failed to load price history');
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const handleFilter = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Validate dates
      if (fromDate && toDate && new Date(fromDate) > new Date(toDate)) {
        setError('From date cannot be after To date');
        setLoading(false);
        return;
      }

      const updatesData = await priceUpdatesApi.getByDateRange(
        fromDate || undefined,
        toDate || undefined
      );
      setUpdates(updatesData || []);
    } catch (err) {
      console.error('Error filtering price history:', err);
      setError(err.message || 'Failed to load price history');
    } finally {
      setLoading(false);
    }
  };

  const filteredUpdates =
    selectedProduct === 'all'
      ? updates
      : updates.filter(
          (update) =>
            update.product_id === selectedProduct ||
            update.product?.id === selectedProduct
        );

  return (
    <MainCard
      title="Price Change History"
      secondary={
        <Button variant="outlined" color="secondary" onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </Button>
      }
    >
      <Box>
        {/* Filters */}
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
                  setSelectedProduct(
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
                onChange={(e) => setFromDate(e.target.value)}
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
                onChange={(e) => setToDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="contained"
                color="success"
                onClick={handleFilter}
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Filter'}
              </Button>
            </Grid>
          </Grid>
          {error && (
            <Box mt={2}>
              <Typography variant="body2" color="error">
                {error}
              </Typography>
            </Box>
          )}
        </Box>

        {/* History Table */}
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
                      <Typography variant="body2" color="text.secondary">
                        Loading...
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}

                {!loading && filteredUpdates.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Typography variant="body2" color="text.secondary">
                        No price changes found for the selected filters.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}

                {!loading && filteredUpdates.map((update) => (
                  <TableRow key={update.id} hover>
                    <TableCell>{formatDateTime(update.created_at || update.updated_at)}</TableCell>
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
                      {console.log(update)}
                      {update.new_discount_value
                        ? `${
                            update.new_discount_type === 'percentage'
                              ? `${update.new_discount_value}%`
                              : formatCurrency(update.new_discount_value)
                          }`
                        : '-'}
                    </TableCell>
                    <TableCell align="right">
                      {formatCurrency(update.new_discount_value)}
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
                          const productId = update.product?.id || update.product_id;
                          if (productId) {
                            navigate(`/price-history/${productId}`);
                          }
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
      </Box>
    </MainCard>
  );
};

export default PriceHistory;
