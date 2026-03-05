import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

// material-ui
import { 
    Button, Grid, InputLabel, 
    OutlinedInput, Stack, Alert, Typography, 
    IconButton, Box, InputAdornment, Select, MenuItem,
    Card, CardContent, CardHeader, CircularProgress
} from '@mui/material'
import { Add as AddIcon, Delete as DeleteIcon, ArrowBack as ArrowBackIcon } from '@mui/icons-material'
import * as Yup from 'yup'
import { Formik, FieldArray } from 'formik'

// project import
import AnimateButton from 'components/@extended/AnimateButton'
import { FormFieldError } from 'components/Form'
import { useSnackbar } from 'notistack'
import SelectInput from 'components/inputs/SelectInput'
import DynamicAutocomplete from 'components/inputs/Autocomplete/DynamicAutocomplete'
import { orderUpdate, orderDetail } from 'models/order'
import { customerList } from 'models/customer'
import { productList } from 'models/product'

// Order status options
const OrderStatusOptions = [
    { label: 'Pending', value: 'pending' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'Processing', value: 'processing' },
    { label: 'Delivered', value: 'delivered' },
    { label: 'Cancelled', value: 'cancelled' }
]

// Discount type options
const DiscountTypeOptions = [
    { label: 'Percentage (%)', value: 'percentage' },
    { label: 'Fixed Amount', value: 'fixed' }
]

// Order update form validation rules
const validation = Yup.object().shape({
    customer_id: Yup.string().required('Customer is required'),
    status: Yup.string().required('Status is required'),
    delivery_date: Yup.date().nullable(),
    notes: Yup.string().nullable(),
    order_items: Yup.array().of(
        Yup.object().shape({
            product_id: Yup.string().required('Product is required'),
            quantity: Yup.number().min(1, 'Quantity must be at least 1').required('Quantity is required'),
            unit_price: Yup.number().min(0, 'Price must be positive').required('Unit price is required'),
            discount_type: Yup.string().nullable(),
            discount_value: Yup.number().min(0, 'Discount must be positive').nullable()
        })
    ).min(1, 'At least one item is required')
})

