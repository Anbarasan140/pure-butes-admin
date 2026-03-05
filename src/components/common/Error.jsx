import PropTypes from 'prop-types';

// material-ui
import { Stack, Typography, Button } from '@mui/material'

// project import
import { NoData } from 'components/SVG'

export const NoDataFound = ({ title, message, onRetry }) => {
    return (
        <Stack alignItems="center" spacing={2} sx={{ p: 4 }}>
            <Typography variant="h5">{title}</Typography>
            <NoData />
            <Typography variant="h5" color="gray">{message}</Typography>
            {onRetry && <Button onClick={onRetry}>Retry</Button>}
        </Stack>
    )
}


NoDataFound.propTypes = {
    title: PropTypes.string,
    message: PropTypes.string,
    onRetry: PropTypes.func
};
