import { useEffect, useState } from 'react'

// material-ui
import { Button, Chip, MenuItem, Box, Typography, Stack } from '@mui/material'
import { Image as ImageIcon } from '@mui/icons-material'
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
import { productList, productToggleStatus } from 'models/product';
import { EVENT_PRODUCT_ADD_INIT, EVENT_PRODUCT_DELETE_INIT, EVENT_PRODUCT_DETAIL_INIT, EVENT_PRODUCT_UPDATE_INIT, EVENT_PRODUCT_UPDATE_SUCCESS } from 'models/events/product.event';
import { CellMobileDetails } from './list/Product.List.Cell';
import { ProductAddDialog } from './Product.Create';
import { ProductEditDialog } from './Product.Update';
import { ProductDetailDialog } from './Product.Detail.Quick';
import { ProductDeleteDialog } from './Product.Delete';
import { ProductListFilter } from './list/Product.List.Filter';
import { ProductListQuickFilters } from './list/Product.List.QuickFilters';
import DataGridList from '../../components/data-grid/DataGridList';
import { getImageUrl, sanitizeFilters } from 'utils/helpers';
import { getCurrencyData } from '../../utils/helpers';
import DirhamIcon from '../../assets/images/dirham-symbol.png'
import DirhamIconColor from '../../assets/images/Dirham-Symbol-color.png'
/**
 * List product page base component
 */
const ProductList = () => {
    const permissionsKeys = getPermissionKeys('product');
    return (<>
        <PageHeader title="Products" breadcrumbs={[{ path: '#', label: 'Products' }]} />
        <ProductListTable permissionsKeys={permissionsKeys} />
        {permissionsKeys.can_create ? <ProductAddDialog /> : null}
        {permissionsKeys.can_update ? <ProductEditDialog /> : null}
        {permissionsKeys.can_view ? <ProductDetailDialog /> : null}
        {permissionsKeys.can_delete ? <ProductDeleteDialog /> : null}
    </>)
}

/**
 * List all product in data grid
 */
const ProductListTable = ({ permissionsKeys }) => {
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

    const [quickFilters, setQuickFilters] = useState([])

    const [data, params, loading, loadData] = useApiData(initdata, initparams, (params, setData) => {
        // Sanitize filters to remove empty/null/undefined/empty array values
        const sanitizedFilters = sanitizeFilters(params.filters || {})
        // Convert 0-based page (frontend) to 1-based page (backend)
        const apiParams = {
            ...params,
            ...sanitizedFilters,
            page: (params.page || 0) + 1  // Convert 0-based to 1-based
        }
        productList(apiParams)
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
        return eventbus.on(EVENT_PRODUCT_UPDATE_SUCCESS, () => {
            loadData(params)
        })
    }, [eventbus, params, loadData])

    const handleQuickFilterChange = (newFilters) => {
        setQuickFilters(newFilters)
        // Start with existing offcanvas filters (exclude quick filter fields)
        const allFilters = { ...params.filters }
        
        // Quick filter fields that should be managed
        const quickFilterFields = ['category_id', 'stock_status']
        
        // Remove all quick filter fields first (they will be re-added if present in newFilters)
        quickFilterFields.forEach((field) => {
            delete allFilters[field]
        })
        
        // Add back only quick filters with non-empty values
        newFilters.forEach((filter) => {
            // Only add filter if value is not empty/null/undefined
            if (filter.value !== null && filter.value !== undefined && filter.value !== '') {
                allFilters[filter.field] = filter.value
            }
        })
        
        loadData({ ...params, filters: allFilters })
    }

    const handleOffcanvasFilterChange = (offcanvasFilterParams) => {
        // offcanvasFilterParams is already in params format (from dataToParam in DataGridList)
        // Merge with quick filters - only include filters with non-empty values
        const quickFilterParams = {}
        quickFilters.forEach((filter) => {
            // Only add filter if value is not empty/null/undefined
            if (filter.value !== null && filter.value !== undefined && filter.value !== '') {
                quickFilterParams[filter.field] = filter.value
            }
        })
        const allFilters = { ...quickFilterParams, ...offcanvasFilterParams }
        
        // Handle has_discount filter - convert string 'true'/'false' to boolean
        if (allFilters.has_discount !== undefined) {
            allFilters.has_discount = allFilters.has_discount === 'true' || allFilters.has_discount === true
        }
        
        // Handle order_by filter - update sort parameters
        let updatedParams = { ...params, filters: allFilters }
        if (allFilters.order_by) {
            updatedParams.orderby = allFilters.order_by
            updatedParams.sort = 'asc' // Default to ascending, can be changed later
            delete allFilters.order_by
            updatedParams.filters = allFilters
        }
        
        loadData(updatedParams)
    }

    return (
        <>
            <DataGridList
                rows={data.data}
                columns={!is_mobile ? columns : mobile_cols}
                getRowHeight={() => 'auto'}
                actions={!is_mobile ? <ListActions /> : <ListActionMenuItems />}
                loading={loading}
                filterkey='productlist'       
                sx={!is_mobile ? desktopGridSx : colheadsx}
                checkboxSelection={!is_mobile ? false : false}
                columnHeaderHeight={!is_mobile ? 56 : 0}
                leading={<ProductListQuickFilters filters={quickFilters} onFilterChange={handleQuickFilterChange} />}
                filter={(offcanvasFilters, setOffcanvasFilters) => (<ProductListFilter filters={offcanvasFilters} setFilters={setOffcanvasFilters} />)}
                onFilter={handleOffcanvasFilterChange}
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
        {checkPermission('product.create') ? <Button variant="contained" onClick={() => eventbus.fire(EVENT_PRODUCT_ADD_INIT)} endIcon={<PlusCircleOutlined />}> Add Product </Button> : null}
    </>)
}


