import { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Box, Typography, Grid, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button } from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { priceUpdatesApi } from '../../../models/priceupdate';
import { productDetail } from '../../../models/product';
import { formatCurrency, formatDateTime } from '../../../utils/helpers';

const formatDiscountLabel = (type, value) => {
  if (!type || !value) return '₹0.00';
  if (type === 'percentage') return `${value}%`;
  if (type === 'fixed') return formatCurrency(value);
  return '₹0.00';
};

const calculateSellingPrice = (original, type, value) => {
  if (!original) return 0;
  if (!type || !value) return original;

  let discountAmount = 0;
  if (type === 'percentage') {
    discountAmount = (original * value) / 100;
  } else if (type === 'fixed') {
    discountAmount = value;
  }

  return original - discountAmount;
};

const getChangeTypes = (update) => {
  const changes = [];
  if (update.old_regular_price !== update.new_regular_price) changes.push('Regular Price');
  if (
    update.old_discount_type !== update.new_discount_type ||
    update.old_discount_value !== update.new_discount_value
  ) {
    changes.push('Discount');
  }

  const oldSelling = calculateSellingPrice(
    update.old_regular_price,
    update.old_discount_type,
    update.old_discount_value
  );
  const newSelling = calculateSellingPrice(
    update.new_regular_price,
    update.new_discount_type,
    update.new_discount_value
  );
  if (oldSelling !== newSelling) changes.push('Selling');

  if (changes.length === 0) return 'Price Updated';
  return changes.join(', ');
};

const ProductHistoryDialog = ({ open, onClose, productId }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [product, setProduct] = useState(null);

  useEffect(() => {
    if (!open || !productId) return;

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [historyData, productData] = await Promise.all([
          priceUpdatesApi.getProductHistory(productId),
          productDetail(productId),
        ]);

        const historyItems = Array.isArray(historyData?.history)
          ? historyData.history
          : historyData;

        const basicProduct = historyData?.product || {};
        const fullProduct = productData?.data || productData || {};

        setHistory(historyItems || []);
        setProduct({
          ...fullProduct,
          ...basicProduct,
        });
      } catch (err) {
        setError(err.message || 'Failed to load price history');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [open, productId]);

  const handleClose = () => {
    if (loading) return;
    onClose?.();
  };

  if (!open || !productId) return null;

  console.log(product);
  const currentOriginal = product?.regular_price ?? 0;
  const currentDiscountLabel = formatDiscountLabel(
    product?.product_discount?.discount_type,
    product?.product_discount?.discount_value
  );
  const currentDiscountAmount = product?.product_discount?.discount_value ?? 0;
  const currentSelling =
    product?.selling_price ??
    calculateSellingPrice(currentOriginal, product?.product_discount?.discount_type, product?.product_discount?.discount_value);
    calculateSellingPrice(currentOriginal, product?.product_discount?.discount_type, product?.product_discount?.discount_value);
  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 1.5,
        }}
      >
        <Box>
          <Typography variant="h6" fontWeight={600}>
            Price History
          </Typography>
          {product && (
            <Typography variant="body2" color="text.secondary">
              {product.name} ({product.item_code})
            </Typography>
          )}
        </Box>
        <IconButton onClick={handleClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 0, pb: 2 }}>
        {error && (
          <Box mb={2}>
            <Typography variant="body2" color="error">
              {error}
            </Typography>
          </Box>
        )}

        {/* Current Pricing Summary */}
        <Box
          sx={{
            mb: 3,
            p: 3,
            borderRadius: 2,
            bgcolor: 'background.paper',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          <Typography variant="h5" color="text.secondary" gutterBottom>
            Current Pricing
          </Typography>
          <Grid container spacing={4}>
            <Grid item size={{sm:3, xs:12}}>
              <Typography variant="caption" color="text.secondary">
                Regular Price
              </Typography>
              <Typography variant="h6" fontWeight={600}>
                {formatCurrency(currentOriginal)}
              </Typography>
            </Grid>
            <Grid item size={{sm:3, xs:12}}>
              <Typography variant="caption" color="text.secondary">
                Discount
              </Typography>
              <Typography variant="h6" fontWeight={600} color="success.main">
                {currentDiscountLabel}
              </Typography>
            </Grid>
            <Grid item size={{sm:3, xs:12}} >
              <Typography variant="caption" color="text.secondary">
                Discount Amount
              </Typography>
              <Typography variant="h6" fontWeight={600} color="warning.main">
                {formatCurrency(currentDiscountAmount)}
              </Typography>
            </Grid>
            <Grid item size={{sm:3, xs:12}}>
              <Typography variant="caption" color="text.secondary">
                Selling Price
              </Typography>
              <Typography variant="h6" fontWeight={600} color="primary.main">
                {formatCurrency(currentSelling)}
              </Typography>
            </Grid>
          </Grid>
        </Box>

        {/* Price Change Timeline */}
        <Box
          sx={{
            p: 2.5,
            borderRadius: 2,
            bgcolor: 'background.paper',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Price Change Timeline
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Date &amp; Time</TableCell>
                  <TableCell>Regular Price</TableCell>
                  <TableCell>Discount</TableCell>
                  <TableCell>Selling Price</TableCell>
                  <TableCell>Change Type</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {history.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography variant="body2" color="text.secondary">
                        No price changes recorded yet.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
                {history.map((update) => {
                  const oldSelling = calculateSellingPrice(
                    update.old_regular_price,
                    update.old_discount_type,
                    update.old_discount_value
                  );
                  const newSelling = calculateSellingPrice(
                    update.new_regular_price,
                    update.new_discount_type,
                    update.new_discount_value
                  );

                  return (
                    <TableRow key={update.id} hover>
                      <TableCell>
                        {formatDateTime(update.created_at || update.updated_at)}
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          color="error.main"
                          sx={{ textDecoration: 'line-through' }}
                        >
                          {formatCurrency(update.old_regular_price ?? 0)}
                        </Typography>
                        <Typography variant="body2" color="success.main">
                          {formatCurrency(update.new_regular_price ?? 0)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {formatDiscountLabel(
                            update.old_discount_type,
                            update.old_discount_value
                          )}{' '}
                          →{' '}
                          {formatDiscountLabel(
                            update.new_discount_type,
                            update.new_discount_value
                          )}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          color="error.main"
                          sx={{ textDecoration: 'line-through' }}
                        >
                          {formatCurrency(oldSelling)}
                        </Typography>
                        <Typography variant="body2" color="success.main">
                          {formatCurrency(newSelling)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {getChangeTypes(update)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ProductHistoryDialog;