const OrderEdit = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { enqueueSnackbar } = useSnackbar()
    const [loading, setLoading] = useState(true)
    const [orderData, setOrderData] = useState(null)

    // Fetch order data
    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const res = await orderDetail(id)
                setOrderData(res.data)
                setLoading(false)
            } catch (error) {
                enqueueSnackbar('Failed to load order', { variant: 'error' })
                navigate('/orders')
            }
        }
        
        fetchOrder()
    }, [id, navigate, enqueueSnackbar])

    // Calculate item total
    const calculateItemTotal = (item) => {
        const quantity = parseFloat(item.quantity) || 0
        const unitPrice = parseFloat(item.unit_price) || 0
        const subtotal = quantity * unitPrice
        
        let discountAmount = 0
        if (item.discount_value) {
            if (item.discount_type === 'percentage') {
                discountAmount = (subtotal * parseFloat(item.discount_value)) / 100
            } else {
                discountAmount = parseFloat(item.discount_value)
            }
        }
        
        return {
            subtotal: subtotal.toFixed(2),
            discountAmount: discountAmount.toFixed(2),
            total: (subtotal - discountAmount).toFixed(2)
        }
    }

    // Calculate order totals
    const calculateOrderTotals = (items, taxRate = 0) => {
        let totalQuantity = 0
        let netTotal = 0
        
        if (!items || items.length === 0) {
            return {
                totalQuantity: 0,
                netTotal: '0.00',
                taxAmount: '0.00',
                grandTotal: '0.00'
            }
        }
        
        items.forEach(item => {
            totalQuantity += parseFloat(item.quantity) || 0
            const itemCalc = calculateItemTotal(item)
            netTotal += parseFloat(itemCalc.total)
        })
        
        const taxAmount = (netTotal * taxRate) / 100
        const grandTotal = netTotal + taxAmount
        
        return {
            totalQuantity,
            netTotal: netTotal.toFixed(2),
            taxAmount: taxAmount.toFixed(2),
            grandTotal: grandTotal.toFixed(2)
        }
    }

    // Send data to server
    const onSubmit = async (values, { setErrors, setSubmitting }) => {
        try {
            const res = await orderUpdate(id, values)
            enqueueSnackbar(res.message || 'Order updated successfully', { variant: 'success', autoHideDuration: 1500 })
            navigate('/orders')
        } catch (error) {
            const res = error.response?.data || error
            if (res.errors) {
                res.errors['submit'] = res.message
                setErrors(res.errors)
            } else {
                setErrors({ submit: res.message || 'Failed to update order' })
            }
            enqueueSnackbar(res.message || 'Failed to update order', { variant: 'error', autoHideDuration: 1500 })
            setSubmitting(false)
        }
    }

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                <CircularProgress />
            </Box>
        )
    }

    const initialValues = {
        customer_id: orderData?.customer_id || '',
        status: orderData?.status || 'pending',
        delivery_date: orderData?.delivery_date || '',
        notes: orderData?.notes || '',
        tax_rate: orderData?.tax_rate || 10,
        order_items: orderData?.order_items?.length > 0 ? orderData.order_items.map(item => ({
            product_id: item.product_id || '',
            product_name: item.product_name || '',
            quantity: item.quantity || 1,
            unit_price: item.unit_price || 0,
            discount_type: item.discount_type || 'percentage',
            discount_value: item.discount_value || 0
        })) : [
            {
                product_id: '',
                product_name: '',
                quantity: 1,
                unit_price: 0,
                discount_type: 'percentage',
                discount_value: 0
            }
        ]
    }

    return (
        <Formik initialValues={initialValues} validationSchema={validation} onSubmit={onSubmit}>
            {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values, setFieldValue }) => {
                const totals = calculateOrderTotals(values.order_items, values.tax_rate)
                
                return (
                    <form noValidate onSubmit={handleSubmit}>
                        <Grid container spacing={3}>
                            {/* Header */}
                            <Grid item size={{ xs: 12 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <IconButton onClick={() => navigate('/orders')} color="primary">
                                        <ArrowBackIcon />
                                    </IconButton>
                                    <Typography variant="h3">Edit Order #{id}</Typography>
                                </Box>
                            </Grid>

                            {/* Main Form Card */}
                            <Grid item size={{ xs: 12 }}>
                                <Card>
                                    <CardHeader title="Order Information" />
                                    <CardContent>
                                        <Grid container spacing={3}>
                                            {errors.submit && (
                                                <Grid item size={{ xs: 12 }}>
                                                    <Alert severity="error">{errors.submit}</Alert>
                                                </Grid>
                                            )}
                                            
                                            {/* Customer Selection */}
                                            <Grid item size={{ md: 6, xs: 12 }}>
                                                <Stack spacing={1}>
                                                    <InputLabel htmlFor="customer">Customer *</InputLabel>
                                                    <DynamicAutocomplete
                                                        setFieldValue={(field, value) => {
                                                            setFieldValue('customer_id', value ? value.id : '')
                                                        }}
                                                        initialValue={values.customer_id}
                                                        fetchList={customerList}
                                                        fieldName="customer_id"
                                                        labelKey="name"
                                                        valueKey="id"
                                                    />
                                                    <FormFieldError touched={touched.customer_id} errors={errors.customer_id} />
                                                </Stack>
                                            </Grid>

                                            {/* Status */}
                                            <Grid item size={{ md: 6, xs: 12 }}>
                                                <Stack spacing={1}>
                                                    <InputLabel htmlFor="status">Status *</InputLabel>
                                                    <SelectInput
                                                        label="Status"
                                                        name="status"
                                                        value={values.status}
                                                        onChange={handleChange}
                                                        onBlur={handleBlur}
                                                        error={errors.status}
                                                        touched={touched.status}
                                                        options={OrderStatusOptions}
                                                        required
                                                    />
                                                    <FormFieldError touched={touched.status} errors={errors.status} />
                                                </Stack>
                                            </Grid>

                                            {/* Delivery Date */}
                                            <Grid item size={{ md: 6, xs: 12 }}>
                                                <Stack spacing={1}>
                                                    <InputLabel htmlFor="delivery_date">Delivery Date</InputLabel>
                                                    <OutlinedInput
                                                        id="delivery_date"
                                                        type="date"
                                                        value={values.delivery_date}
                                                        name="delivery_date"
                                                        onBlur={handleBlur}
                                                        onChange={handleChange}
                                                        fullWidth
                                                        error={Boolean(touched.delivery_date && errors.delivery_date)}
                                                    />
                                                    <FormFieldError touched={touched.delivery_date} errors={errors.delivery_date} />
                                                </Stack>
                                            </Grid>

                                            {/* Tax Rate */}
                                            <Grid item size={{ md: 6, xs: 12 }}>
                                                <Stack spacing={1}>
                                                    <InputLabel htmlFor="tax_rate">Tax Rate (%)</InputLabel>
                                                    <OutlinedInput
                                                        id="tax_rate"
                                                        type="number"
                                                        value={values.tax_rate}
                                                        name="tax_rate"
                                                        onBlur={handleBlur}
                                                        onChange={handleChange}
                                                        fullWidth
                                                        inputProps={{ step: "0.01", min: "0" }}
                                                        endAdornment={<InputAdornment position="end">%</InputAdornment>}
                                                    />
                                                </Stack>
                                            </Grid>

                                            {/* Notes */}
                                            <Grid item size={{ xs: 12 }}>
                                                <Stack spacing={1}>
                                                    <InputLabel htmlFor="notes">Notes</InputLabel>
                                                    <OutlinedInput
                                                        id="notes"
                                                        type="text"
                                                        value={values.notes}
                                                        name="notes"
                                                        onBlur={handleBlur}
                                                        onChange={handleChange}
                                                        placeholder="Enter any additional notes..."
                                                        fullWidth
                                                        multiline
                                                        rows={3}
                                                        error={Boolean(touched.notes && errors.notes)}
                                                    />
                                                    <FormFieldError touched={touched.notes} errors={errors.notes} />
                                                </Stack>
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>
                            </Grid>

                            {/* Order Items Card */}
                            <Grid item size={{ xs: 12 }}>
                                <Card>
                                    <CardHeader title="Order Items" />
                                    <CardContent>
                                        <FieldArray name="order_items">
                                            {({ push, remove }) => (
                                                <Stack spacing={2}>
                                                    {values.order_items.map((item, index) => {
                                                        const itemCalc = calculateItemTotal(item)
                                                        const itemErrors = errors.order_items?.[index]
                                                        const itemTouched = touched.order_items?.[index]
                                                        
                                                        return (
                                                            <Box
                                                                key={index}
                                                                sx={{
                                                                    p: 2,
                                                                    border: '1px solid',
                                                                    borderColor: 'divider',
                                                                    borderRadius: 1,
                                                                    position: 'relative',
                                                                    bgcolor: 'background.default'
                                                                }}
                                                            >
                                                                <Grid container spacing={2}>
                                                                    {/* Item Number */}
                                                                    <Grid item size={{ xs: 12 }}>
                                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                            <Typography variant="subtitle1" fontWeight="bold">
                                                                                Item #{index + 1}
                                                                            </Typography>
                                                                            {values.order_items.length > 1 && (
                                                                                <IconButton
                                                                                    color="error"
                                                                                    size="small"
                                                                                    onClick={() => remove(index)}
                                                                                >
                                                                                    <DeleteIcon />
                                                                                </IconButton>
                                                                            )}
                                                                        </Box>
                                                                    </Grid>

                                                                    {/* Product Selection */}
                                                                    <Grid item size={{ md: 6, xs: 12 }}>
                                                                        <Stack spacing={1}>
                                                                            <InputLabel>Product *</InputLabel>
                                                                            <DynamicAutocomplete
                                                                                setFieldValue={(field, value) => {
                                                                                    setFieldValue(`order_items.${index}.product_id`, value ? value.id : '')
                                                                                    setFieldValue(`order_items.${index}.product_name`, value ? value.name : '')
                                                                                    if (value?.price) {
                                                                                        setFieldValue(`order_items.${index}.unit_price`, value.price)
                                                                                    }
                                                                                }}
                                                                                initialValue={item.product_id}
                                                                                fetchList={productList}
                                                                                fieldName={`order_items.${index}.product_id`}
                                                                                labelKey="name"
                                                                                valueKey="id"
                                                                            />
                                                                            <FormFieldError 
                                                                                touched={itemTouched?.product_id} 
                                                                                errors={itemErrors?.product_id} 
                                                                            />
                                                                        </Stack>
                                                                    </Grid>

                                                                    {/* Quantity */}
                                                                    <Grid item size={{ md: 6, xs: 12 }}>
                                                                        <Stack spacing={1}>
                                                                            <InputLabel>Quantity *</InputLabel>
                                                                            <OutlinedInput
                                                                                type="number"
                                                                                value={item.quantity}
                                                                                name={`order_items.${index}.quantity`}
                                                                                onChange={handleChange}
                                                                                onBlur={handleBlur}
                                                                                fullWidth
                                                                                inputProps={{ min: "1", step: "1" }}
                                                                                error={Boolean(itemTouched?.quantity && itemErrors?.quantity)}
                                                                            />
                                                                            <FormFieldError 
                                                                                touched={itemTouched?.quantity} 
                                                                                errors={itemErrors?.quantity} 
                                                                            />
                                                                        </Stack>
                                                                    </Grid>

                                                                    {/* Unit Price */}
                                                                    <Grid item size={{ md: 6, xs: 12 }}>
                                                                        <Stack spacing={1}>
                                                                            <InputLabel>Unit Price *</InputLabel>
                                                                            <OutlinedInput
                                                                                type="number"
                                                                                value={item.unit_price}
                                                                                name={`order_items.${index}.unit_price`}
                                                                                onChange={handleChange}
                                                                                onBlur={handleBlur}
                                                                                fullWidth
                                                                                inputProps={{ min: "0", step: "0.01" }}
                                                                                startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                                                                error={Boolean(itemTouched?.unit_price && itemErrors?.unit_price)}
                                                                            />
                                                                            <FormFieldError 
                                                                                touched={itemTouched?.unit_price} 
                                                                                errors={itemErrors?.unit_price} 
                                                                            />
                                                                        </Stack>
                                                                    </Grid>

                                                                    {/* Discount Type */}
                                                                    <Grid item size={{ md: 3, xs: 12 }}>
                                                                        <Stack spacing={1}>
                                                                            <InputLabel>Discount Type</InputLabel>
                                                                            <Select
                                                                                value={item.discount_type}
                                                                                name={`order_items.${index}.discount_type`}
                                                                                onChange={handleChange}
                                                                                fullWidth
                                                                            >
                                                                                {DiscountTypeOptions.map((option) => (
                                                                                    <MenuItem key={option.value} value={option.value}>
                                                                                        {option.label}
                                                                                    </MenuItem>
                                                                                ))}
                                                                            </Select>
                                                                        </Stack>
                                                                    </Grid>

                                                                    {/* Discount Value */}
                                                                    <Grid item size={{ md: 3, xs: 12 }}>
                                                                        <Stack spacing={1}>
                                                                            <InputLabel>Discount Value</InputLabel>
                                                                            <OutlinedInput
                                                                                type="number"
                                                                                value={item.discount_value}
                                                                                name={`order_items.${index}.discount_value`}
                                                                                onChange={handleChange}
                                                                                onBlur={handleBlur}
                                                                                fullWidth
                                                                                inputProps={{ min: "0", step: "0.01" }}
                                                                                endAdornment={
                                                                                    <InputAdornment position="end">
                                                                                        {item.discount_type === 'percentage' ? '%' : '$'}
                                                                                    </InputAdornment>
                                                                                }
                                                                            />
                                                                        </Stack>
                                                                    </Grid>

                                                                    {/* Item Totals Display */}
                                                                    <Grid item size={{ xs: 12 }}>
                                                                        <Box sx={{ 
                                                                            bgcolor: 'background.paper', 
                                                                            p: 1.5, 
                                                                            borderRadius: 1,
                                                                            border: '1px solid',
                                                                            borderColor: 'divider'
                                                                        }}>
                                                                            <Grid container spacing={2}>
                                                                                <Grid item size={{ xs: 4 }}>
                                                                                    <Typography variant="caption" color="text.secondary">
                                                                                        Subtotal
                                                                                    </Typography>
                                                                                    <Typography variant="body2" fontWeight="bold">
                                                                                        ${itemCalc.subtotal}
                                                                                    </Typography>
                                                                                </Grid>
                                                                                <Grid item size={{ xs: 4 }}>
                                                                                    <Typography variant="caption" color="text.secondary">
                                                                                        Discount
                                                                                    </Typography>
                                                                                    <Typography variant="body2" fontWeight="bold" color="error.main">
                                                                                        -${itemCalc.discountAmount}
                                                                                    </Typography>
                                                                                </Grid>
                                                                                <Grid item size={{ xs: 4 }}>
                                                                                    <Typography variant="caption" color="text.secondary">
                                                                                        Item Total
                                                                                    </Typography>
                                                                                    <Typography variant="body2" fontWeight="bold" color="primary.main">
                                                                                        ${itemCalc.total}
                                                                                    </Typography>
                                                                                </Grid>
                                                                            </Grid>
                                                                        </Box>
                                                                    </Grid>
                                                                </Grid>
                                                            </Box>
                                                        )
                                                    })}

                                                    {/* Add Item Button */}
                                                    <Button
                                                        variant="outlined"
                                                        startIcon={<AddIcon />}
                                                        onClick={() => push({
                                                            product_id: '',
                                                            product_name: '',
                                                            quantity: 1,
                                                            unit_price: 0,
                                                            discount_type: 'percentage',
                                                            discount_value: 0
                                                        })}
                                                        sx={{ alignSelf: 'flex-start' }}
                                                    >
                                                        Add Item
                                                    </Button>

                                                    {typeof errors.order_items === 'string' && (
                                                        <Alert severity="error">{errors.order_items}</Alert>
                                                    )}
                                                </Stack>
                                            )}
                                        </FieldArray>
                                    </CardContent>
                                </Card>
                            </Grid>

                            {/* Order Totals Card */}
                            <Grid item size={{ xs: 12 }}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ 
                                            bgcolor: 'primary.lighter', 
                                            p: 3, 
                                            borderRadius: 1,
                                            border: '2px solid',
                                            borderColor: 'primary.main'
                                        }}>
                                            <Grid container spacing={2}>
                                                <Grid item size={{ md: 3, sm: 6, xs: 12 }}>
                                                    <Typography variant="body2" color="text.secondary">
                                                        Total Quantity:
                                                    </Typography>
                                                    <Typography variant="h4" fontWeight="bold">
                                                        {totals.totalQuantity}
                                                    </Typography>
                                                </Grid>
                                                <Grid item size={{ md: 3, sm: 6, xs: 12 }}>
                                                    <Typography variant="body2" color="text.secondary">
                                                        Net Total:
                                                    </Typography>
                                                    <Typography variant="h4" fontWeight="bold">
                                                        ${totals.netTotal}
                                                    </Typography>
                                                </Grid>
                                                <Grid item size={{ md: 3, sm: 6, xs: 12 }}>
                                                    <Typography variant="body2" color="text.secondary">
                                                        Tax ({values.tax_rate}%):
                                                    </Typography>
                                                    <Typography variant="h4" fontWeight="bold">
                                                        ${totals.taxAmount}
                                                    </Typography>
                                                </Grid>
                                                <Grid item size={{ md: 3, sm: 6, xs: 12 }}>
                                                    <Typography variant="body2" color="text.secondary">
                                                        Grand Total:
                                                    </Typography>
                                                    <Typography variant="h3" fontWeight="bold" color="primary.main">
                                                        ${totals.grandTotal}
                                                    </Typography>
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>

                            {/* Action Buttons */}
                            <Grid item size={{ xs: 12 }}>
                                <Stack direction="row" spacing={2} justifyContent="flex-end">
                                    <AnimateButton>
                                        <Button 
                                            disabled={isSubmitting} 
                                            onClick={() => navigate('/orders')} 
                                            type="button" 
                                            variant="outlined" 
                                            color="secondary"
                                        >
                                            Cancel
                                        </Button>
                                    </AnimateButton>
                                    <AnimateButton>
                                        <Button 
                                            disabled={isSubmitting} 
                                            type="submit" 
                                            variant="contained" 
                                            color="primary"
                                        >
                                            Update Order
                                        </Button>
                                    </AnimateButton>
                                </Stack>
                            </Grid>
                        </Grid>
                    </form>
                )
            }}
        </Formik>
    )
}

export default OrderEdit