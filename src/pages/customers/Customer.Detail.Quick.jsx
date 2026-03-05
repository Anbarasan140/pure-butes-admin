import PropTypes from 'prop-types'
import { useEffect, useState } from 'react'

import {
    DialogContent, DialogTitle, Stack, Typography, Card, CardContent,
    Grid, InputLabel, IconButton, Tooltip, Dialog, Divider, Box, CircularProgress
} from '@mui/material'
import { EditOutlined, CloseOutlined, FileTextOutlined } from '@ant-design/icons'

// project import
import StringAvatar from 'components/common/StringAvatar'
import { useEventBusContext } from 'services/provider/EventBusProvider'
import { getPermissionKeys } from 'utils/util'
import { EVENT_CUSTOMER_DETAIL_INIT, EVENT_CUSTOMER_UPDATE_INIT, EVENT_CUSTOMER_UPDATE_SUCCESS } from 'models/events/customer.event'
import { customerDetail } from 'models/customer'
import { formatDate, formatPhoneNumber } from 'utils/helpers'
import { useApiData } from 'services/hook/useApiData'


/*
 * Initiate Customer detail popup
 */
export const CustomerDetailDialog = ({ isEdit = true }) => {
    const [customerId, setCustomerId] = useState(null)
    const eventbus = useEventBusContext()

    useEffect(() => {
        return eventbus.on(EVENT_CUSTOMER_DETAIL_INIT, (data) => {
            setCustomerId(data.id) 
        })
    }, [eventbus])

    return (
        <Dialog open={customerId != null} maxWidth="md" fullWidth scroll={'body'} onClose={() => setCustomerId(null)} >
            {customerId && <CustomerDetail customerId={customerId} isEdit={isEdit} onClose={() => setCustomerId(null)} />}
        </Dialog>
    )
}


/*
 * Customer Detail Content
 */
const CustomerDetail = ({ customerId, isEdit, onClose }) => {
    const eventbus = useEventBusContext()
    const permissionsKeys = getPermissionKeys('customer')

    const [data, , loading, loadData] = useApiData({ data: {} }, {}, (params, setData) => {
        if (!customerId) {
            setData({})
            return
        }
        customerDetail(customerId).then((res) => {
            setData(res.data || res)
        })
        .catch((res) => {
            console.error('Failed to load customer details:', res)
            setData({})
        })
    })

    // Reload data when customer is updated
    useEffect(() => {
        return eventbus.on(EVENT_CUSTOMER_UPDATE_SUCCESS, () => {
            loadData()
        })
    }, [eventbus, loadData])

    // Load data on mount
    useEffect(() => {
        if (customerId) {
            loadData()
        }
    }, [customerId, loadData])

    const InfoRow = ({ label, value, textForm='capitalize' }) => (
        <Grid item size={{ xs:12, md:6 }} >
            <Stack spacing={1}>
                <InputLabel sx={{ fontWeight: 600, mb: 0 }}>{label}</InputLabel>
                <Typography variant="body1" sx={{textTransform: textForm}}> {value || '-'} </Typography>
            </Stack>
        </Grid>
    )

    if (loading) {
        return (
            <>
                <DialogTitle>Loading...</DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                        <CircularProgress />
                    </Box>
                </DialogContent>
            </>
        )
    }

    if (!data || !data.name) {
        return (
            <>
                <DialogTitle>Customer Not Found</DialogTitle>
                <DialogContent>
                    <Typography color="error">Unable to load customer details.</Typography>
                </DialogContent>
            </>
        )
    }

    return (
        <>
            <DialogTitle>
                <Stack direction="row" alignItems="center" spacing={2} justifyContent="space-between">
                    <Stack direction="row" alignItems="center" spacing={2} sx={{ flexGrow: 1 }}>
                        <StringAvatar text={data.name} size="large" />
                        <Box>
                            <Typography variant="h4">{data.name}</Typography>
                            <Typography variant="body2" color="textSecondary"> 
                                Status: {data.status === 'active' ? 'Active' : 'Inactive'} 
                            </Typography>
                        </Box>
                    </Stack>

                    <Stack direction="row" spacing={1}>
                        {permissionsKeys.can_update && isEdit && (
                            <Tooltip title="Edit Customer">
                                <IconButton color="primary"
                                    onClick={() => {
                                        onClose()
                                        eventbus.fire(EVENT_CUSTOMER_UPDATE_INIT, customerId)
                                    }} 
                                    size="large"
                                >
                                    <EditOutlined />
                                </IconButton>
                            </Tooltip>
                        )}

                        <IconButton onClick={onClose} size="large"> 
                            <CloseOutlined /> 
                        </IconButton>
                    </Stack>
                </Stack>
            </DialogTitle>

            <Divider />

            <DialogContent>
                <Stack spacing={3}>
                    {/* Contact Information */}
                    <Card variant="outlined">
                        <CardContent>
                            <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}> 
                                Contact Information 
                            </Typography>
                            <Grid container spacing={3}>
                                <InfoRow label="Name" value={data.name} />
                                <InfoRow 
                                    label="WhatsApp Number" 
                                    value={data.whatsapp_number ? formatPhoneNumber(data.whatsapp_number) : '-'} 
                                />
                                <InfoRow label="Email" value={data.email} textForm='none' />
                                <InfoRow label="Status" value={data.status} />
                            </Grid>
                        </CardContent>
                    </Card>

                    {/* Address Information */}
                    {(data.address || data.landmark || data.city || data.country) && (
                        <Card variant="outlined">
                            <CardContent>
                                <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                                    Address Information
                                </Typography>
                                <Grid container spacing={3}>
                                    <InfoRow label="Address" value={data.address} />
                                    <InfoRow label="Landmark" value={data.landmark} />
                                </Grid>
                            </CardContent>
                        </Card>
                    )}

                    {/* Order Statistics */}
                    {(data.total_orders !== undefined || data.total_spent !== undefined) && (
                        <Card variant="outlined">
                            <CardContent>
                                <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                                    Order Statistics
                                </Typography>
                                <Grid container spacing={3}>
                                    <InfoRow label="Total Orders" value={data.total_orders || 0} />
                                    <InfoRow 
                                        label="Total Spent" 
                                        value={data.total_spent ? `AED ${parseFloat(data.total_spent).toFixed(2)}` : 'AED 0.00'} 
                                    />
                                    <InfoRow 
                                        label="Last Order Date" 
                                        value={data.last_order_date ? formatDate(data.last_order_date) : 'No orders yet'} 
                                    />
                                    <InfoRow 
                                        label="Average Order Value" 
                                        value={data.average_order_value ? `AED ${parseFloat(data.average_order_value).toFixed(2)}` : '-'} 
                                    />
                                </Grid>
                            </CardContent>
                        </Card>
                    )}

                    {/* Remarks */}
                    {data.remarks && (
                        <Card variant="outlined">
                            <CardContent>
                                <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                                    <FileTextOutlined style={{ marginRight: 8 }} />
                                    Remarks
                                </Typography>
                                <Typography variant="body1" sx={{ 
                                    whiteSpace: 'pre-wrap', 
                                    backgroundColor: 'background.default', 
                                    p: 2, 
                                    borderRadius: 1 
                                }}>
                                    {data.remarks}
                                </Typography>
                            </CardContent>
                        </Card>
                    )}
                </Stack>
            </DialogContent>
        </>
    )
}

CustomerDetail.propTypes = {
    customerId: PropTypes.number.isRequired,
    isEdit: PropTypes.bool,
    onClose: PropTypes.func.isRequired
}

export default CustomerDetail