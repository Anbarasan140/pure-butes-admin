import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'

// material-ui
import { 
    Button, DialogContent, Dialog, DialogActions, 
    Typography, Box, Stack, Alert 
} from '@mui/material'
import { WarningOutlined } from '@ant-design/icons'

// third party
import { useSnackbar } from "notistack";

// project import
import { useEventBusContext } from 'services/provider/EventBusProvider'
import { productDelete } from 'models/product';
import { EVENT_PRODUCT_DELETE_INIT, EVENT_PRODUCT_UPDATE_SUCCESS } from 'models/events/product.event';

/*
 * Initiate product delete dialog.
 */
export const ProductDeleteDialog = () => {
    const eventbus = useEventBusContext()
    const [productdelete, setProductDelete] = useState(null)

    useEffect(() => {
        return eventbus.on(EVENT_PRODUCT_DELETE_INIT, (id) => {
            setProductDelete(id)
        })
    }, [eventbus])

    return (
        <Dialog 
            open={productdelete != null} 
            scroll={'body'} 
            maxWidth="sm" 
            fullWidth={true} 
            onClose={() => setProductDelete(null)} 
        >
            {productdelete && <ProductDelete 
                productdelete={productdelete} 
                onClose={() => setProductDelete(null)} 
                onSuccess={(data) => {
                    eventbus.fire(EVENT_PRODUCT_UPDATE_SUCCESS, data)
                    setProductDelete(null)
                }} 
            />}
        </Dialog>
    )
}

/**
 * Product delete dialog. 
 */
const ProductDelete = ({ productdelete, onClose, onSuccess }) => {
    const product = productdelete;
    const { enqueueSnackbar } = useSnackbar();
    const [isDeleting, setIsDeleting] = useState(false);

    const onSubmit = async () => {
        setIsDeleting(true);
        await productDelete(product.id || product)
            .then((res) => {
                onSuccess(res.data)
                enqueueSnackbar(res.message || 'Product deleted successfully', { 
                    variant: 'success', 
                    autoHideDuration: 2000 
                })
            })
            .catch((res) => {
                enqueueSnackbar(res.message || 'Failed to delete product', { 
                    variant: 'error', 
                    autoHideDuration: 2000 
                })
                setIsDeleting(false);
            })
    }

    return (
        <Box>
            <DialogContent dividers sx={{ px: 4, py: 4 }}>
                <Typography variant="h5" sx={{ pr: 2 }} >Are you sure you want to delete {product?.name ? product.name : 'this product'}?</Typography>
            </DialogContent>
            <DialogActions sx={{ p: 1.5 }}>
                <Button onClick={onClose} type="button" variant="outlined" color="error">Cancel</Button>
                <Button type="submit" variant="contained" onClick={onSubmit} disabled={isDeleting}>
                    {isDeleting ? 'Deleting...' : 'Delete'}
                </Button>
            </DialogActions>
        </Box>
    )
}


//ProductDelete component prop type declaration
ProductDelete.propTypes = {
    productdelete: PropTypes.oneOfType([PropTypes.object, PropTypes.number]),
    onClose: PropTypes.func.isRequired,
    onSuccess: PropTypes.func.isRequired
}

export default ProductDelete

