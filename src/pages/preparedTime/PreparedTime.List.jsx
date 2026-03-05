import { useEffect, useState } from 'react'

// material-ui
import {
    Button, Chip, MenuItem, Typography, Box, Stack,
    Tooltip, IconButton
} from '@mui/material'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import {
    PlusCircleOutlined, EditOutlined, DeleteOutlined,
    CheckCircleOutlined, CloseCircleOutlined, FieldTimeOutlined, FontSizeOutlined
} from '@ant-design/icons'

// project import
import { useAuth } from 'services/hook/Auth'
import { useApiData } from 'services/hook/useApiData'
import { useAuthContext } from 'services/provider/AuthProvider'
import { useEventBusContext } from 'services/provider/EventBusProvider'
import { PageHeader } from 'components/PageHeader'
import { getPermissionKeys } from 'utils/util'
import { sanitizeFilters } from 'utils/helpers'
import {
    preparedTimeList,
    preparedTimeToggleStatus,
} from 'models/preparedTime'
import {
    EVENT_PREPARED_TIME_ADD_INIT,
    EVENT_PREPARED_TIME_UPDATE_INIT,
    EVENT_PREPARED_TIME_DELETE_INIT,
    EVENT_PREPARED_TIME_UPDATE_SUCCESS,
} from 'models/events/preparedTime.event'
import { PreparedTimeAddDialog }    from './PreparedTime.Create'
import { PreparedTimeEditDialog }   from './PreparedTime.Update'
import { PreparedTimeDeleteDialog } from './PreparedTime.Delete'
import DataGridList from '../../components/data-grid/DataGridList'
import { to12Hour } from '../../utils/timeUtils'

// ─── Root page ─────────────────────────────────────────────────────────────────
const PreparedTimeList = () => {
    const permissionsKeys = getPermissionKeys('prepared_time')
    return (
        <>
            <PageHeader
                title="Preferred Time of Delivery "
                breadcrumbs={[{ path: '#', label: 'Preferred Time of Delivery' }]}
            />
            <PreparedTimeListTable permissionsKeys={permissionsKeys} />
            {permissionsKeys.can_create && <PreparedTimeAddDialog />}
            {permissionsKeys.can_update && <PreparedTimeEditDialog />}
            {permissionsKeys.can_delete && <PreparedTimeDeleteDialog />}
        </>
    )
}

// ─── Table ─────────────────────────────────────────────────────────────────────
const PreparedTimeListTable = ({ permissionsKeys }) => {
    const { signOut }  = useAuthContext()
    const eventbus     = useEventBusContext()
    const is_mobile    = useMediaQuery('(max-width:991px)')

    const initdata   = { data: [], total: 0 }
    const initparams = { page: 0, limit: 10, sort: '', orderby: '', filters: {} }

    const desktopSx = {
        '& .MuiDataGrid-cell': {
            fontSize: '0.875rem',
            paddingTop: '10px !important',
            paddingBottom: '10px !important',
            lineHeight: 1.5,
            outline: 'none !important',
            display: 'flex !important',
            alignItems: 'center !important',
            '&:focus, &:focus-within': { outline: 'none !important' },
        },
        '& .MuiDataGrid-row': {
            minHeight: '48px !important',
            borderBottom: '1px solid #e0e0e0 !important',
            '&:focus, &:focus-within': { outline: 'none !important' },
        },
        '& .MuiDataGrid-columnHeader': {
            backgroundColor: '#f5f5f5',
            fontSize: '1rem',
            fontWeight: 600,
            outline: 'none !important',
            '&:focus, &:focus-within': { outline: 'none !important' },
        },
        '& .MuiDataGrid-columnHeaderTitle': {
            fontSize: '1rem', fontWeight: 600, outline: 'none !important',
        },
    }

    const mobileSx = {
        '& .MuiDataGrid-cellCheckbox': { alignItems: 'center' },
        '& .MuiDataGrid-topContainer': { opacity: 0, visibility: 'hidden' },
        '& .MuiDataGrid-cell': {
            borderBottom: '1px solid #c5c5c5a1 !important',
            fontSize: '0.875rem',
            paddingTop: '10px !important',
            paddingBottom: '10px !important',
            outline: 'none !important',
            display: 'flex !important',
            alignItems: 'center !important',
            '&:focus, &:focus-within': { outline: 'none !important' },
        },
    }

    const [data, params, loading, loadData] = useApiData(
        initdata,
        initparams,
        (params, setData) => {
            const sanitized = sanitizeFilters(params.filters || {})
            const apiParams = { ...params, ...sanitized, page: (params.page || 0) + 1 }
            preparedTimeList(apiParams)
                .then((res) => setData(res))
                .catch((res) => {
                    if (res?.status_code === 401) signOut()
                })
        },
        false,
    )

    // Reload on any create / update / delete success
    useEffect(() => {
        return eventbus.on(EVENT_PREPARED_TIME_UPDATE_SUCCESS, () => {
            loadData(params)
        })
    }, [eventbus, params, loadData])

    const columns = buildColumns(permissionsKeys)
    const mobileCols = buildMobileColumns(permissionsKeys)

    return (
        <DataGridList
            rows={data.data}
            columns={!is_mobile ? columns : mobileCols}
            getRowHeight={() => 'auto'}
            actions={!is_mobile ? <ListActions /> : <ListActionMenuItems />}
            loading={loading}
            sx={!is_mobile ? desktopSx : mobileSx}
            checkboxSelection={false}
            columnHeaderHeight={!is_mobile ? 56 : 0}
            rowCount={data.total}
            paginationMode="server"
            paginationModel={{ page: params.page, pageSize: params.limit }}
            onPaginationModelChange={(pg) => {
                loadData({ ...params, page: pg.page, limit: pg.pageSize })
            }}
            sortingMode="server"
            onSortModelChange={(sm) => {
                if (sm.length > 0) loadData({ ...params, orderby: sm[0].field, sort: sm[0].sort })
                else               loadData({ ...params, orderby: '', sort: '' })
            }}
            search={(q) => loadData({ ...params, query: q })}
            onInit={(pagination, sortModel, search) => {
                let inparam = { query: search }
                if (pagination)            inparam = { ...inparam, page: pagination.page, limit: pagination.pageSize }
                if (sortModel?.length > 0) inparam = { ...inparam, orderby: sortModel[0].field, sort: sortModel[0].sort }
                loadData({ ...params, ...inparam })
            }}
        />
    )
}