//add list page global actions for mobile
const ListActionMenuItems = () => {
    const theme = useTheme();
    const eventbus = useEventBusContext()
    const { checkPermission } = useAuth()
    const can_create = checkPermission('product.create');
    const menuitemsx = { display: 'flex', alignItems: 'center', minHeight: 'auto', p: '8px 16px', '& .anticon': { color: theme.palette.primary.main, mr: '10px' } };
    return (<>
        {can_create && <MenuItem sx={menuitemsx}
            onClick={(e) => {
                e.stopPropagation()
                eventbus.fire(EVENT_PRODUCT_ADD_INIT)
            }} >
            <PlusCircleOutlined /> Add Product
        </MenuItem>}
    </>)
}

/**
 * Get props details data for cells.
 */
const getProductPropsData = (props) => {
    const events = { 
        detail_init: EVENT_PRODUCT_DETAIL_INIT, 
        update_init: EVENT_PRODUCT_UPDATE_INIT, 
        delete_init: EVENT_PRODUCT_DELETE_INIT,
    }

    const actions = {
        detail: { tooltip: 'View Details', menu: 'View Details', icon: <EyeOutlined />, event: events.detail_init },
        update: { tooltip: 'Edit Product', menu: 'Edit', icon: <EditOutlined />, event: events.update_init },
        delete: { tooltip: 'Delete Product', menu: 'Delete', icon: <DeleteOutlined />, event: events.delete_init },
    }
    const propdetails = { actions: actions, events: events }
    return propdetails;
}

// Mobile column configuration
const mobile_cols = [
    { field: 'name', headerName: 'Detail', flex: 1, renderCell: (props) => (<CellMobileDetails item={props.row} propsDetails={getProductPropsData()} />) }
]

