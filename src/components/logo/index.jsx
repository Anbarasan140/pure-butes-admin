import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import FeviIcon from '../../assets/images/pure_bites_favicon.png';


// material-ui
import ButtonBase from '@mui/material/ButtonBase';

// project imports
import Logo from './LogoMain';
import LogoIcon from './LogoIcon';
import { APP_DEFAULT_PATH } from 'config';

// ==============================|| MAIN LOGO ||============================== //

export default function LogoSection({ reverse, isIcon, sx, to }) {
  return (
    <ButtonBase disableRipple component={Link} to={to || APP_DEFAULT_PATH} sx={{sx, height: 'auto', p: 2}} aria-label="Logo">
      {isIcon ? <img src={FeviIcon} alt="Logo" width='40px' />  : <Logo reverse={reverse} />}
    </ButtonBase>
  );
}

LogoSection.propTypes = { reverse: PropTypes.bool, isIcon: PropTypes.bool, sx: PropTypes.any, to: PropTypes.any };
