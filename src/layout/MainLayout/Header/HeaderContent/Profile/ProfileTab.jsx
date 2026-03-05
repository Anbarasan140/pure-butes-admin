import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import { List, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { EditOutlined, LogoutOutlined, UserOutlined } from '@ant-design/icons';

// projects
import { useAuthContext } from 'services/provider/AuthProvider';
import { useEventBusContext } from 'services/provider/EventBusProvider';
import { EVENT_USER_UPDATE_INIT, EVENT_USER_DETAIL_INIT } from 'models/events/user.event';
import { UserEditDialog } from 'pages/user/User.Edit';
import { UserDetailDialog } from 'pages/user/User.Detail.Quick';

// ==============================|| HEADER PROFILE - PROFILE TAB ||============================== //

const ProfileTab = ({ handleLogout, handleClose }) => {
  return (<>
    <ProfileTabList handleLogout={handleLogout} handleClose={handleClose}/>
    <UserEditDialog />
    <UserDetailDialog />
  </>)
}

const ProfileTabList = ({ handleLogout, handleClose }) => {
  const { user } = useAuthContext()  
  const eventbus = useEventBusContext()
  const [selectedIndex, setSelectedIndex] = useState(0);

  const handleViewProfile = (event, index) => { 
    setSelectedIndex(index)
    eventbus.fire(EVENT_USER_DETAIL_INIT, user.info)
  }

  const handleEditProfile = (event, index) => {
    setSelectedIndex(index)
    eventbus.fire(EVENT_USER_UPDATE_INIT, user.info.id)
  }

  return (
    <List component="nav" sx={{ p: 0, '& .MuiListItemIcon-root': { minWidth: 32 } }}>
      <ListItemButton selected={selectedIndex === 0} onClick={(event) => handleEditProfile(event, 0)}>
        <ListItemIcon>
          <EditOutlined />
        </ListItemIcon>
        <ListItemText primary="Edit Profile" />
      </ListItemButton>

      <ListItemButton selected={selectedIndex === 1} onClick={(event) => handleViewProfile(event, 1)}>
        <ListItemIcon>
          <UserOutlined />
        </ListItemIcon>
        <ListItemText primary="View Profile" />
      </ListItemButton>

      <ListItemButton selected={selectedIndex === 2} onClick={handleLogout}>
        <ListItemIcon>
          <LogoutOutlined />
        </ListItemIcon>
        <ListItemText primary="Logout" />
      </ListItemButton>
    </List>
  );
}

ProfileTab.propTypes = { 
  handleLogout: PropTypes.func,
  handleClose: PropTypes.func
};

export default ProfileTab