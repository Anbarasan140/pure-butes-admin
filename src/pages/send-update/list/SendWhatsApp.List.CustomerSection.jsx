import { FormControl, InputLabel, Select, MenuItem, Typography } from '@mui/material'
import CustomerAutocomplete from '../../../components/inputs/Autocomplete/CustomerAutocomplete'

/**
 * Customer Selection Section
 * Matches Category module component structure
 */
export const SendWhatsAppCustomerSection = ({
    customers,
    activeCustomers,
    recipientType,
    selectedCustomers,
    onRecipientTypeChange,
    onSelectedCustomersChange,
}) => {
    return (
        <>
            <Typography variant="h5" gutterBottom fontWeight="bold">
                Customer Selection
            </Typography>
            <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Select Recipients</InputLabel>
                <Select
                    value={recipientType}
                    label="Select Recipients"
                    onChange={(e) => onRecipientTypeChange(e.target.value)}
                >
                    <MenuItem value="all">All Customers ({customers.length})</MenuItem>
                    <MenuItem value="active">Active Customers Only ({activeCustomers.length})</MenuItem>
                    <MenuItem value="selected">Select Individual Customers</MenuItem>
                </Select>
            </FormControl>
            {recipientType === 'selected' && (
                <CustomerAutocomplete
                    value={selectedCustomers}
                    onChange={onSelectedCustomersChange}
                    helperText={`${selectedCustomers.length} customer(s) selected`}
                    multiple={true}
                />
            )}
        </>
    )
}

