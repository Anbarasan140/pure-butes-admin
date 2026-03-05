import { useEffect, useState } from 'react'

// material-ui
import { Button, Chip, MenuItem, Box, Typography } from '@mui/material'
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles'
import { PlusCircleOutlined, EyeOutlined, EditOutlined, DeleteOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons'

// project import
import { useAuth } from 'services/hook/Auth'
import { useApiData } from 'services/hook/useApiData'
import { useAuthContext } from 'services/provider/AuthProvider';
import { useEventBusContext } from 'services/provider/EventBusProvider'
import { PageHeader } from 'components/PageHeader'
import CellRenderer from 'components/list/CellRenderer';
import { getPermissionKeys } from 'utils/util';
import { customerList, customerToggleStatus } from 'models/customer';
import { EVENT_CUSTOMER_ADD_INIT, EVENT_CUSTOMER_DELETE_INIT, EVENT_CUSTOMER_DETAIL_INIT, EVENT_CUSTOMER_UPDATE_INIT, EVENT_CUSTOMER_UPDATE_SUCCESS } from 'models/events/customer.event';
import { CellMobileDetails } from './list/Customer.List.Cell';
import { CustomerAddDialog } from './Customer.Create';
import { CustomerEditDialog } from './Customer.Update';
import { CustomerDetailDialog } from './Customer.Detail.Quick';
import { CustomerDeleteDialog } from './Customer.Delete';
import { CustomerListFilter } from './list/Customer.List.Filter';
import DataGridList from '../../components/data-grid/DataGridList';
import { formatPhoneNumber, sanitizeFilters } from 'utils/helpers';

/**
 * List customer page base component
 */
const CustomerList = () => {
    const permissionsKeys = getPermissionKeys('customer');
    return (<>
        <PageHeader title="Customers" breadcrumbs={[{ path: '#', label: 'Customers' }]} />
        <CustomerListTable permissionsKeys={permissionsKeys} />
        {permissionsKeys.can_create ? <CustomerAddDialog /> : null}
        {permissionsKeys.can_update ? <CustomerEditDialog /> : null}
        {permissionsKeys.can_view ? <CustomerDetailDialog /> : null}
        {permissionsKeys.can_delete ? <CustomerDeleteDialog /> : null}
    </>)
}

/**
 * List all customer in data grid
 */
const CustomerListTable = ({ permissionsKeys }) => {
    const { signOut } = useAuthContext();
    const eventbus = useEventBusContext();
    const is_mobile = useMediaQuery('(max-width:991px)');
    const initdata = { data: [], total: 0 }
    const initparams = { page: 0, limit: 10, sort: '', orderby: '', filters: {} }

    const colheadsx = {
        '& .MuiDataGrid-cellCheckbox' : { alignItems: 'center' },
        '& .MuiDataGrid-topContainer': { opacity: 0, visibility: 'hidden' },
        '& .MuiDataGrid-cell': { 
            borderBottom: '1px solid #c5c5c5a1 !important',
            fontSize: '0.875rem',
            paddingTop: '10px !important',
            paddingBottom: '10px !important',
            outline: 'none !important',
            display: 'flex !important',
            alignItems: 'center !important',
            '&:focus': {
                outline: 'none !important'
            },
            '&:focus-within': {
                outline: 'none !important'
            }
        }
    }

    const desktopGridSx = {
        '& .MuiDataGrid-cell': {
            fontSize: '0.875rem',
            paddingTop: '10px !important',
            paddingBottom: '10px !important',
            lineHeight: 1.5,
            outline: 'none !important',
            display: 'flex !important',
            alignItems: 'center !important',
            '&:focus': {
                outline: 'none !important'
            },
            '&:focus-within': {
                outline: 'none !important'
            }
        },
        '& .MuiDataGrid-row': {
            minHeight: '48px !important',
            borderBottom: '1px solid #e0e0e0 !important',
            '&:focus': {
                outline: 'none !important'
            },
            '&:focus-within': {
                outline: 'none !important'
            }
        },
        '& .MuiDataGrid-cellContent': {
            fontSize: '0.875rem'
        },
        '& .MuiDataGrid-columnHeader': {
            backgroundColor: '#f5f5f5',
            fontSize: '1rem',
            fontWeight: 600,
            outline: 'none !important',
            '&:focus': {
                outline: 'none !important'
            },
            '&:focus-within': {
                outline: 'none !important'
            }
        },
        '& .MuiDataGrid-columnHeaderTitle': {
            fontSize: '1rem',
            fontWeight: 600,
            outline: 'none !important',
            '&:focus': {
                outline: 'none !important'
            }
        },
        '& .MuiDataGrid-columnHeaderTitleContainer': {
            outline: 'none !important',
            '&:focus': {
                outline: 'none !important'
            },
            '&:focus-within': {
                outline: 'none !important'
            }
        }
    }

    const [data, params, loading, loadData] = useApiData(initdata, initparams, (params, setData) => {
        // Sanitize filters to remove empty/null/undefined/empty array values
        const sanitizedFilters = sanitizeFilters(params.filters || {})
        // Convert 0-based page (frontend) to 1-based page (backend)
        const apiParams = {
            ...params,
            ...sanitizedFilters,
            page: (params.page || 0) + 1  // Convert 0-based to 1-based
        }
        customerList(apiParams)
            .then((res) => {
                console.log(res);
                setData(res)
            })
            .catch((res) => {
                console.log('catch');
                console.log(res);
                if(res?.status_code === 401) {
                    signOut();
                }
            })
    }, false)

    useEffect(() => {
        return eventbus.on(EVENT_CUSTOMER_UPDATE_SUCCESS, () => {
            loadData(params)
        })
    }, [eventbus, params, loadData])

    return (
        <>
            <DataGridList
                rows={data.data}
                columns={!is_mobile ? columns : mobile_cols}
                getRowHeight={() => 'auto'}
                actions={!is_mobile ? <ListActions /> : <ListActionMenuItems />}
                loading={loading}
                sx={!is_mobile ? desktopGridSx : colheadsx}
                checkboxSelection={!is_mobile ? false : false}
                columnHeaderHeight={!is_mobile ? 56 : 0} 
                filter={(filters, setFilters) => (<CustomerListFilter filters={filters} setFilters={setFilters} />)}
                onFilter={(values) => {
                    params['filters'] = values
                    loadData(params)
                }}
                search={(data) => {
                    loadData({ ...params, query: data })
                }}
                rowCount={data.total}
                paginationMode="server"
                paginationModel={{ page: params.page, pageSize: params.limit }}
                onPaginationModelChange={(pagination) => {
                    loadData({ ...params, page: pagination.page, limit: pagination.pageSize })
                }}
                sortingMode="server"
                onSortModelChange={(sortModel) => {
                    if (sortModel.length > 0) {
                        loadData({ ...params, orderby: sortModel[0].field, sort: sortModel[0].sort })
                    } else {
                        loadData({ ...params, orderby: '', sort: '' })
                    }
                }}
                onInit={(pagination, sortModel, seach, filters) => {
                    var inparam = { query: seach, filters: filters }
                    if (pagination != undefined) {
                        inparam = { ...inparam, page: pagination.page, limit: pagination.pageSize }
                    }
                    if (sortModel != undefined && sortModel.length > 0) {
                        inparam = { ...inparam, orderby: sortModel[0].field, sort: sortModel[0].sort }
                    }

                    loadData({ ...params, ...inparam })
                }}
            />
        </>
    )
}

//add list page global actions
const ListActions = () => {
    const eventbus = useEventBusContext()
    const { checkPermission } = useAuth()
    return (<>
        {checkPermission('customer.create') ? <Button variant="contained" onClick={() => eventbus.fire(EVENT_CUSTOMER_ADD_INIT)} endIcon={<PlusCircleOutlined />}> Add Customer </Button> : null}
    </>)
}


//add list page global actions for mobile
const ListActionMenuItems = () => {
    const theme = useTheme();
    const eventbus = useEventBusContext()
    const { checkPermission } = useAuth()
    const can_create = checkPermission('customer.create');
    const menuitemsx = { display: 'flex', alignItems: 'center', minHeight: 'auto', p: '8px 16px', '& .anticon': { color: theme.palette.primary.main, mr: '10px' } };
    return (<>
        {can_create && <MenuItem sx={menuitemsx}
            onClick={(e) => {
                e.stopPropagation()
                eventbus.fire(EVENT_CUSTOMER_ADD_INIT)
            }} >
            <PlusCircleOutlined /> Add Customer
        </MenuItem>}
    </>)
}

/**
 * Get props details data for cells.
 */
const getCustomerPropsData = (props) => {
    const events = { 
        detail_init: EVENT_CUSTOMER_DETAIL_INIT, 
        update_init: EVENT_CUSTOMER_UPDATE_INIT, 
        delete_init: EVENT_CUSTOMER_DELETE_INIT,
    }

    const actions = {
        detail: { tooltip: 'View Details', menu: 'View Details', icon: <EyeOutlined />, event: events.detail_init },
        update: { tooltip: 'Edit Customer', menu: 'Edit', icon: <EditOutlined />, event: events.update_init },
        delete: { tooltip: 'Delete Customer', menu: 'Delete', icon: <DeleteOutlined />, event: events.delete_init },
    }
    const propdetails = { actions: actions, events: events }
    return propdetails;
}

// Mobile column configuration
const mobile_cols = [
    { field: 'name', headerName: 'Detail', flex: 1, renderCell: (props) => (<CellMobileDetails item={props.row} propsDetails={getCustomerPropsData()} />) }
]

const CellStatus = ({ item, type, onStatusChange }) => {
    const [loading, setLoading] = useState(false);
    const [currentStatus, setCurrentStatus] = useState(item.status);

    const handleStatusClick = async () => {
        if (loading) return;

        try {
            setLoading(true);
            const response = await customerToggleStatus(item.id);
            
            const newStatus = response?.data?.status ?? (currentStatus === 'active' ? 'inactive' : 'active');
            setCurrentStatus(newStatus);
            
            if (onStatusChange) {
                onStatusChange({ ...item, status: newStatus });
            }

        } catch (error) {
            console.error('Failed to update status:', error);
        } finally {
            setLoading(false);
        }
    };

    const isActive = currentStatus === 'active';
    const bgColor = isActive ? '#e2ffc8' : '#f9e3e1';
    const fgColor = isActive ? '#389E0D' : '#CF1322';
    const label = isActive ? 'Active' : 'Inactive';
    const icon = isActive ? <CheckCircleOutlined style={{ color: fgColor }} /> : <CloseCircleOutlined style={{ color: fgColor }} />;

    return (
        <Chip 
            label={label}
            size="medium" 
            icon={icon}
            onClick={handleStatusClick}
            disabled={loading}
            sx={{ 
                mt: '5px', 
                color: fgColor, 
                backgroundColor: bgColor,
                cursor: loading ? 'wait' : 'pointer',
                opacity: loading ? 0.6 : 1,
                fontSize: '16px',
                '&:hover': {
                    opacity: 0.8,
                    transform: 'scale(1.05)'
                },
                transition: 'all 0.2s ease'
            }} 
        />
    );
};

// Desktop column configuration
const columns = [
    { field: 'name', headerName: 'Name', flex: 1, minWidth: 80, renderCell: (props) => ( <CellRenderer type="name" item={props.row} propsDetails={getCustomerPropsData(props.row)} /> ) },
    { field: 'whatsapp_number', headerName: 'WhatsApp', flex: 1, minWidth: 100, renderCell: (props) => (<Typography variant="h5" sx={{color: '#464646', fontWeight: '400'}}>{formatPhoneNumber(props.row.whatsapp_number)}</Typography>)  },
    { field: 'address', headerName: 'Address', flex: 1, minWidth: 200, renderCell: (props) => (<CellRenderer type="text" item={props.row} field="address" />)  },
    { field: 'status', headerName: 'Status', flex: 1,minWidth: 100, maxWidth: 150, renderCell: (props) => (<CellStatus item={props.row} type="status" onStatusChange={() => {}} /> ) },    
    { field: 'action', headerName: 'Action', sortable: false, flex: 0.5, minWidth: 150, maxWidth: 150, renderCell: (props) => (<CellRenderer type="action" item={props.row} propsDetails={getCustomerPropsData(props.row)} />) }
]

export default CustomerList

