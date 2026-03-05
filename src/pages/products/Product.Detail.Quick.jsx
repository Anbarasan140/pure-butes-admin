import PropTypes from 'prop-types'
import { useEffect, useState } from 'react'

import {
    DialogContent, DialogTitle, Stack, Typography, Card, CardContent,
    Grid, InputLabel, IconButton, Tooltip, Dialog, Divider, Box, CircularProgress,
    Chip, Avatar
} from '@mui/material'
import { EditOutlined, CloseOutlined, FileTextOutlined, TagOutlined, DollarOutlined, InboxOutlined } from '@ant-design/icons'

// project import
import StringAvatar from 'components/common/StringAvatar'
import { useEventBusContext } from 'services/provider/EventBusProvider'
import { getPermissionKeys } from 'utils/util'
import { EVENT_PRODUCT_DETAIL_INIT, EVENT_PRODUCT_UPDATE_INIT, EVENT_PRODUCT_UPDATE_SUCCESS } from 'models/events/product.event'
import { productDetail } from 'models/product'
import { getImageUrl, formatDate } from 'utils/helpers'
import { useApiData } from 'services/hook/useApiData'
import DirhamIcon from '../../assets/images/dirham-symbol.png'
import { getCurrencyData } from '../../utils/helpers'
import DirhamIconColor from '../../assets/images/Dirham-Symbol-color.png'

/*
 * Initiate Product detail popup
 */
export const ProductDetailDialog = ({ isEdit = true }) => {
    const [productId, setProductId] = useState(null)
    const eventbus = useEventBusContext()

    useEffect(() => {
        return eventbus.on(EVENT_PRODUCT_DETAIL_INIT, (data) => {
            setProductId(data.id) 
        })
    }, [eventbus])

    return (
        <Dialog 
            open={productId != null} 
            maxWidth="lg" 
            fullWidth 
            scroll={'body'} 
            onClose={() => setProductId(null)}
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
                }
            }}
        >
            {productId && <ProductDetail productId={productId} isEdit={isEdit} onClose={() => setProductId(null)} />}
        </Dialog>
    )
}


/*
 * Product Detail Content
 */
