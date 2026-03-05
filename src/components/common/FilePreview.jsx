import PropTypes from 'prop-types';

// material-ui
import { Box, Stack, Typography } from "@mui/material"

//third party
import { FileTextOutlined } from '@ant-design/icons'

export const FilesPreview = ({ filename }) => {
    const basepreview = {
        mt: 3,
        pb: 2,
        overflowX: 'auto',
    };
    
    const previewsx = {
        mr: 1,
        width: 100,
        height: 110,
        borderRadius: 1,
        border: '1px solid #d9d9d9',
        backgroundColor: '#f1f1f163',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        '& svg': { fontSize: '44px', color: '#ff4d4f' }
    };

    return (
        <Stack direction="row" sx={basepreview}>
            <Stack direction='column'>
                <Box sx={previewsx} >
                    <FileTextOutlined />
                </Box>
                {filename ? <Typography variant="body2" align="center" sx={{ mt: 1 }}> {filename} </Typography> : null}
            </Stack>
        </Stack>
    );
}

export const ImagePreview = ({ url, name }) => {
    const imagepreview = {
        width: 100,
        borderRadius: '7px', 
        mt: 1,
        backgroundColor: '#fafafa',
        '& img' : { width: 100, height: 110, borderRadius: '7px', objectFit: 'cover' }
    }

    return (
        <Stack sx={imagepreview} direction='row'>
            <img src={`${url}`} alt={`${name} thumb`} loading="lazy" />
        </Stack>
    )
}


FilesPreview.propTypes = {
    filename: PropTypes.string,
};

ImagePreview.propTypes = {
    url: PropTypes.string,
    name: PropTypes.string,
};