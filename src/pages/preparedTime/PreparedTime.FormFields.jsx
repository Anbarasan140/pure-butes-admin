import {
    Grid, InputLabel, OutlinedInput, Stack, Typography
} from '@mui/material'
import { FormFieldError } from 'components/Form'

/**
 * Time-range fields (from / to + optional display label)
 */
export const TimeRangeFields = ({ values, touched, errors, handleBlur, handleChange }) => (
    <Grid container spacing={2}>
        <Grid item size={{ xs: 12, sm: 6 }}>
            <Stack spacing={1}>
                <InputLabel htmlFor="pt-time-from">From *</InputLabel>
                <OutlinedInput
                    id="pt-time-from"
                    type="time"
                    value={values.time_from}
                    name="time_from"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    fullWidth
                    error={Boolean(touched.time_from && errors.time_from)}
                    inputProps={{ step: 300 }}
                />
                <FormFieldError touched={touched.time_from} errors={errors.time_from} />
            </Stack>
        </Grid>

        <Grid item size={{ xs: 12, sm: 6 }}>
            <Stack spacing={1}>
                <InputLabel htmlFor="pt-time-to">To *</InputLabel>
                <OutlinedInput
                    id="pt-time-to"
                    type="time"
                    value={values.time_to}
                    name="time_to"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    fullWidth
                    error={Boolean(touched.time_to && errors.time_to)}
                    inputProps={{ step: 300 }}
                />
                <FormFieldError touched={touched.time_to} errors={errors.time_to} />
            </Stack>
        </Grid>
    </Grid>
)