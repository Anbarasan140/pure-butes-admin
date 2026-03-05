import PropTypes from 'prop-types';
import React from 'react';

import { CircularProgress, Stack, Box } from '@mui/material';

const CircleLoader = ({ loading }) => {
    return (
        <Box>
            {loading ? 
                <Stack justifyContent='center' alignItems='center' sx={{ minHeight: 120 }}>
                    <CircularProgress color="inherit" />
                </Stack>
            : null}
        </Box>
    );
};

CircleLoader.propTypes = {
    loading: PropTypes.bool,
};

export default CircleLoader;