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
import { customerDelete } from 'models/customer';
import { EVENT_CUSTOMER_DELETE_INIT, EVENT_CUSTOMER_UPDATE_SUCCESS } from 'models/events/customer.event';

/*
 * Initiate customer delete dialog.
 */
export const CustomerDeleteDialog = () => {
    const eventbus = useEventBusContext()
    const [customerdelete, setCustomerDelete] = useState(null)

    useEffect(() => {
        return eventbus.on(EVENT_CUSTOMER_DELETE_INIT, (id) => {
            setCustomerDelete(id)
        })
    }, [eventbus])

    return (
        <Dialog 
            open={customerdelete != null} 
            scroll={'body'} 
            maxWidth="sm" 
            fullWidth={true} 
            onClose={() => setCustomerDelete(null)} 
        >
            {customerdelete && <CustomerDelete 
                customerdelete={customerdelete} 
                onClose={() => setCustomerDelete(null)} 
                onSuccess={(data) => {
                    eventbus.fire(EVENT_CUSTOMER_UPDATE_SUCCESS, data)
                    setCustomerDelete(null)
                }} 
            />}
        </Dialog>
    )
}

/**
 * Customer delete dialog. 
 */
const CustomerDelete = ({ customerdelete, onClose, onSuccess }) => {
    const customer = customerdelete;
    const { enqueueSnackbar } = useSnackbar();
    const [isDeleting, setIsDeleting] = useState(false);

    const onSubmit = async () => {
        setIsDeleting(true);
        await customerDelete(customer.id || customer)
            .then((res) => {
                onSuccess(res.data)
                enqueueSnackbar(res.message || 'Customer deleted successfully', { 
                    variant: 'success', 
                    autoHideDuration: 2000 
                })
            })
            .catch((res) => {
                enqueueSnackbar(res.message || 'Failed to delete customer', { 
                    variant: 'error', 
                    autoHideDuration: 2000 
                })
                setIsDeleting(false);
            })
    }

    return (
        <Box>
            <DialogContent dividers sx={{ px: 4, py: 4 }}>
                <Typography variant="h5" sx={{ pr: 2 }} >Are you sure you want to delete {customer?.name ? customer.name : 'this customer'}?</Typography>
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


//CustomerDelete component prop type declaration
CustomerDelete.propTypes = {
    customerdelete: PropTypes.oneOfType([PropTypes.object, PropTypes.number]),
    onClose: PropTypes.func.isRequired,
    onSuccess: PropTypes.func.isRequired
}

export default CustomerDelete

