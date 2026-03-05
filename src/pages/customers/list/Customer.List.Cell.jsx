import { Typography, Stack, Box } from '@mui/material'
import CellRenderer from 'components/list/CellRenderer';
import { formatPhoneNumber } from 'utils/helpers';

export const CellMobileDetails = ({ item, propsDetails }) => {
    const labelsx = { mr: '5px', fontWeight: 'bold', fontSize: '0.875rem' }

    return (
        <Stack direction='row' sx={{ p: '8px!important', width: '100%', py: '8px!important' }}>
            <Stack direction='column' sx={{ width: '90%' }}>
                <Stack direction='row'>
                    <Typography variant="body" sx={labelsx}>{`Name: `}</Typography>
                    <CellRenderer type="name" item={item} events={propsDetails?.events} />
                </Stack>
                <Box>
                    <Typography variant="body" sx={labelsx}>{`WhatsApp: `}</Typography>
                    <Typography variant="body">{formatPhoneNumber(item.whatsapp_number)}</Typography>
                </Box>
                <Box>
                    <Typography variant="body" sx={labelsx}>{`Status: `}</Typography>
                    <Typography variant="body" sx={{ ...labelsx, color: item.status === 'active' ? 'green' : 'red' }} >{item.status === 'active' ? 'Active' : 'Inactive'}</Typography>
                </Box>
            </Stack>
            <Box sx={{ width: '10%' }}>
                <CellRenderer type="action" item={item} propsDetails={propsDetails} />
            </Box>
        </Stack>
    )
}