const CellStatus = ({ item, type, onStatusChange }) => {
    const [loading, setLoading] = useState(false);
    const [currentStatus, setCurrentStatus] = useState(item.status);

    const handleStatusClick = async () => {
        if (loading) return;

        try {
            setLoading(true);
            const response = await productToggleStatus(item.id);
            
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

const ImageCell = ({ imageUrl, alt, size = 50, fallbackIcon: FallbackIcon = ImageIcon }) => {
    const [imageError, setImageError] = useState(false);

    const handleImageError = () => {
        setImageError(true);
    };

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', py: 1 }}>
            {imageUrl && !imageError ? (
                <Box
                    component="img" src={getImageUrl(imageUrl)} alt={alt || 'Image'}
                    sx={{ width: size, height: size, objectFit: 'cover', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}
                    onError={handleImageError}
                />
            ) : (
                <Box sx={{display: 'flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, borderRadius: 1, bgcolor: 'grey.100', color: 'text.secondary' }}>
                    <FallbackIcon fontSize="small" />
                </Box>
            )}
        </Box>
    );
};

const StockCell = ({ quantity, unit, size = 50 }) => {
  const displayValue =
    quantity != null
      ? `${quantity} ${unit || ''}`
      : '-';

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'start',
        width: '100%',
        height: '100%',
        py: 1
      }}
    >
      <Box
        sx={{
          minWidth: size,
          px: 1.5,
          py: 0.5,
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'grey.50',
          textAlign: 'center'
        }}
      >
        <Typography variant="h6" fontWeight={500}>
          {displayValue}
        </Typography>
      </Box>
    </Box>
  );
};

const CurrencyWithIcon = ({ amount, color = false, ...props }) => {
        const currencyData = getCurrencyData(amount);
        
        return (
            <Stack direction="row" spacing={0.5} alignItems="center" sx={{justifyContent: 'end'}} {...props}>
                <span style={{paddingRight: '1px', color: color ?? '#749633'}}>₹</span>
                <span>{currencyData.amount}</span>
            </Stack>
        );
    };

    const PriceColumn = ({ item }) => {
        const sellingPrice = item.selling_price;
        const regularPrice = item.regular_price;
        const hasDiscount = item.has_discount;

        return hasDiscount ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'baseline', gap: 0.5 }}>
                <Typography
                    variant="body2"
                    sx={{ 
                        textDecoration: 'line-through', 
                        color: 'text.secondary',
                        fontSize: '0.875rem'
                    }}
                >
                    <CurrencyWithIcon amount={regularPrice} />
                </Typography>

                <Typography 
                    variant="body1" 
                    sx={{ 
                        fontWeight: 600,
                        color: 'success.main',
                        fontSize: '1rem'
                    }}
                >
                    <CurrencyWithIcon amount={sellingPrice} color={true} />
                </Typography>
            </Box>
        ) : (
            <Typography variant="body1" sx={{ fontSize: '1rem' }}>
                <CurrencyWithIcon amount={sellingPrice} />
            </Typography>
        );
    };

// Desktop column configuration
const columns = [
    { field: 'image', headerName: 'Image', flex: .5, minWidth: 100, maxWidth: 200, sortable: false, renderCell: (props) => ( <ImageCell imageUrl={props.row.image_url} alt={props.row.name} size={50} /> )},
    { field: 'name', headerName: 'Name', flex: 1, minWidth: 80, renderCell: (props) => ( <CellRenderer type="name" item={props.row} propsDetails={getProductPropsData(props.row)} /> ) },
    // { field: 'item_code', headerName: 'Item Code', flex: 0.7, minWidth: 80, renderCell: (props) => (<CellRenderer type="text" item={props.row} field="item_code" />)  },
    { field: 'category', headerName: 'Category', flex: 0.8, minWidth: 100, renderCell: (props) => {
        const category = props.row.category
        const categoryName = category && typeof category === 'object' ? category.name : (category || props.row.category_id || '-')
        return (<Typography variant="h5" sx={{fontSize: '16px', fontWeight: '400'}}> {categoryName} </Typography> )
    } },
    { field: 'regular_price', headerName: 'Price', flex: 0.6, minWidth: 100, renderCell: (props) => <PriceColumn item={props.row} />  },
    // { field: 'stock_quantity', headerName: 'Stock', flex: 0.6, minWidth: 80, renderCell: (props) => (<StockCell quantity={props.row.stock_quantity} unit={props.row.stock_unit} />) },
    { field: 'status', headerName: 'Status', flex: 1, maxWidth: 120, renderCell: (props) => (<CellStatus item={props.row} type="status" onStatusChange={() => {}} /> ) },    
    { field: 'action', headerName: 'Action', sortable: false, flex: 0.5, minWidth: 150, maxWidth: 150, renderCell: (props) => (<CellRenderer type="action" item={props.row} propsDetails={getProductPropsData(props.row)} />) }
]

export default ProductList

