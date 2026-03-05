import { Box, Button } from '@mui/material'
import { Refresh as RefreshIcon } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'

/**
 * Price History toolbar component
 * Contains action buttons (refresh, reset, back to dashboard)
 */
export const PriceHistoryToolbar = ({ onReset }) => {
    const navigate = useNavigate()

    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2,
            }}
        >
            <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={onReset}
            >
                Reset Filters
            </Button>
            <Button
                variant="outlined"
                color="secondary"
                onClick={() => navigate('/dashboard')}
            >
                Back to Dashboard
            </Button>
        </Box>
    )
}