const ProductDetail = ({ productId, isEdit, onClose }) => {
    const eventbus = useEventBusContext()
    const permissionsKeys = getPermissionKeys('product')

    const [data, , loading, loadData] = useApiData({ data: {} }, {}, (params, setData) => {
        if (!productId) {
            setData({})
            return
        }
        productDetail(productId).then((res) => {
            setData(res.data || res)
        })
        .catch((res) => {
            console.error('Failed to load product details:', res)
            setData({})
        })
    })

    // Reload data when product is updated
    useEffect(() => {
        return eventbus.on(EVENT_PRODUCT_UPDATE_SUCCESS, () => {
            loadData()
        })
    }, [eventbus, loadData])

    // Load data on mount
    useEffect(() => {
        if (productId) {
            loadData()
        }
    }, [productId, loadData])

    const InfoCard = ({ icon, label, value, color = 'primary' }) => (
        <Card 
            variant="outlined" 
            sx={{ 
                height: '100%',
                borderRadius: 2,
                transition: 'all 0.3s ease',
                '&:hover': {
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    transform: 'translateY(-2px)'
                }
            }}
        >
            <CardContent>
                <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar sx={{ bgcolor: `${color}.lighter`, color: `${color}.main`, width: 48, height: 48 }}>
                        {icon}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                            {label}
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 600, mt: 0.5, textTransform: 'capitalize' }}>
                            {value || '-'}
                        </Typography>
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    )

    const DetailRow = ({ label, value, fullWidth = false }) => (
        <Grid item size={{ xs: 12, sm: fullWidth ? 12 : 6 }}>
            <Box sx={{ 
                p: 2, 
                borderRadius: 2, 
                bgcolor: 'grey.50',
                transition: 'background-color 0.2s',
                '&:hover': { bgcolor: 'grey.100' },
                display: 'flex',
                gap: '10px',
                alignItems: 'baseline'
            }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {label}:
                </Typography>
                <Typography variant="h5" sx={{ mt: 0.5, fontWeight: 500 }}>
                    {value || '-'}
                </Typography>
            </Box>
        </Grid>
    )

    if (loading) {
        return (
            <>
                <DialogTitle sx={{ pb: 2 }}>Loading...</DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
                        <Stack alignItems="center" spacing={2}>
                            <CircularProgress size={50} />
                            <Typography variant="body2" color="text.secondary">Loading product details...</Typography>
                        </Stack>
                    </Box>
                </DialogContent>
            </>
        )
    }

    if (!data || !data.name) {
        return (
            <>
                <DialogTitle>Product Not Found</DialogTitle>
                <DialogContent>
                    <Box sx={{ p: 4, textAlign: 'center' }}>
                        <Typography variant="h6" color="error">Unable to load product details.</Typography>
                    </Box>
                </DialogContent>
            </>
        )
    }

     const CurrencyWithIcon = ({ amount, color = false, ...props }) => {
            const currencyData = getCurrencyData(amount);
            
            return (
                <Stack direction="row" spacing={0.5} alignItems="center" sx={{justifyContent: 'end'}} {...props}>
                    <img
                        src={color ? DirhamIconColor : DirhamIcon}
                        width={16}
                        alt="AED"
                    />
                    <span>{currencyData.amount}</span>
                </Stack>
            );
        };
    

    return (
        <>
            {/* Modern Header */}
            <DialogTitle sx={{ pb: 2, pt: 3 }}>
                <Stack direction="row" alignItems="flex-start" spacing={2} justifyContent="space-between">
                    <Stack direction="row" alignItems="center" spacing={2} sx={{ flexGrow: 1 }}>
                        <Box sx={{ position: 'relative' }}>
                            <StringAvatar text={data.name} size="large" />
                            <Box sx={{
                                position: 'absolute',
                                bottom: -4,
                                right: -4,
                                width: 16,
                                height: 16,
                                borderRadius: '50%',
                                bgcolor: data.status === 'active' ? 'success.main' : 'error.main',
                                border: '2px solid white'
                            }} />
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
                                {data.name}
                            </Typography>
                            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                                <Chip 
                                    label={data.status === 'active' ? 'Active' : 'Inactive'} 
                                    size="small"
                                    color={data.status === 'active' ? 'success' : 'error'}
                                    sx={{ fontWeight: 600 }}
                                />
                                {/* {data.item_code && (
                                    <Chip 
                                        label={data.item_code} 
                                        size="small"
                                        variant="outlined"
                                        icon={<TagOutlined />}
                                    />
                                )} */}
                                {data.category?.name && (
                                    <Chip 
                                        label={data.category.name} 
                                        size="small"
                                        variant="outlined"
                                    />
                                )}
                            </Stack>
                        </Box>
                    </Stack>

                    <Stack direction="row" spacing={1}>
                        {permissionsKeys.can_update && isEdit && (
                            <Tooltip title="Edit Product">
                                <IconButton 
                                    color="primary"
                                    onClick={() => {
                                        onClose()
                                        eventbus.fire(EVENT_PRODUCT_UPDATE_INIT, productId)
                                    }} 
                                    sx={{ 
                                        bgcolor: 'primary.lighter',
                                        '&:hover': { bgcolor: 'primary.light' }
                                    }}
                                >
                                    <EditOutlined />
                                </IconButton>
                            </Tooltip>
                        )}

                        <IconButton 
                            onClick={onClose}
                            sx={{ 
                                bgcolor: 'grey.100',
                                '&:hover': { bgcolor: 'grey.200' }
                            }}
                        > 
                            <CloseOutlined /> 
                        </IconButton>
                    </Stack>
                </Stack>
            </DialogTitle>

            <Divider />

            <DialogContent sx={{ pt: 3 }}>
                <Stack spacing={3}>
                    {/* Key Metrics - Hero Section */}
                    <Grid container spacing={2}>
                        <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
                            <InfoCard 
                                icon={<DollarOutlined style={{ fontSize: 24 }} />}
                                label="Price"
                                value={
                                    <Box>
                                        <Typography 
                                            variant="h6" 
                                            sx={{ 
                                                fontWeight: 600,
                                                textDecoration: data.has_discount ? 'line-through' : 'none',
                                                color: data.has_discount ? 'text.secondary' : 'inherit',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 0.5
                                            }}
                                        >
                                            <CurrencyWithIcon amount={data.regular_price || 0} />
                                        </Typography>
                                        {/* {data.has_discount && (
                                            <Typography 
                                                variant="h5" 
                                                sx={{ 
                                                    fontWeight: 700,
                                                    color: 'success.main',
                                                    mt: 0.5,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 0.5
                                                }}
                                            >
                                                <CurrencyWithIcon amount={data.selling_price || 0} color='true' />
                                            </Typography>
                                        )} */}
                                    </Box>
                                }
                                color="success"
                            />
                        </Grid>
                        {/* <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
                            <InfoCard 
                                icon={<InboxOutlined style={{ fontSize: 24 }} />}
                                label="Stock"
                                value={`${data.stock_quantity} ${data.stock_unit || ''}`}
                                color="info"
                            />
                        </Grid>
                        <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
                            <InfoCard 
                                icon={<TagOutlined style={{ fontSize: 24 }} />}
                                label="Min Quantity"
                                value={`${data.min_quantity} ${data.stock_unit || ''}`}
                                color="warning"
                            />
                        </Grid>
                        <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
                            <InfoCard 
                                icon={<FileTextOutlined style={{ fontSize: 24 }} />}
                                label="Product Type"
                                value={data.product_type}
                                color="secondary"
                            />
                        </Grid> */}
                    </Grid>

                    {/* Main Content Grid */}
                    <Grid container spacing={3}>
                        {/* Product Image */}
                        <Grid item size={{ xs: 12, md: 4 }}>
                            <Card variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden', height: '100%' }}>
                                <Box sx={{ 
                                    position: 'relative',
                                    paddingTop: '100%',
                                    bgcolor: 'grey.50',
                                }}>
                                    {data.image_url ? (
                                        <Box 
                                            component="img" 
                                            src={getImageUrl(data.image_url)} 
                                            alt={data.name} 
                                            sx={{ 
                                                position: 'absolute',
                                                top: 0,
                                                left: 0,
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'contain',
                                                p: 2
                                            }} 
                                        />
                                    ) : (
                                        <Box sx={{
                                            position: 'absolute',
                                            top: '50%',
                                            left: '50%',
                                            transform: 'translate(-50%, -50%)',
                                            textAlign: 'center'
                                        }}>
                                            <InboxOutlined style={{ fontSize: 48, color: '#bbb' }} />
                                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                                No Image Available
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            </Card>
                        </Grid>

                        {/* Product Details */}
                        <Grid item size={{ xs: 12, md: 8 }}>
                            <Card variant="outlined" sx={{ borderRadius: 3, height: '100%' }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Typography variant="h6" sx={{ mb: 2.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <FileTextOutlined />
                                        Product Information
                                    </Typography>
                                    <Grid container spacing={2}>
                                        <DetailRow label="Product Name" value={data.name} />
                                        {/* <DetailRow label="Item Code" value={data.item_code} /> */}
                                        <DetailRow label="Category" value={data.category?.name} />
                                        {/* { data.has_discount && (
                                            <>
                                                <DetailRow label="Discount Type" value={data.product_discount.discount_type} />
                                                <DetailRow label="Discount Value" value={data.product_discount.discount_value} />
                                                <DetailRow label="Start Date" value={data.product_discount.start_date ? formatDate(data.product_discount.start_date) : '-'} />
                                                <DetailRow label="End Date" value={data.product_discount.end_date ? formatDate(data.product_discount.end_date) : '-'} />
                                            </>
                                        )} */}
                                    </Grid>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>

                    {/* Description */}
                    {data.description && (
                        <Card variant="outlined" sx={{ borderRadius: 3 }}>
                            <CardContent sx={{ p: 3 }}>
                                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                                    <FileTextOutlined style={{ fontSize: 20 }} />
                                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                        Description
                                    </Typography>
                                </Stack>
                                <Box sx={{ 
                                    p: 2.5, 
                                    borderRadius: 2,
                                    bgcolor: 'grey.50',
                                    border: '1px solid',
                                    borderColor: 'grey.200'
                                }}>
                                    <Typography variant="body1" sx={{ 
                                        whiteSpace: 'pre-wrap',
                                        lineHeight: 1.7,
                                        color: 'text.secondary'
                                    }}>
                                        {data.description}
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    )}
                </Stack>
            </DialogContent>
        </>
    )
}

ProductDetail.propTypes = {
    productId: PropTypes.number.isRequired,
    isEdit: PropTypes.bool,
    onClose: PropTypes.func.isRequired
}

export default ProductDetail