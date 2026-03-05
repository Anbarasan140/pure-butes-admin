import PropTypes from 'prop-types'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

// material-ui
import { ListItemButton, ListItemIcon, ListItemText, Typography, Box, Collapse } from '@mui/material'
import { DownOutlined, UpOutlined } from '@ant-design/icons'

// project import
import NavItem from './NavItem'
import { activeItem } from 'store/reducers/menu'

// ==============================|| NAVIGATION - LIST ITEM ||============================== //
const findSelected = (item, openItem) => {
    if (openItem.findIndex((id) => id === item.id) > -1) {
        return true
    }
    var flg = false
    item.children?.forEach(element => {
        if (findSelected(element, openItem)) {
            flg = true
            return true
        }
    })
    return flg
}

const activateMenu = (item, pathname, ids = []) => {
    if (item.url && pathname.includes(item.url)) {
        ids.push(item.id)
    }
    item.children?.forEach(element => {
        ids = activateMenu(element, pathname, ids)
    })
    return ids
}

const NavCollapse = ({ item, level }) => {
    const { drawerOpen, openItem } = useSelector((state) => state.menu)
    const [open, setOpen] = useState(false)
    const dispatch = useDispatch()
    const { pathname } = useLocation()

    const isSelected = (() => {
        const ids = activateMenu(item, pathname)
        return ids.length > 0
    })()

    const navCollapse = item.children?.map((menuItem) => {
        switch (menuItem.type) {
            case 'collapse':
                return <NavCollapse key={menuItem.id} item={menuItem} level={level + 1} />
            case 'item':
                return <NavItem key={menuItem.id} item={menuItem} level={level + 1} />
            default:
                return (
                    <Typography key={menuItem.id} variant="h6" color="error" align="center">
                        Fix - Group Collapse or Items
                    </Typography>
                )
        }
    })

    const Icon = item.icon
    const itemIcon = item.icon ? <Icon style={{ fontSize: drawerOpen ? '1rem' : '1.25rem' }} /> : false

    // active menu item on page load
    useEffect(() => {
        const ids = activateMenu(item, pathname)
        if (ids.length > 0) {
            dispatch(activeItem({ openItem: ids }))
            setOpen(true)
        } else {
            setOpen(false)
        }
        // eslint-disable-next-line
    }, [pathname])

    const textColor = 'text.primary'
    const iconSelectedColor = 'primary.main'

    return (
        <Box sx={{
            position: 'relative',
            borderTop: open ? 1 : 0,
            borderBottom: open ? 1 : 0,
            bgcolor: open ? '#00000005' : 'transparent',
            borderColor: '#eeeeee'
        }}>
            <ListItemButton
                disabled={item.disabled}
                onClick={() => setOpen(!open)}
                selected={isSelected}
                sx={{
                    zIndex: 1201,
                    pl: drawerOpen ? `${level * 28}px` : 1.5,
                    py: !drawerOpen && level === 1 ? 1.25 : 1,
                    ...(drawerOpen && {
                        '&:hover': {
                            bgcolor: 'primary.lighter'
                        },
                        '&.Mui-selected': {
                            bgcolor: 'transparent',
                            color: iconSelectedColor,
                            '&:hover': {
                                color: iconSelectedColor,
                                bgcolor: 'primary.lighter'
                            }
                        }
                    }),
                    ...(!drawerOpen && {
                        '&:hover': {
                            bgcolor: 'transparent'
                        },
                        '&.Mui-selected': {
                            '&:hover': {
                                bgcolor: 'transparent'
                            },
                            bgcolor: 'transparent'
                        }
                    })
                }}
            >
                {itemIcon && (
                    <ListItemIcon
                        sx={{
                            minWidth: 28,
                            color: isSelected ? iconSelectedColor : textColor,
                            ...(!drawerOpen && {
                                borderRadius: 1.5,
                                width: 36,
                                height: 36,
                                alignItems: 'center',
                                justifyContent: 'center',
                                '&:hover': {
                                    bgcolor: 'secondary.lighter'
                                }
                            }),
                            ...(!drawerOpen &&
                                isSelected && {
                                bgcolor: 'primary.lighter',
                                '&:hover': {
                                    bgcolor: 'primary.lighter'
                                }
                            })
                        }}
                    >
                        {itemIcon}
                    </ListItemIcon>
                )}
                {(drawerOpen || (!drawerOpen && level !== 1)) && (
                    <ListItemText
                        primary={
                            <Typography variant="h6" sx={{ color: isSelected ? iconSelectedColor : textColor }}>
                                {item.title}
                            </Typography>
                        }
                    />
                )}

                {!open && <DownOutlined style={{ fontSize: 12, color: '#aaaaaa' }} />}
                {open && <UpOutlined style={{ fontSize: 12 }} />}

            </ListItemButton>
            <Collapse in={open}>{navCollapse}</Collapse>
        </Box>
    )
}

NavCollapse.propTypes = {
    item: PropTypes.object,
    level: PropTypes.number
}

export default NavCollapse