// ─── Global actions ─────────────────────────────────────────────────────────────
const ListActions = () => {
    const eventbus = useEventBusContext()
    const { checkPermission } = useAuth()
    return (
        <>
            {checkPermission('prepared_time.create') && (
                <Button
                    variant="contained"
                    onClick={() => eventbus.fire(EVENT_PREPARED_TIME_ADD_INIT)}
                    endIcon={<PlusCircleOutlined />}
                >
                    Add Prepared Time
                </Button>
            )}
        </>
    )
}

const ListActionMenuItems = () => {
    const theme = useTheme()
    const eventbus = useEventBusContext()
    const { checkPermission } = useAuth()
    const can_create = checkPermission('prepared_time.create')
    const sx = {
        display: 'flex', alignItems: 'center', minHeight: 'auto', p: '8px 16px',
        '& .anticon': { color: theme.palette.primary.main, mr: '10px' },
    }
    return (
        <>
            {can_create && (
                <MenuItem sx={sx} onClick={(e) => { e.stopPropagation(); eventbus.fire(EVENT_PREPARED_TIME_ADD_INIT) }}>
                    <PlusCircleOutlined /> Add Preferred Time
                </MenuItem>
            )}
        </>
    )
}

// ─── Status chip with inline toggle ────────────────────────────────────────────
const CellStatus = ({ item }) => {
    const [loading, setLoading]           = useState(false)
    const [currentStatus, setCurrentStatus] = useState(item.status)

    const handleClick = async () => {
        if (loading) return
        try {
            setLoading(true)
            const res = await preparedTimeToggleStatus(item.id)
            const newStatus = res?.data?.status ?? (currentStatus === 'active' ? 'inactive' : 'active')
            setCurrentStatus(newStatus)
        } catch (e) {
            console.error('Toggle status failed:', e)
        } finally {
            setLoading(false)
        }
    }

    const isActive = currentStatus === 'active'
    return (
        <Chip
            label={isActive ? 'Active' : 'Inactive'}
            size="medium"
            icon={
                isActive
                    ? <CheckCircleOutlined style={{ color: '#389E0D' }} />
                    : <CloseCircleOutlined style={{ color: '#CF1322' }} />
            }
            onClick={handleClick}
            disabled={loading}
            sx={{
                color:           isActive ? '#389E0D' : '#CF1322',
                backgroundColor: isActive ? '#e2ffc8' : '#f9e3e1',
                cursor:   loading ? 'wait' : 'pointer',
                opacity:  loading ? 0.6 : 1,
                fontSize: '1rem',
                transition: 'all 0.2s ease',
                '&:hover': { opacity: 0.8, transform: 'scale(1.05)' },
            }}
        />
    )
}

// ─── Entry-type badge ───────────────────────────────────────────────────────────
const CellEntryType = ({ item }) => {
    const isRange = item.entry_type === 'range'
    return (
        <Chip
            label={isRange ? 'Time Range' : 'Text'}
            size="medium"
            icon={isRange ? <FieldTimeOutlined /> : <FontSizeOutlined />}
            variant="outlined"
            sx={{
                fontSize: '1rem',
                color:       isRange ? '#1677ff' : '#722ed1',
                borderColor: isRange ? '#1677ff' : '#722ed1',
                '& .anticon': { color: 'inherit' },
            }}
        />
    )
}

