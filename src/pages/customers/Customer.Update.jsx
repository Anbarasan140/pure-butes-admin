import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'

// material-ui
import { 
    Button, DialogContent, Dialog, DialogActions, Grid, Stack, 
    InputLabel, OutlinedInput, DialogTitle, Alert, CircularProgress, FormControlLabel, Switch
} from '@mui/material'

// third party
import * as Yup from 'yup'
import { Formik } from 'formik'
import { useSnackbar } from "notistack";

// project import
import AnimateButton from 'components/@extended/AnimateButton'
import { useApiData } from 'services/hook/useApiData'
import { useEventBusContext } from 'services/provider/EventBusProvider'
import { EVENT_CUSTOMER_UPDATE_INIT, EVENT_CUSTOMER_UPDATE_SUCCESS } from 'models/events/customer.event'
import { customerDetail, customerEdit } from 'models/customer'
import { FormFieldError } from 'components/Form'
import WhatsAppNumberInput from 'components/WhatsAppNumberInput'
import AreaAutocomplete from '../../components/inputs/Autocomplete/AreaAutocomplete'


/*
 * Initiate customer edit popup
 */
export const CustomerEditDialog = () => {
    const [customerid, setCustomerid] = useState(null)
    const eventbus = useEventBusContext()

    useEffect(() => {
        return eventbus.on(EVENT_CUSTOMER_UPDATE_INIT, (id) => {
            setCustomerid(id)
        })
    }, [eventbus])

    return (
        <Dialog 
            open={customerid != null} 
            scroll={'body'} 
            maxWidth="md" 
            fullWidth={true} 
            onClose={() => setCustomerid(null)}
        >
            {customerid && <CustomerEdit 
                customerid={customerid} 
                onClose={() => setCustomerid(null)} 
                onSuccess={(data) => {
                    eventbus.fire(EVENT_CUSTOMER_UPDATE_SUCCESS, data)
                    setCustomerid(null)
                }} 
            />}
        </Dialog>
    )
}

//Customer edit form validation rules
const validation = Yup.object().shape({
    name: Yup.string().max(255, 'Name must be at most 255 characters').required('Name is required'),
    email: Yup.string().email('Enter a valid email address').nullable(),
    whatsapp_number: Yup.string(),
    address: Yup.string(),
    area: Yup.string(),
    landmark: Yup.string(),
    remarks: Yup.string(),
    active: Yup.boolean().required('Status is required'),
})

/**
 * Customer edit form
 */
