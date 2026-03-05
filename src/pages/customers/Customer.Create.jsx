import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'

// material-ui
import {
    Button, DialogContent, DialogTitle, Grid, InputLabel, Dialog,
    OutlinedInput, Stack, Alert, DialogActions, FormControlLabel, Switch
} from '@mui/material'

// third party
import * as Yup from 'yup'
import { Formik } from 'formik'

// project import
import AnimateButton from 'components/@extended/AnimateButton'
import { FormFieldError } from 'components/Form'
import { useEventBusContext } from 'services/provider/EventBusProvider'
import { useSnackbar } from 'notistack'
import { EVENT_CUSTOMER_ADD_INIT, EVENT_CUSTOMER_UPDATE_SUCCESS } from 'models/events/customer.event'
import { customerCreate } from '../../models/customer'
import WhatsAppNumberInput from 'components/WhatsAppNumberInput'
import AreaAutocomplete from '../../components/inputs/Autocomplete/AreaAutocomplete'

/*
 * Initiate customer popup
 */
export const CustomerAddDialog = () => {
    const [open, setOpen] = useState(false)
    const eventbus = useEventBusContext()

    useEffect(() => {
        return eventbus.on(EVENT_CUSTOMER_ADD_INIT, () => {
            setOpen(true)
        })
    }, [eventbus])

    return (
        <Dialog open={open} scroll={'body'} maxWidth="md" fullWidth={true} onClose={() => setOpen(false)}>
            {open && <CustomerAdd onClose={() => setOpen(false)} onSuccess={(data) => {
                setOpen(false)
                eventbus.fire(EVENT_CUSTOMER_UPDATE_SUCCESS, data)
            }} />}
        </Dialog>
    )
}

//customer creation form validation rules
const validation = Yup.object().shape({
    name: Yup.string().required('Name is required'),
    email: Yup.string().email('Enter a valid email address').nullable(),
    whatsapp_number: Yup.string(),
    address: Yup.string(),
    area: Yup.string(),
    landmark: Yup.string(),
    remarks: Yup.string(),
    active: Yup.boolean().required('Status is required'),
})

/*
 * customer create form
 */
const CustomerAdd = ({ onClose, onSuccess }) => {
    const { enqueueSnackbar } = useSnackbar();

    //Send data to server
    const onSubmit = async (values, { setErrors }) => {
        const data = {
            name: values.name,
            email: values.email || '',
            whatsapp_number: values.whatsapp_number || '',
            address: values.area || '',
            area: values.area || '',
            landmark: values.landmark || '',
            remarks: values.remarks || '',
            active: values.active ? 'active' : 'inactive',

        };

        await customerCreate(data).then((res) => {
            onSuccess(res.data)
            enqueueSnackbar(res.message || 'Customer created successfully', { variant: 'success', autoHideDuration: 1500 })
        }).catch((res) => {
            if (res.errors) {
                res.errors['submit'] = res.message
                setErrors(res.errors)
            } else {
                setErrors({ submit: res.message })
            }
            enqueueSnackbar(res.message || 'Failed to create customer', { variant: 'error', autoHideDuration: 1500 })
        })
    }

    return (
        <Formik 
            initialValues={{ 
                name: '', 
                email: '',
                whatsapp_number: '',
                address: '',
                area: '',
                landmark: '',
                remarks: '',
                active: true,
            }} 
            validationSchema={validation} 
            onSubmit={onSubmit}
        >
            {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values, setFieldValue }) => {
                return (
                    <form noValidate onSubmit={handleSubmit}>
                        <DialogTitle>Add Customer</DialogTitle>

                        <DialogContent dividers>
                            <Grid container spacing={3}>
                                {errors.submit && (
                                    <Grid item size={{ xs: 12 }}>
                                        <Alert severity="error">{errors.submit}</Alert>
                                    </Grid>
                                )}
                                
                                <Grid item size={{ xs: 12 }} fullWidth>
                                    <Stack spacing={1}>
                                        <InputLabel htmlFor="customer-name">Full Name *</InputLabel>
                                        <OutlinedInput
                                            id="customer-name"
                                            type="text"
                                            value={values.name}
                                            name="name"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="Enter customer name"
                                            fullWidth
                                            error={Boolean(touched.name && errors.name)}
                                        />
                                        <FormFieldError touched={touched.name} errors={errors.name} />
                                    </Stack>
                                </Grid>

                                <Grid item size={{ xs: 12 }} fullWidth>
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
                                            value={values.area || ''}
                                            onChange={(value) => {
                                                setFieldValue('area', value)
                                            }}
                                            error={Boolean(touched.area && errors.area)}
                                            helperText={errors.area}
                                        />
                                        <FormFieldError touched={touched.area} errors={errors.area} />
                                    </Stack>
                                </Grid>

                                <Grid item size={{ xs: 12 }} fullWidth>
                                    <Stack spacing={1}>
                                        <InputLabel htmlFor="customer-landmark">Landmark</InputLabel>
                                        <OutlinedInput
                                            id="customer-landmark"
                                            type="text"
                                            value={values.landmark}
                                            name="landmark"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="Enter landmark"
                                            fullWidth
                                            error={Boolean(touched.landmark && errors.landmark)}
                                        />
                                        <FormFieldError touched={touched.landmark} errors={errors.landmark} />
                                    </Stack>
                                </Grid>

                                <Grid item size={{ xs: 12 }} fullWidth>
                                    <Stack spacing={1}>
                                        <InputLabel htmlFor="customer-remarks">Internal Remarks (Optional)</InputLabel>
                                        <OutlinedInput
                                            id="customer-remarks"
                                            type="text"
                                            value={values.remarks}
                                            name="remarks"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            placeholder="Enter remarks"
                                            fullWidth
                                            multiline
                                            rows={2}
                                            error={Boolean(touched.remarks && errors.remarks)}
                                        />
                                        <FormFieldError touched={touched.remarks} errors={errors.remarks} />
                                    </Stack>
                                </Grid>

                                <Grid item size={{ xs: 12 }} fullWidth>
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
                                <Button
                                    disabled={isSubmitting}
                                    onClick={() => {
                                        onClose()
                                    }}
                                    type="button"
                                    variant="outlined"
                                    color="secondary"
                                >
                                    Cancel
                                </Button>
                            </AnimateButton>
                            <AnimateButton>
                                <Button disabled={isSubmitting} type="submit" variant="contained" color="primary">
                                    Create
                                </Button>
                            </AnimateButton>
                        </DialogActions>
                    </form>
                )
            }}
        </Formik>
    )
}

//customer component prop type declaration
CustomerAdd.propTypes = {
    onClose: PropTypes.func,
    onSuccess: PropTypes.func
}

export default CustomerAdd

