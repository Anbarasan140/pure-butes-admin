import PropTypes from 'prop-types';

// material-ui
import { Stack } from '@mui/material'

// project import
import { Typography } from "components/@extended/Typography"

/**
 * Render list item text with typography component.
 */
export const ListItemText = ({ primary, secondary, sx, ...others }) => {
    return (
        <>
            <Typography sx={{ '& span': { color: 'gray' }, ...sx }} {...others}>{primary}<span>{secondary}</span></Typography>
        </>
    )
}

/**
 * Render list item info component.
 */
export const ListItemInfo = ({ primary, secondary, spacing = 1, alignItems = 'flex-start', loading, sx, lsx, ...others }) => {
    return (
        <Stack direction="row" spacing={spacing} alignItems={alignItems} sx={{ width: '100%' }}>
            <Typography sx={{ whiteSpace: 'nowrap', ...sx }} {...others}>{primary}</Typography>
            <Typography sx={{ color: 'gray', width: '100%', ...sx }} loading={loading} lsx={lsx} {...others}>{secondary}</Typography>
        </Stack>
    )
}


ListItemText.propTypes = {
    primary: PropTypes.string,
    secondary: PropTypes.string,
    sx: PropTypes.object,
    others: PropTypes.object
};

ListItemInfo.propTypes = {
    primary: PropTypes.string,
    secondary: PropTypes.string,
    spacing: PropTypes.any,
    alignItems: PropTypes.string,
    loading: PropTypes.bool,
    sx: PropTypes.object,
    lsx: PropTypes.object,
    others: PropTypes.object
};