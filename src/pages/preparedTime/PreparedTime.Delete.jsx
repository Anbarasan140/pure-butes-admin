import PropTypes from 'prop-types'
import { useEffect, useState } from 'react'
import {
    Button, Dialog, DialogActions, DialogContent,
    DialogContentText, DialogTitle, CircularProgress, Box
} from '@mui/material'
import { DeleteOutlined } from '@ant-design/icons'
import { useSnackbar } from 'notistack'
import { useEventBusContext } from 'services/provider/EventBusProvider'
import { EVENT_PREPARED_TIME_DELETE_INIT, EVENT_PREPARED_TIME_UPDATE_SUCCESS } from 'models/events/preparedTime.event'
import { preparedTimeDelete } from 'models/preparedTime'
import AnimateButton from 'components/@extended/AnimateButton'

/**
 * Initiate PreparedTime delete popup
 */
export const PreparedTimeDeleteDialog = () => {
    const [item, setItem] = useState(null)
    const eventbus = useEventBusContext()

    useEffect(() => {
        return eventbus.on(EVENT_PREPARED_TIME_DELETE_INIT, (data) => {
            setItem(data)
        })
    }, [eventbus])

    return (
        <Dialog open={item != null} maxWidth="xs" fullWidth onClose={() => setItem(null)}>
            {item && (
                <PreparedTimeDelete
                    item={item}
                    onClose={() => setItem(null)}
                    onSuccess={(data) => {
                        setItem(null)
                        eventbus.fire(EVENT_PREPARED_TIME_UPDATE_SUCCESS, data)
                    }}
                />
            )}
        </Dialog>
    )
}

/**
 * PreparedTime delete confirmation form
 */
const PreparedTimeDelete = ({ item, onClose, onSuccess }) => {
    const { enqueueSnackbar } = useSnackbar()
    const [loading, setLoading] = useState(false)

    const handleDelete = async () => {
        try {
            setLoading(true)
            const res = await preparedTimeDelete(item.id)
            enqueueSnackbar(res?.message || 'Deleted successfully', { variant: 'success', autoHideDuration: 1500 })
            onSuccess(item)
        } catch (err) {
            enqueueSnackbar(err?.message || 'Failed to delete', { variant: 'error', autoHideDuration: 1500 })
        } finally {
            setLoading(false)
        }
    }

    const label = item?.label || item?.time_from
        ? `"${item.label || `${item.time_from} – ${item.time_to}`}"`
        : 'this Preferred time'

    return (
        <>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <DeleteOutlined style={{ color: '#ff4d4f' }} />
                Delete Preferred Time
            </DialogTitle>

            <DialogContent>
                <DialogContentText>
                    Are you sure you want to delete <strong>{label}</strong>? This action cannot be undone.
                </DialogContentText>
            </DialogContent>

            <DialogActions sx={{ p: 1.5 }}>
                <AnimateButton>
                    <Button disabled={loading} onClick={onClose} variant="outlined" color="secondary">
                        Cancel
                    </Button>
                </AnimateButton>
                <AnimateButton>
                    <Button
                        disabled={loading}
                        onClick={handleDelete}
                        variant="contained"
                        color="error"
                        startIcon={loading ? <CircularProgress size={14} color="inherit" /> : <DeleteOutlined />}
                    >
                        {loading ? 'Deleting...' : 'Delete'}
                    </Button>
                </AnimateButton>
            </DialogActions>
        </>
    )
}

PreparedTimeDelete.propTypes = {
    item: PropTypes.object.isRequired,
    onClose: PropTypes.func.isRequired,
    onSuccess: PropTypes.func.isRequired,
}

export default PreparedTimeDelete