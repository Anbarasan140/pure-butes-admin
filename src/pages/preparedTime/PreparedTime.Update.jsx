import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import {
    Button, DialogContent, DialogTitle, Grid, Dialog,
    Alert, DialogActions, FormControlLabel, Switch, CircularProgress
} from '@mui/material'
import * as Yup from 'yup'
import { Formik } from 'formik'
import { useSnackbar } from 'notistack'
import AnimateButton from 'components/@extended/AnimateButton'
import { useApiData } from 'services/hook/useApiData'
import { useEventBusContext } from 'services/provider/EventBusProvider'
import { EVENT_PREPARED_TIME_UPDATE_INIT, EVENT_PREPARED_TIME_UPDATE_SUCCESS } from 'models/events/preparedTime.event'
import { preparedTimeDetail, preparedTimeEdit } from 'models/preparedTime'
import { TimeRangeFields } from './PreparedTime.FormFields'

export const PreparedTimeEditDialog = () => {
    const [itemId, setItemId] = useState(null)
    const eventbus = useEventBusContext()

    useEffect(() => {
        return eventbus.on(EVENT_PREPARED_TIME_UPDATE_INIT, (id) => setItemId(id))
    }, [eventbus])

    return (
        <Dialog open={itemId != null} scroll="body" maxWidth="sm" fullWidth onClose={() => setItemId(null)}>
            {itemId && (
                <PreparedTimeEdit
                    itemId={itemId}
                    onClose={() => setItemId(null)}
                    onSuccess={(data) => {
                        setItemId(null)
                        eventbus.fire(EVENT_PREPARED_TIME_UPDATE_SUCCESS, data)
                    }}
                />
            )}
        </Dialog>
    )
}

const validationSchema = Yup.object().shape({
    time_from: Yup.string().required('Start time is required'),
    time_to: Yup.string()
        .required('End time is required')
        .test('after-from', 'End time must be after start time', function (val) {
            const { time_from } = this.parent
            if (!time_from || !val) return true
            return val > time_from
        }),
    label: Yup.string().max(100),
    active: Yup.boolean().required(),
})

const PreparedTimeEdit = ({ itemId, onClose, onSuccess }) => {
    const { enqueueSnackbar } = useSnackbar()

    const [data, , loading, loadData] = useApiData({ data: {} }, {}, (params, setData) => {
        preparedTimeDetail(itemId)
            .then((res) => setData(res?.data || {}))
            .catch((err) => {
                enqueueSnackbar(err?.message || 'Failed to load', { variant: 'error', autoHideDuration: 2000 })
                setData({})
            })
    }, false)

    useEffect(() => {
        if (itemId) loadData({})
    }, [itemId])

    const onSubmit = async (values, { setErrors }) => {
        const submitData = {
            entry_type: 'range',
            label: values.label,
            time_from: values.time_from,
            time_to: values.time_to,
            status: values.active ? 'active' : 'inactive',
        }

        await preparedTimeEdit(itemId, submitData)
            .then((res) => {
                onSuccess(res.data)
                enqueueSnackbar(res.message || 'Updated successfully', { variant: 'success', autoHideDuration: 1500 })
            })
            .catch((res) => {
                const errs = res.errors || {}
                errs.submit = res.message
                setErrors(errs)
                enqueueSnackbar(res.message || 'Failed to update', { variant: 'error', autoHideDuration: 1500 })
            })
    }

    if (loading) {
        return (
            <>
                <DialogTitle>Edit Preferred Time</DialogTitle>
                <DialogContent dividers sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                    <CircularProgress />
                </DialogContent>
            </>
        )
    }

    return (
        <Formik
            // Key forces Formik to fully remount with fresh initialValues when data loads
            key={itemId + '-' + (data?.time_from || '')}
            initialValues={{
                time_from: data?.time_from ?? '',
                time_to:   data?.time_to   ?? '',
                label:     data?.label     ?? '',
                active:    data?.status === 'active',
            }}
            validationSchema={validationSchema}
            onSubmit={onSubmit}
            enableReinitialize
        >
            {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values, setFieldValue }) => (
                <form noValidate onSubmit={handleSubmit}>
                    <DialogTitle>Edit Preferred Time</DialogTitle>
                    <DialogContent dividers>
                        <Grid container spacing={3}>
                            {errors.submit && (
                                <Grid item size={{ xs: 12 }}>
                                    <Alert severity="error">{errors.submit}</Alert>
                                </Grid>
                            )}
                            <Grid item size={{ xs: 12 }}>
                                <TimeRangeFields
                                    values={values}
                                    touched={touched}
                                    errors={errors}
                                    handleBlur={handleBlur}
                                    handleChange={handleChange}
                                />
                            </Grid>
                            <Grid item size={{ xs: 12 }}>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={values.active}
                                            onChange={(e) => setFieldValue('active', e.target.checked)}
                                            color="primary"
                                        />
                                    }
                                    label="Active"
                                />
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
                            <Button disabled={isSubmitting} type="submit" variant="contained" color="primary">
                                {isSubmitting ? 'Updating...' : 'Update'}
                            </Button>
                        </AnimateButton>
                    </DialogActions>
                </form>
            )}
        </Formik>
    )
}

PreparedTimeEdit.propTypes = {
    itemId: PropTypes.number.isRequired,
    onClose: PropTypes.func,
    onSuccess: PropTypes.func,
}

export default PreparedTimeEdit