const CustomerEdit = ({ customerid, onClose, onSuccess }) => {
    const { enqueueSnackbar } = useSnackbar();

    const [data, , loading, loadData] = useApiData({ data: {} }, {}, (params, setData) => {
        if (!customerid) {
            setData({})
            return
        }
        customerDetail(customerid).then((res) => {
            const customerData = res?.data || res || {};
            setData(customerData)
        })
        .catch((res) => {
            enqueueSnackbar(res.message || 'Failed to load customer details', { 
                variant: 'error', 
                autoHideDuration: 2000 
            })
            setData({}) // Set empty data on error to prevent loops
        })
    }, false)

    useEffect(() => {
        if (customerid) {
            loadData({})
        }
    }, [customerid])

    //Send data to server
    const onSubmit = async (values, { setErrors }) => {
        const submitData = {
            name: values.name,
            whatsapp_number: values.whatsapp_number || '',
            address: values.address || '',
            area: values.area || '',
            email: values?.email || '',
            landmark: values.landmark || '',
            remarks: values.remarks || '',
            active: values.active ? 'active' : 'inactive',
        };

        await customerEdit(customerid, submitData)
            .then((res) => {
                onSuccess(res.data)
                enqueueSnackbar(res.message || 'Customer updated successfully', { 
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
                enqueueSnackbar(res.message || 'Failed to update customer', { 
                    variant: 'error', 
                    autoHideDuration: 1500 
                })
            })
    }

    if (loading) {
        return (
            <>
                <DialogTitle>Edit Customer</DialogTitle>
                <DialogContent dividers sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                    <CircularProgress />
                </DialogContent>
            </>
        )
    }
    return (
        <Formik initialValues={{ 
            name: data?.name ?? '', 
            whatsapp_number: data?.whatsapp_number ?? '',
            address: data?.address ?? '',
            area: data?.area ?? '',
            landmark: data?.landmark ?? '',
            remarks: data?.remarks ?? '',
            email: data?.email ?? '',
            active: (data?.status === 'active' || data?.active) ? true : false,
        }} enableReinitialize={true} validationSchema={validation} onSubmit={onSubmit} >
            {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values, setFieldValue }) => (
                <form noValidate onSubmit={handleSubmit}>
                    <DialogTitle>Edit Customer</DialogTitle>

                    <DialogContent dividers>
                        <Grid container spacing={3}>
                            {errors.submit && (
                                <Grid item size={{ xs:12 }} >
                                    <Alert severity="error">{errors.submit}</Alert>
                                </Grid>
                            )}

                            <Grid item size={{ xs:12 }} >
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="customer-name">Full Name *</InputLabel>
                                    <OutlinedInput id="customer-name" type="text" value={values.name} name="name" onBlur={handleBlur} onChange={handleChange} placeholder="Enter customer name" fullWidth error={Boolean(touched.name && errors.name)} />
                                    <FormFieldError touched={touched.name} errors={errors.name} />
                                </Stack>
                            </Grid>

                            <Grid item size={{ xs:12 }} >
                                <Stack spacing={1}>
                                    <WhatsAppNumberInput
                                        value={values.whatsapp_number || ''}
                                        onChange={(e) => {
                                            handleChange({
                                                target: {
                                                    name: 'whatsapp_number',
                                                    value: e.target.value
                                                }
                                            })
                                        }}
                                        onBlur={handleBlur}
                                        name="whatsapp_number"
                                        error={Boolean(touched.whatsapp_number && errors.whatsapp_number)}
                                        fullWidth
                                    />
                                    <FormFieldError touched={touched.whatsapp_number} errors={errors.whatsapp_number} />
                                </Stack>
                            </Grid>
                            <Grid item size={{ xs: 12 }} fullWidth>
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="customer-email">Email</InputLabel>
                                    <OutlinedInput
                                        id="customer-email"
                                        type="email"
                                        value={values.email}
                                        name="email"
                                        onBlur={handleBlur}
                                        onChange={handleChange}
                                        placeholder="Enter email address"
                                        fullWidth
                                        error={Boolean(touched.email && errors.email)}
                                    />
                                    <FormFieldError touched={touched.email} errors={errors.email} />
                                </Stack>
                            </Grid>

                            

                            <Grid item size={{ xs:12 }} >
                                <Stack spacing={1}>
                                    <AreaAutocomplete
                                        value={values.address || ''}
                                        onChange={(value) => {
                                            setFieldValue('address', value)
                                        }}
                                        error={Boolean(touched.address && errors.address)}
                                        helperText={errors.address}
                                    />
                                    <FormFieldError touched={touched.address} errors={errors.address} />
                                </Stack>
                            </Grid>


                            <Grid item size={{ xs:12 }} >
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="customer-landmark">Landmark</InputLabel>
                                    <OutlinedInput id="customer-landmark" type="text" value={values.landmark} name="landmark" onBlur={handleBlur} onChange={handleChange} placeholder="Enter landmark" fullWidth error={Boolean(touched.landmark && errors.landmark)} />
                                    <FormFieldError touched={touched.landmark} errors={errors.landmark} />
                                </Stack>
                            </Grid>

                            <Grid item size={{ xs:12 }} >
                                <Stack spacing={1}>
                                    <InputLabel htmlFor="customer-remarks">Internal Remarks (Optional)</InputLabel>
                                    <OutlinedInput id="customer-remarks" type="text" value={values.remarks} name="remarks" onBlur={handleBlur} onChange={handleChange} placeholder="Enter remarks" fullWidth multiline rows={2} error={Boolean(touched.remarks && errors.remarks)} />
                                    <FormFieldError touched={touched.remarks} errors={errors.remarks} />
                                </Stack>
                            </Grid>

                            <Grid item size={{ xs:12 }} >
                                <Stack spacing={1}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={values.active}
                                                onChange={(e) => setFieldValue('active', e.target.checked)}
                                                name="active"
                                                color="primary"
                                            />
                                        }
                                        label="Active"
                                        sx={{ mt: 2 }}
                                    />
                                    <FormFieldError touched={touched.active} errors={errors.active} />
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

//CustomerEdit component prop type declaration
CustomerEdit.propTypes = {
    onClose: PropTypes.func,
    onSuccess: PropTypes.func,
    customerid: PropTypes.number
}

//export default component
export default CustomerEdit