// ─── Actions cell ───────────────────────────────────────────────────────────────
const CellActions = ({ item, permissionsKeys }) => {
    const eventbus = useEventBusContext()
    return (
        <Stack direction="row" spacing={0.5}>
            {permissionsKeys.can_update && (
                <Tooltip title="Edit">
                    <IconButton
                        size="medium"
                        color="primary"
                        onClick={() => eventbus.fire(EVENT_PREPARED_TIME_UPDATE_INIT, item.id)}
                    >
                        <EditOutlined />
                    </IconButton>
                </Tooltip>
            )}
            {permissionsKeys.can_delete && (
                <Tooltip title="Delete">
                    <IconButton
                        size="medium"
                        color="error"
                        onClick={() => eventbus.fire(EVENT_PREPARED_TIME_DELETE_INIT, item)}
                    >
                        <DeleteOutlined />
                    </IconButton>
                </Tooltip>
            )}
        </Stack>
    )
}

// ─── Time display cell ──────────────────────────────────────────────────────────
const CellTimeDisplay = ({ item }) => {
    if (item.entry_type === 'range' && item.time_from && item.time_to) {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <FieldTimeOutlined style={{ color: '#1677ff', fontSize: 14 }} />
                <Typography variant="h5" sx={{ fontWeight: 500, color: '#1677ff' }}>
                    {to12Hour(item.time_from)}
                </Typography>
                <Typography variant="h5" color="textSecondary">–</Typography>
                <Typography variant="h5" sx={{ fontWeight: 500, color: '#1677ff' }}>
                    {to12Hour(item.time_to)}
                </Typography>
            </Box>
        )
    }
    return <Typography variant="body2" color="textSecondary" sx={{ fontStyle: 'italic' }}>—</Typography>
}

// ─── Mobile row ─────────────────────────────────────────────────────────────────
const CellMobileRow = ({ item, permissionsKeys }) => {
    const eventbus = useEventBusContext()
    return (
        <Box sx={{ py: 1, width: '100%' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                {/* Left: label + type badge + time */}
                <Stack spacing={0.5} sx={{ flex: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {item.label || `${item.time_from} – ${item.time_to}`}
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                        <CellEntryType item={item} />
                        {item.entry_type === 'range' && <CellTimeDisplay item={item} />}
                    </Stack>
                </Stack>

                {/* Right: status + action buttons */}
                <Stack spacing={0.5} alignItems="flex-end">
                    <CellStatus item={item} />
                    <Stack direction="row" spacing={0.5}>
                        {permissionsKeys.can_update && (
                            <Tooltip title="Edit">
                                <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={() => eventbus.fire(EVENT_PREPARED_TIME_UPDATE_INIT, item.id)}
                                >
                                    <EditOutlined />
                                </IconButton>
                            </Tooltip>
                        )}
                        {permissionsKeys.can_delete && (
                            <Tooltip title="Delete">
                                <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => eventbus.fire(EVENT_PREPARED_TIME_DELETE_INIT, item)}
                                >
                                    <DeleteOutlined />
                                </IconButton>
                            </Tooltip>
                        )}
                    </Stack>
                </Stack>
            </Stack>
        </Box>
    )
}

// ─── Column builders ────────────────────────────────────────────────────────────
const buildColumns = (permissionsKeys) => [
    // {
    //     field: 'label',
    //     headerName: 'Label / Name',
    //     flex: 1.5,
    //     minWidth: 150,
    //     renderCell: (p) => (
    //         <Typography variant="h5" sx={{ fontWeight: 500 }}>
    //             { `${p.row.time} `}
    //         </Typography>
    //     ),
    // },
    // {
    //     field: 'entry_type',
    //     headerName: 'Type',
    //     flex: 0.8,
    //     minWidth: 120,
    //     maxWidth: 150,
    //     renderCell: (p) => <CellEntryType item={p.row} />,
    // },
    {
        field: 'time_range',
        headerName: 'Time',
        flex: 1,
        minWidth: 160,
        sortable: false,
        renderCell: (p) => <CellTimeDisplay item={p.row} />,
    },
    {
        field: 'status',
        headerName: 'Status',
        flex: 0.8,
        minWidth: 120,
        maxWidth: 200,
        renderCell: (p) => <CellStatus item={p.row} />,
    },
    {
        field: 'action',
        headerName: 'Action',
        sortable: false,
        flex: 0.5,
        minWidth: 100,
        maxWidth: 120,
        renderCell: (p) => <CellActions item={p.row} permissionsKeys={permissionsKeys} />,
    },
]

const buildMobileColumns = (permissionsKeys) => [
    {
        field: 'label',
        headerName: 'Detail',
        flex: 1,
        renderCell: (p) => <CellMobileRow item={p.row} permissionsKeys={permissionsKeys} />,
    },
]

export default PreparedTimeList