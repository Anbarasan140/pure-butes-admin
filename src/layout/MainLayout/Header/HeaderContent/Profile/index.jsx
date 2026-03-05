import PropTypes from 'prop-types';
import { useRef, useState } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import {
    ButtonBase, CardContent, ClickAwayListener, Grid, Paper,
    IconButton, Popper, Stack, Tab, Tabs, Tooltip, Typography, Box
} from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';

// project import
import { LogoutOutlined, UserOutlined } from '@ant-design/icons';
import { useAuthContext } from 'services/provider/AuthProvider';
import MainCard from 'components/MainCard';
import Transitions from 'components/@extended/Transitions';
import StringAvatar from 'components/common/StringAvatar';
import ProfileTab from './ProfileTab';

// tab panel wrapper
function TabPanel({ children, value, index, ...other }) {
    return (
        <div role="tabpanel" hidden={value !== index} id={`profile-tabpanel-${index}`} aria-labelledby={`profile-tab-${index}`} {...other}>
            {value === index && children}
        </div>
    );
}

function a11yProps(index) {
    return {
        id: `profile-tab-${index}`,
        'aria-controls': `profile-tabpanel-${index}`
    };
}

// ==============================|| HEADER CONTENT - PROFILE ||============================== //

export default function Profile() {
    const theme = useTheme();
    const is_mobile = useMediaQuery('(max-width:991px)');
    const { user, signOut } = useAuthContext()

    const handleLogout = async () => {
        signOut()
    }

    const anchorRef = useRef(null);
    const [open, setOpen] = useState(false);
    const handleToggle = () => {
        setOpen((prevOpen) => !prevOpen);
    };

    const handleClose = (event) => {
        if (anchorRef.current && anchorRef.current.contains(event.target)) {
            return;
        }
        setOpen(false);
    };

    const [value, setValue] = useState(0);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleCloseProfile = () => {
        setOpen(false)
    }

    const iconBackColorOpen = 'grey.100';

    return (
        <Box sx={{ flexShrink: 0, ml: 0.75 }}>
            <ButtonBase
                sx={{
                    p: 0.25,
                    bgcolor: open ? iconBackColorOpen : 'transparent',
                    borderRadius: 1,
                    '&:hover': { bgcolor: 'secondary.lighter' },
                    '&:focus-visible': { outline: `2px solid ${theme.palette.secondary.dark}`, outlineOffset: 2 }
                }}
                aria-label="open profile"
                ref={anchorRef}
                aria-controls={open ? 'profile-grow' : undefined}
                aria-haspopup="true"
                onClick={handleToggle}
            >
                <Stack direction="row" spacing={1.25} alignItems="center" sx={{ p: 0.5 }}>
                    <StringAvatar text={user.info.name} size="small" sx={{ width: 32, height: 32 }} />
                    {!is_mobile && <Typography variant="subtitle1" sx={{ textTransform: 'capitalize' }}>{user.info.name}</Typography>}
                </Stack>
            </ButtonBase>
            <Popper
                placement="bottom-end"
                open={open}
                anchorEl={anchorRef.current}
                role={undefined}
                transition
                disablePortal
                popperOptions={{
                    modifiers: [
                        {
                            name: 'offset',
                            options: {
                                offset: [0, 9]
                            }
                        }
                    ]
                }}
            >
                {({ TransitionProps }) => (
                    <Transitions type="grow" position="top-right" in={open} {...TransitionProps}>
                        <Paper sx={{ boxShadow: theme.customShadows.z1, width: 290, minWidth: 240, maxWidth: { xs: 250, md: 290 } }}>
                            <ClickAwayListener onClickAway={handleClose}>
                                <MainCard elevation={0} border={false} content={false}>
                                    <CardContent sx={{ px: 2.5, pt: 3 }}>
                                        <Grid container justifyContent="space-between" alignItems="center">
                                            <Grid item>
                                                <Stack direction="row" spacing={1.25} alignItems="center">
                                                    <StringAvatar text={user.info.name} size="small" sx={{ width: 32, height: 32 }} />
                                                    <Stack>
                                                        <Typography variant="h6">{user.info.name}</Typography>
                                                        <Typography variant="body2" color="text.secondary"> {user.info.designation} </Typography>
                                                    </Stack>
                                                </Stack>
                                            </Grid>
                                            <Grid item>
                                                <Tooltip title="Logout">
                                                    <IconButton size="large" sx={{ color: 'text.primary' }} onClick={handleLogout}>
                                                        <LogoutOutlined />
                                                    </IconButton>
                                                </Tooltip>
                                            </Grid>
                                        </Grid>
                                    </CardContent>

                                    {open && (
                                        <>
                                            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                                                <Tabs variant="fullWidth" value={value} onChange={handleChange} aria-label="profile tabs">
                                                    <Tab
                                                        sx={{
                                                            display: 'flex',
                                                            flexDirection: 'row',
                                                            justifyContent: 'center',
                                                            alignItems: 'center',
                                                            textTransform: 'capitalize'
                                                        }}
                                                        icon={<UserOutlined style={{ marginBottom: 0, marginRight: '10px' }} />}
                                                        label="Profile"
                                                        {...a11yProps(0)}
                                                    />
                                                </Tabs>
                                            </Box>
                                            <TabPanel value={value} index={0} dir={theme.direction}>
                                                <ProfileTab handleLogout={handleLogout} handleClose={handleCloseProfile} />
                                            </TabPanel>
                                        </>
                                    )}
                                </MainCard>
                            </ClickAwayListener>
                        </Paper>
                    </Transitions>
                )}
            </Popper>
        </Box>
    );
}

TabPanel.propTypes = { 
    children: PropTypes.node, 
    value: PropTypes.number, 
    index: PropTypes.number, 
    other: PropTypes.any 
};
