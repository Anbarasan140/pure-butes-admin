import { useState, useEffect, useRef } from 'react';
import { Autocomplete, TextField, CircularProgress, Typography, Box } from '@mui/material';
import { customerList } from '../../../models/customer';

const CustomerAutocomplete = ({ value, onChange, error, helperText, multiple='false' }) => {
  const [inputValue, setInputValue] = useState('');
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const timerRef = useRef(null);

  const loadCustomers = async (searchQuery = '', keepOpen = false) => {
    try {
      setLoading(true);
      const params = {
        per_page: 100,
      };
      
      if (searchQuery && searchQuery.trim().length > 0) {
        params.search = searchQuery.trim();
      }
      
      const response = await customerList(params);
      // Handle paginated response structure
      const items = response?.data?.data ?? response?.data ?? response ?? [];
      setOptions(Array.isArray(items) ? items : []);
      
      // Keep dropdown open after search results return
      if (keepOpen) {
        setOpen(true);
      }
    } catch (err) {
      console.error('Error loading customers:', err);
      setOptions([]);
      // Keep dropdown open even on error
      if (keepOpen) {
        setOpen(true);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load customers when component mounts or dropdown opens
    loadCustomers();
  }, []);

  const handleInputChange = (event, newInputValue, reason) => {
    setInputValue(newInputValue);
    
    // Clear existing timer
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    
    // Keep dropdown open when user is typing
    if (reason === 'input' && open) {
      setOpen(true);
    }
    
    // Debounce API call
    timerRef.current = setTimeout(() => {
      loadCustomers(newInputValue, true); // Pass keepOpen flag
    }, 500);
  };

  const handleOpen = () => {
    setOpen(true);
    if (options.length === 0) {
      loadCustomers(inputValue, true);
    }
  };

  const handleClose = (event, reason) => {
    // Only close if user clicked outside, pressed escape, or removed a tag
    // Keep open when selecting options (for multiple selection)
    if (reason === 'blur' || reason === 'escape') {
      setOpen(false);
    }
  };

  // Determine if we should show "no options" message
  const hasNoOptions = options.length === 0 && inputValue.trim().length > 0 && !loading;

  return (
    <Autocomplete
      multiple={multiple}
      open={open}
      onOpen={handleOpen}
      onClose={handleClose}
      options={options}
      getOptionLabel={(option) => option.name || ''}
      filterOptions={(x) => x} // Disable client-side filtering, use server-side
      value={value}
      onChange={(event, newValue) => {
        if (onChange) {
          onChange(Array.isArray(newValue) ? newValue : []);
        }
        // Keep dropdown open after selection (for multiple selection)
        setOpen(true);
      }}
      onInputChange={handleInputChange}
      loading={loading}
      inputValue={inputValue}
      renderInput={(params) => (
        <TextField
          sx={{ m: 0, '& .MuiAutocomplete-inputRoot': { m: 0, pt: '5px', pb: '5px' }}}
          {...params}
          label="Customers"
          placeholder="Start typing to search customers..."
          error={error}
          helperText={helperText}
          fullWidth
          margin="normal"
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? <CircularProgress color="inherit" size={20} /> : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
      renderOption={(props, option) => (
        <Box component="li" {...props}>
          <Box>
            <Typography variant="body2" fontWeight={500}>
              {option.name}
            </Typography>
            {option.whatsapp_number && (
              <Typography variant="caption" color="text.secondary">
                {option.whatsapp_number}
              </Typography>
            )}
          </Box>
        </Box>
      )}
      noOptionsText={loading ? "Loading..." : (hasNoOptions ? "No customers found" : "Start typing to search...")}
    />
  );
};

export default CustomerAutocomplete;

