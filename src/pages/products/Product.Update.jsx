import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'

// material-ui
import { 
    Button, DialogContent, Dialog, DialogActions, Grid, Stack, 
    InputLabel, OutlinedInput, DialogTitle, Alert, CircularProgress, FormControlLabel, Switch, MenuItem, Select, FormControl
} from '@mui/material'

// third party
import * as Yup from 'yup'
import { Formik } from 'formik'
import { useSnackbar } from "notistack";

// project import
import AnimateButton from 'components/@extended/AnimateButton'
import { useApiData } from 'services/hook/useApiData'
import { useEventBusContext } from 'services/provider/EventBusProvider'
import { EVENT_PRODUCT_UPDATE_INIT, EVENT_PRODUCT_UPDATE_SUCCESS } from 'models/events/product.event'
import { productDetail, productEdit } from 'models/product'
import { FormFieldError } from 'components/Form'
import ImageUpload from 'components/common/ImageUpload'
import { categoryList } from '../../models/category'


/*
 * Initiate product edit popup
 */
export const ProductEditDialog = () => {
    const [productid, setProductid] = useState(null)
    const eventbus = useEventBusContext()

    useEffect(() => {
        return eventbus.on(EVENT_PRODUCT_UPDATE_INIT, (id) => {
            setProductid(id)
        })
    }, [eventbus])

    return (
        <Dialog 
            open={productid != null} 
            scroll={'body'} 
            maxWidth="md" 
            fullWidth={true} 
            onClose={() => setProductid(null)}
        >
            {productid && <ProductEdit 
                productid={productid} 
                onClose={() => setProductid(null)} 
                onSuccess={(data) => {
                    eventbus.fire(EVENT_PRODUCT_UPDATE_SUCCESS, data)
                    setProductid(null)
                }} 
            />}
        </Dialog>
    )
}

//Product edit form validation rules
const validation = Yup.object().shape({
    name: Yup.string().max(255, 'Name must be at most 255 characters').required('Name is required'),
    // item_code: Yup.string().required('Item code is required'),
    category_id: Yup.number().nullable(),
    original_price: Yup.number().min(0).required('Price is required'),
    // discount_type: Yup.string().oneOf(['none', 'percentage', 'fixed']).required(),
    // discount_value: Yup.number().nullable().when('discount_type', {
    //     is: (val) => val !== 'none',
    //     then: (schema) => schema.min(0).required('Discount value is required'),
    // }),
    // discount_start_date: Yup.string().nullable(),
    // discount_end_date: Yup.string().nullable().when('discount_start_date', (start, schema) =>
    //     start ? schema.test('end-after-start', 'End date must be after start date', (end) => !end || end >= start) : schema
    // ),
    // stock_quantity: Yup.number().min(0).required('Stock quantity is required'),
    // min_quantity: Yup.number().min(0).required('Minimum quantity is required'),
    // stock_unit: Yup.string().required('Stock unit is required'),
    enabled: Yup.boolean(),
    // product_type: Yup.string().oneOf(['daily', 'standard']).required(),
    image: Yup.mixed().nullable()
})

/**
 * Product edit form
 */
