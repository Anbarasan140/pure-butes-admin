import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Link,
  Avatar,
  Chip,
  Button,
  Stack,
} from '@mui/material';
import DirhamIcon from '../../../assets/images/dirham-symbol.png'
import DirhamIconColor from '../../../assets/images/Dirham-Symbol-color.png'
import { TrendingUp, Visibility, History } from '@mui/icons-material';
import { formatCurrency, formatDateTime, getCurrencyData } from '../../../utils/helpers';

const RecentPriceUpdates = ({ updates = [], onViewAll, onViewUpdate }) => {
  const visibleUpdates = updates.slice(0, 5);

  if (visibleUpdates.length === 0) {
    return (
      <Card sx={styles.card}>
        <CardContent sx={styles.emptyState}>
          <History sx={{ fontSize: 48, color: 'text.secondary', opacity: 0.3 }} />
          <Typography variant="h6" color="text.secondary" sx={{ mt: 2 }}>
            No recent price updates
          </Typography>
        </CardContent>
      </Card>
    );
  }

  const CurrencyWithIcon = ({ amount, color = false, ...props }) => {
    const currencyData = getCurrencyData(amount);
    
    return (
        <Stack direction="row" spacing={0.5} alignItems="center" sx={{justifyContent: 'start'}} {...props}>
          <span style={{paddingRight: '1px', color: color ?? '#749633'}}>₹</span>
          <span>{currencyData.amount}</span>
        </Stack>
    );
  };

  return (
    <Card sx={styles.card}>
      <CardContent sx={styles.cardContent}>
        {/* Header */}
        <Box sx={styles.header}>
            <Link component="button" onClick={onViewAll} sx={styles.viewAllLink}>
              View All History →
            </Link>
        </Box>

        {/* Table */}
        <TableContainer>
          <Table sx={styles.table}>
            <TableHead>
              <TableRow sx={styles.tableHeadRow}>
                <TableCell sx={styles.headerCell}>Product</TableCell>
                <TableCell sx={styles.headerCell}>Old Price</TableCell>
                <TableCell sx={styles.headerCell}>New Price</TableCell>
                <TableCell sx={styles.headerCell}>Change</TableCell>
                <TableCell sx={styles.headerCell}>Updated</TableCell>
                <TableCell sx={styles.headerCell} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visibleUpdates.map((update) => (
                <TableRow key={update.id} sx={styles.tableRow}>
                  {/* Product */}
                  <TableCell sx={styles.productCell}>
                    <Box sx={styles.productContent}>
                      <Avatar sx={styles.productAvatar}>
                        {update.product.name.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body1" fontWeight={600} sx={styles.productName}>
                          {update.product.name}
                        </Typography>
                        <Typography variant="caption" sx={styles.productCode}>
                          {update.product.item_code}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  {/* Old Price */}
                  <TableCell sx={styles.cell}>
                    <Typography variant="h5" sx={styles.oldPrice}>
                      <CurrencyWithIcon amount={update.old_regular_price || 0} />
                    </Typography>
                  </TableCell>

                  {/* New Price */}
                  <TableCell sx={styles.cell}>
                    <Typography variant="h5" fontWeight={700} sx={styles.newPrice}>
                      <CurrencyWithIcon amount={update.new_regular_price || 0} color='true' />
                    </Typography>
                  </TableCell>

                  {/* Change */}
                  <TableCell sx={styles.cell}>
                    <Chip
                      icon={<TrendingUp sx={{ fontSize: 14 }} />}
                      label={`+${formatCurrency(update.new_regular_price - update.old_regular_price)} (${(((update.new_regular_price - update.old_regular_price) / update.old_regular_price) * 100 || 0).toFixed(1)}%)`}
                      sx={styles.changeBadge}
                      size="medium"
                    />
                  </TableCell>

                  {/* Updated */}
                  <TableCell sx={styles.cell}>
                    <Typography variant="h5" sx={styles.dateText}>
                      {formatDateTime(update.updated_at)}
                    </Typography>
                  </TableCell>

                  {/* Actions */}
                  <TableCell align="right" sx={styles.actionsCell}>
                    {onViewUpdate && (
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<Visibility sx={{ fontSize: 16 }} />}
                        onClick={() => onViewUpdate(update)}
                        sx={styles.actionButton}
                      >
                        View
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
};

export default RecentPriceUpdates;

// ===================== STYLES =====================

const styles = {
  card: {
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    borderRadius: 3,
    overflow: 'hidden',
  },

  cardContent: {
    p: 0,
  },

  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    py: 8,
  },

  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    px: 3,
    py: 2.5,
    borderBottom: '1px solid',
    borderColor: 'divider',
  },

  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
  },

  headerIcon: {
    color: '#10b981',
    fontSize: 24,
  },

  viewAllLink: {
    color: '#10b981',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: '0.875rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
    margin: 'auto',
    marginRight: '0 !important',
    '&:hover': {
      textDecoration: 'underline',
      color: '#059669',
    },
  },

  table: {
    minWidth: 650,
  },

  tableHeadRow: {
    bgcolor: 'grey.100',
  },

  headerCell: {
    fontWeight: 700,
    fontSize: '14px',
    color: 'text.secondary',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    py: 2,
    borderBottom: '2px solid',
    borderColor: 'divider',
  },

  tableRow: {
    transition: 'all 0.2s',
    '&:hover': {
      bgcolor: 'rgba(16, 185, 129, 0.04)'
    },
    '&:last-child td': {
      borderBottom: 0,
    },
  },

  productCell: {
    py: 2.5,
  },

  productContent: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
  },

  productAvatar: {
    bgcolor: '#10b981',
    width: 44,
    height: 44,
    fontSize: '1.1rem',
    fontWeight: 700,
  },

  productName: {
    color: 'text.primary',
    lineHeight: 1.3,
    fontSize: '0.95rem',
  },

  productCode: {
    color: 'text.secondary',
    display: 'block',
    mt: 0.3,
    fontSize: '0.75rem',
  },

  cell: {
    py: 2.5,
  },

  oldPrice: {
    color: 'text.secondary',
    textDecoration: 'line-through',
    fontWeight: 400,
  },

  newPrice: {
    color: '#10b981',
    fontSize: '1.05rem',
  },

  changeBadge: {
    bgcolor: 'rgba(16, 185, 129, 0.12)',
    color: '#10b981',
    fontWeight: 700,
    fontSize: '0.75rem',
    height: '30px',
    '& .MuiChip-icon': {
      color: '#10b981',
    },
    '& .MuiChip-label': {
      px: 1.5,
    },
  },

  dateText: {
    color: 'text.secondary',
    fontSize: '0.875rem',
  },

  actionsCell: {
    py: 2.5,
  },

  actionButton: {
    bgcolor: '#10b981',
    color: '#fff',
    fontWeight: 600,
    textTransform: 'none',
    px: 2.5,
    py: 0.75,
    fontSize: '0.875rem',
    boxShadow: 'none',
    '&:hover': {
      bgcolor: '#10b981',
      boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
      transform: 'translateY(-1px)',
    },
    transition: 'all 0.2s',
    '& .MuiButton-startIcon': {
      marginRight: 0.5,
    },
  },
};