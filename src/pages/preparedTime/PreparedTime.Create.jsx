import React, { useState } from 'react'
import PropTypes from 'prop-types'
import {
    Button, DialogContent, DialogTitle, Grid, Dialog,
    Alert, DialogActions, FormControlLabel, Switch
} from '@mui/material'
import * as Yup from 'yup'
import { Formik } from 'formik'
import { useSnackbar } from 'notistack'
import AnimateButton from 'components/@extended/AnimateButton'
import { useEventBusContext } from 'services/provider/EventBusProvider'
import { EVENT_PREPARED_TIME_ADD_INIT, EVENT_PREPARED_TIME_UPDATE_SUCCESS } from 'models/events/preparedTime.event'
import { preparedTimeCreate } from 'models/preparedTime'
import { TimeRangeFields } from './PreparedTime.FormFields'
import { useEffect } from 'react'

export const PreparedTimeAddDialog = () => {
    const [open, setOpen] = useState(false)
    const eventbus = useEventBusContext()

    useEffect(() => {
        return eventbus.on(EVENT_PREPARED_TIME_ADD_INIT, () => setOpen(true))
    }, [eventbus])

    return (
        <Dialog open={open} scroll="body" maxWidth="sm" fullWidth onClose={() => setOpen(false)}>
            {open && (
                <PreparedTimeAdd
                    onClose={() => setOpen(false)}
                    onSuccess={(data) => {
                        setOpen(false)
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

const PreparedTimeAdd = ({ onClose, onSuccess }) => {
    const { enqueueSnackbar } = useSnackbar()

    const onSubmit = async (values, { setErrors }) => {
        const data = {
            entry_type: 'range',
            label: values.label || `${values.time_from} – ${values.time_to}`,
            time_from: values.time_from,
            time_to: values.time_to,
            status: values.active ? 'active' : 'inactive',
        }

        await preparedTimeCreate(data)
            .then((res) => {
                onSuccess(res.data)
                enqueueSnackbar(res.message || 'Created successfully', { variant: 'success', autoHideDuration: 1500 })
            })
            .catch((res) => {
                const errs = res.errors || {}
                errs.submit = res.message
                setErrors(errs)
                enqueueSnackbar(res.message || 'Failed to create', { variant: 'error', autoHideDuration: 1500 })
            })
    }

    return (
        <Formik
            initialValues={{ time_from: '', time_to: '', label: '', active: true }}
            validationSchema={validationSchema}
            onSubmit={onSubmit}
        >
            {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
                <form noValidate onSubmit={handleSubmit}>
                    <DialogTitle>Add Preferred Time</DialogTitle>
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
                                            onChange={(e) => handleChange({ target: { name: 'active', value: e.target.checked } })}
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
                                {isSubmitting ? 'Creating...' : 'Create'}
                            </Button>
                        </AnimateButton>
                    </DialogActions>
                </form>
            )}
        </Formik>
    )
}

PreparedTimeAdd.propTypes = { onClose: PropTypes.func, onSuccess: PropTypes.func }
export default PreparedTimeAdd