const ProductEdit = ({ productid, onClose, onSuccess }) => {
    const { enqueueSnackbar } = useSnackbar();
    const [imageFile, setImageFile] = useState(null)
    const [imagePreview, setImagePreview] = useState(null)
    const [imageRemoved, setImageRemoved] = useState(false)
    const [categories, setCategories] = useState([])

    useEffect(() => {
        categoryList({}).then((res) => {
            if (res?.data) {
                setCategories(res.data)
            }
        }).catch(() => {
            // Failed to load categories
        })
    }, [])

    const [data, , loading, loadData] = useApiData({ data: {} }, {}, (params, setData) => {
        if (!productid) {
            setData({})
            return
        }
        productDetail(productid).then((res) => {
            const productData = res?.data || res || {};
            setData(productData)
            if (productData.image_url) {
                setImagePreview(productData.image_url)
            }
            setImageRemoved(false)
        })
        .catch((res) => {
            enqueueSnackbar(res.message || 'Failed to load product details', { 
                variant: 'error', 
                autoHideDuration: 2000 
            })
            setData({}) // Set empty data on error to prevent loops
        })
    }, false)

    useEffect(() => {
        if (productid) {
            loadData({})
        }
    }, [productid])

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleImageRemove = () => {
        setImageFile(null);
        setImagePreview(null);
        if (data?.image_url) {
            setImageRemoved(true);
        }
    };

    //Send data to server
    const onSubmit = async (values, { setErrors }) => {
        if (imageRemoved && !imageFile) {
            setErrors({ submit: 'A new image is required when removing the existing image.' })
            enqueueSnackbar('A new image is required when removing the existing image', { variant: 'error', autoHideDuration: 1500 })
            return
        }

        const submitData = {
            name: values.name,
            // item_code: values.item_code,
            category_id: values.category_id || null,
            original_price: values.original_price || 0,
            // discount_type: values.discount_type || 'none',
            // discount_value: values.discount_type !== 'none' ? (values.discount_value || 0) : null,
            // discount_start_date: values.discount_start_date || null,
            // discount_end_date: values.discount_end_date || null,
            // stock_quantity: values.stock_quantity || 0,
            // min_quantity: values.min_quantity || 0,
            // max_quantity: 0,
            // max_quantity: values.max_quantity || 0,
            stock_unit: values.stock_unit || '',
            // product_type: values.product_type || 'daily',
            enabled: values.enabled ? 'active' : 'inactive',
        };
        
        if (imageFile) {
            submitData.image = [imageFile];
        }
        if (values.imageRemoved === true) {
            submitData.image_removed = true;
        }

        await productEdit(productid, submitData)
            .then((res) => {
                onSuccess(res.data)
                enqueueSnackbar(res.message || 'Product updated successfully', { 
                    variant: 'success', 
                    autoHideDuration: 1500 
                })
            })
            .catch((res) => {
                if (res.errors) {
                    res.errors['submit'] = res.message
                    setErrors(res.errors)
                } else {
                    setErrors({ submit: res.message })
                }
                enqueueSnackbar(res.message || 'Failed to update product', { 
                    variant: 'error', 
                    autoHideDuration: 1500 
                })
            })
    }

    if (loading) {
        return (
            <>
                <DialogTitle>Edit Product</DialogTitle>
                <DialogContent dividers sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                    <CircularProgress />
                </DialogContent>
            </>
        )
    }
    
    const formatDate = (date) => {
        if (!date) return null;
        return date.split('T')[0].split(' ')[0];
    };

    return (
        <Formik initialValues={{ 
            name: data?.name ?? '', 
            // item_code: data?.item_code ?? '',
            category_id: data?.category_id ?? null,
            original_price: data?.original_price ?? data?.regular_price ?? 0,
            // discount_type: data.product_discount ? data.product_discount.discount_type : 'none',
            // discount_value: data.product_discount ? data.product_discount.discount_value : null,
            // discount_start_date: data.product_discount?.start_date ? formatDate(data.product_discount.start_date) : null,
            // discount_end_date: data.product_discount?.end_date ? formatDate(data.product_discount.end_date): null,            
            // stock_quantity: data?.stock_quantity ?? 0,
            // min_quantity: data?.min_quantity ?? 0,
            // max_quantity: data?.max_quantity ?? 0,
            stock_unit: data?.stock_unit ?? 'Kg',
            // product_type: data?.product_type ?? 'standard',
            enabled: (data?.status === 'active' || data?.enabled) ? true : false,
            image: null
        }} enableReinitialize={true} validationSchema={validation} onSubmit={onSubmit} >
            {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values, setFieldValue }) => (
                <form noValidate onSubmit={handleSubmit}>
                    <DialogTitle>Edit Product</DialogTitle>

                    <DialogContent dividers>
                        <Grid container spacing={3}>
                            {errors.submit && (
                                <Grid item size={{ xs:12 }} >
                                    <Alert severity="error">{errors.submit}</Alert>
                                </Grid>
                            )}

                            <Grid item size={{ xs:12 }} >
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="product-name">Name *</InputLabel>
                                    <OutlinedInput id="product-name" type="text" value={values.name} name="name" onBlur={handleBlur} onChange={handleChange} placeholder="Enter product name" fullWidth error={Boolean(touched.name && errors.name)} />
                                    <FormFieldError touched={touched.name} errors={errors.name} />
                                </Stack>
                            </Grid>

                            {/* <Grid item size={{ xs:12 }} >
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="product-item-code">Item Code *</InputLabel>
                                    <OutlinedInput id="product-item-code" type="text" value={values.item_code} name="item_code" onBlur={handleBlur} onChange={handleChange} placeholder="Enter item code" fullWidth error={Boolean(touched.item_code && errors.item_code)} />
                                    <FormFieldError touched={touched.item_code} errors={errors.item_code} />
                                </Stack>
                            </Grid> */}

                            <Grid item size={{ xs:12, md: 6 }} >
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="product-category">Category</InputLabel>
                                    <FormControl fullWidth>
                                        <Select
                                            id="product-category"
                                            name="category_id"
                                            value={values.category_id || ''}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            displayEmpty
                                            error={Boolean(touched.category_id && errors.category_id)}
                                        >
                                            <MenuItem value="">None</MenuItem>
                                            {categories.map((cat) => (
                                                <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                    <FormFieldError touched={touched.category_id} errors={errors.category_id} />
                                </Stack>
                            </Grid>

                            <Grid item size={{ xs:12, md: 6 }} >
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="product-price">Original Price *</InputLabel>
                                    <OutlinedInput id="product-price" type="number" value={values.original_price} name="original_price" onBlur={handleBlur} onChange={handleChange} placeholder="0.00" fullWidth error={Boolean(touched.original_price && errors.original_price)} />
                                    <FormFieldError touched={touched.original_price} errors={errors.original_price} />
                                </Stack>
                            </Grid>

                            {/* <Grid item size={{ xs:12, md: 6 }} >
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="product-discount-type">Discount Type</InputLabel>
                                    <FormControl fullWidth>
                                        <Select
                                            id="product-discount-type"
                                            name="discount_type"
                                            value={values.discount_type}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={Boolean(touched.discount_type && errors.discount_type)}
                                        >
                                            <MenuItem value="none">None</MenuItem>
                                            <MenuItem value="percentage">Percentage</MenuItem>
                                            <MenuItem value="fixed">Fixed Amount</MenuItem>
                                        </Select>
                                    </FormControl>
                                    <FormFieldError touched={touched.discount_type} errors={errors.discount_type} />
                                </Stack>
                            </Grid>

                            {values.discount_type !== 'none' && (
                                <>
                                    <Grid item size={{ xs:12, md: 6 }} >
                                        <Stack spacing={1}>
                                            <InputLabel htmlFor="product-discount-value">Discount Value *</InputLabel>
                                            <OutlinedInput
                                                id="product-discount-value"
                                                type="number"
                                                value={values.discount_value || ''}
                                                name="discount_value"
                                                onBlur={handleBlur}
                                                onChange={handleChange}
                                                placeholder={values.discount_type === 'percentage' ? '0' : '0.00'}
                                                fullWidth
                                                error={Boolean(touched.discount_value && errors.discount_value)}
                                            />
                                            <FormFieldError touched={touched.discount_value} errors={errors.discount_value} />
                                        </Stack>
                                    </Grid>
                                    <Grid item size={{ xs:12, md: 6 }} >
                                        <Stack spacing={1}>
                                            <InputLabel htmlFor="product-discount-start">Discount Start Date</InputLabel>
                                            <OutlinedInput
                                                id="product-discount-start"
                                                type="date"
                                                value={values.discount_start_date || ''}
                                                name="discount_start_date"
                                                onBlur={handleBlur}
                                                onChange={handleChange}
                                                fullWidth
                                                inputProps={{ min: new Date().toISOString().split('T')[0] }}
                                                InputLabelProps={{ shrink: true }}
                                                error={Boolean(touched.discount_start_date && errors.discount_start_date)}
                                            />
                                            <FormFieldError touched={touched.discount_start_date} errors={errors.discount_start_date} />
                                        </Stack>
                                    </Grid>
                                    <Grid item size={{ xs:12, md: 6 }} >
                                        <Stack spacing={1}>
                                            <InputLabel htmlFor="product-discount-end">Discount End Date</InputLabel>
                                            <OutlinedInput
                                                id="product-discount-end"
                                                type="date"
                                                value={values.discount_end_date || ''}
                                                name="discount_end_date"
                                                onBlur={handleBlur}
                                                onChange={handleChange}
                                                fullWidth
                                                inputProps={{
                                                    min: values.discount_start_date || new Date().toISOString().split('T')[0]
                                                }}
                                                InputLabelProps={{ shrink: true }}
                                                error={Boolean(touched.discount_end_date && errors.discount_end_date)}
                                            />
                                            <FormFieldError touched={touched.discount_end_date} errors={errors.discount_end_date} />
                                        </Stack>
                                    </Grid>
                                </>
                            )}

                            <Grid item size={{ xs:12, md: 6 }} >
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="product-stock">Stock Quantity *</InputLabel>
                                    <OutlinedInput id="product-stock" type="number" value={values.stock_quantity} name="stock_quantity" onBlur={handleBlur} onChange={handleChange} placeholder="0" fullWidth error={Boolean(touched.stock_quantity && errors.stock_quantity)} />
                                    <FormFieldError touched={touched.stock_quantity} errors={errors.stock_quantity} />
                                </Stack>
                            </Grid>

                            <Grid item size={{ xs:12, md: 6 }} >
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="product-unit">Stock Unit *</InputLabel>
                                    <FormControl fullWidth>
                                        <Select
                                            id="product-unit"
                                            name="stock_unit"
                                            value={values.stock_unit}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={Boolean(touched.stock_unit && errors.stock_unit)}
                                        >
                                            <MenuItem value="Kg">Kg</MenuItem>
                                            <MenuItem value="L">L</MenuItem>
                                            <MenuItem value="gm">gm</MenuItem>
                                            <MenuItem value="packet">packet</MenuItem>
                                        </Select>
                                    </FormControl>
                                    <FormFieldError touched={touched.stock_unit} errors={errors.stock_unit} />
                                </Stack>
                            </Grid>

                            <Grid item size={{ xs:12, md: 6 }} >
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="product-type">Product Type *</InputLabel>
                                    <FormControl fullWidth>
                                        <Select
                                            id="product-type"
                                            name="product_type"
                                            value={values.product_type}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={Boolean(touched.product_type && errors.product_type)}
                                        >
                                            <MenuItem value="daily">Daily</MenuItem>
                                            <MenuItem value="standard">Standard</MenuItem>
                                        </Select>
                                    </FormControl>
                                    <FormFieldError touched={touched.product_type} errors={errors.product_type} />
                                </Stack>
                            </Grid>

                            <Grid item size={{ xs: 12, md: 6 }} fullWidth>
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="min_quantity">Minimum Quantity {values.stock_unit && `(${values.stock_unit})`} *</InputLabel>
                                    <OutlinedInput
                                        id="min_quantity"
                                        type="number"
                                        value={values.min_quantity}
                                        name="min_quantity"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        placeholder="0"
                                        fullWidth
                                        error={Boolean(touched.min_quantity && errors.min_quantity)}
                                    />
                                    <FormFieldError touched={touched.min_quantity} errors={errors.min_quantity} />
                                </Stack>
                            </Grid> */}
                            {/* <Grid item size={{ xs: 12, md: 6 }} fullWidth>
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="max_quantity"> Maximum Quantity {values.stock_unit && `(${values.stock_unit})`} </InputLabel>
                                    <OutlinedInput
                                        id="max_quantity"
                                        type="number"
                                        value={values.max_quantity}
                                        name="max_quantity"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        placeholder="0"
                                        fullWidth
                                        error={Boolean(touched.max_quantity && errors.max_quantity)}
                                    />
                                    <FormFieldError touched={touched.max_quantity} errors={errors.max_quantity} />
                                </Stack>
                            </Grid> */}

                            <Grid item size={{ xs:12 }} >
                                <Stack spacing={1}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={values.enabled}
                                                onChange={(e) => setFieldValue('enabled', e.target.checked)}
                                                name="enabled"
                                                color="primary"
                                            />
                                        }
                                        label="Enabled"
                                        sx={{ mt: 2 }}
                                    />
                                    <FormFieldError touched={touched.enabled} errors={errors.enabled} />
                                </Stack>
                            </Grid>

                            <Grid item size={{ xs:12 }} >
                                <Stack spacing={1}>
                                    <InputLabel>Image</InputLabel>
                                    <ImageUpload
                                        imagePreview={imagePreview}
                                        onImageChange={handleImageChange}
                                        onImageRemove={handleImageRemove}
                                        id="product-image-upload"
                                    />
                                    <FormFieldError touched={touched.image} errors={errors.image} />
                                </Stack>
                            </Grid>
                        </Grid>
                    </DialogContent>

                    <DialogActions sx={{ p: 1.5 }}>
                        <AnimateButton>
                            <Button disabled={isSubmitting} onClick={onClose} variant="outlined" color="secondary">
                                Cancel
                            </Button>
                        </AnimateButton>

                        <AnimateButton>
                            <Button disabled={isSubmitting} type="submit" variant="contained" color="primary" >
                                {isSubmitting ? 'Updating...' : 'Update'}
                            </Button>
                        </AnimateButton>
                    </DialogActions>
                </form>
            )}
        </Formik>
    )
}

//ProductEdit component prop type declaration
ProductEdit.propTypes = {
    onClose: PropTypes.func,
    onSuccess: PropTypes.func,
    productid: PropTypes.number
}

//export default component
export default ProductEdit

