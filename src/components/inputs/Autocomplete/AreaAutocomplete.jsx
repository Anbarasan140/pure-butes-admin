import { useState, useEffect, useRef } from 'react';
import { Autocomplete, TextField, CircularProgress, Box, Typography } from '@mui/material';
import { addressesApi } from '../../../models/address';

const AreaAutocomplete = ({ value, onChange, error, helperText, disabled }) => {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const isUserTypingRef = useRef(false);
  const debounceTimeoutRef = useRef(null);

  // Initialize inputValue from value prop only on mount or when value changes externally
  useEffect(() => {
    // Only sync if value prop changed externally (not from user typing)
    // Use a small delay to allow isUserTypingRef to be reset after selection
    const timeoutId = setTimeout(() => {
      if (!isUserTypingRef.current && value !== inputValue) {
        setInputValue(value || '');
      }
    }, 100);
    
    return () => clearTimeout(timeoutId);
  }, [value]);

  // Debounced search when user types
  useEffect(() => {
    // Clear any existing timeout
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    // Don't search if input is too short (API requires min 3 characters)
    if (!inputValue || inputValue.trim().length < 3) {
      setOptions([]);
      return;
    }

    // Don't search if value matches inputValue (external change, not user typing)
    if (inputValue === value) {
      return;
    }

    // Set loading state
    setLoading(true);

    // Debounce the API call
    debounceTimeoutRef.current = setTimeout(async () => {
      try {
        const results = await addressesApi.searchUAE(inputValue);
        setHasSearched(true); // Mark that we've searched
        
        // Ensure results are properly formatted
        if (Array.isArray(results) && results.length > 0) {
          console.log('AreaAutocomplete: Setting options:', results.length, results);
          // Set options first, then ensure dropdown opens
          setOptions(results);
          // Use setTimeout to ensure state updates are batched and dropdown opens
          setTimeout(() => {
            setOpen(true);
          }, 0);
        } else {
          console.log('AreaAutocomplete: No results from API');
          setOptions([]);
          // Open dropdown to show "no options" message
          setTimeout(() => {
            setOpen(true);
          }, 0);
        }
      } catch (error) {
        console.error('Error searching UAE areas:', error);
        setHasSearched(true);
        setOptions([]);
      } finally {
        setLoading(false);
      }
    }, 500); // 500ms debounce

    // Cleanup function
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [inputValue, value]);

  // Load initial options when component opens (only if no input value)
  useEffect(() => {
    if (open && options.length === 0 && !loading && (!inputValue || inputValue.trim().length < 3)) {
      setLoading(true);
      addressesApi.searchUAE('Dubai')
        .then((results) => {
          if (Array.isArray(results) && results.length > 0) {
            setOptions(results);
          }
        })
        .catch((error) => {
          console.error('Error loading default areas:', error);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [open, options.length, loading, inputValue]);

  /**
   * Get the label for an option (for display in input when selected)
   * This is used when an option is selected and displayed in the input field
   */
  const getOptionLabel = (option) => {
    if (typeof option === 'string') {
      return option;
    }
    return option.full_address || option.area || '';
  };

  /**
   * Handle option selection
   */
  const handleChange = (event, newValue) => {
    isUserTypingRef.current = false;

    if (newValue === null) {
      onChange('');
      setInputValue('');
      setHasSearched(false);
    } else if (typeof newValue === 'string') {
      onChange(newValue);
      setInputValue(newValue);
    } else if (newValue?.area || newValue?.full_address) {
      const selectedValue = newValue.full_address || newValue.area || '';
      onChange(selectedValue);
      setInputValue(selectedValue);
    } else {
      onChange('');
      setInputValue('');
      setHasSearched(false);
    }

    setOpen(false);
  };

  /**
   * Handle input value changes (user typing)
   */
  const handleInputChange = (event, newInputValue, reason) => {
    if (reason === 'input') {
      isUserTypingRef.current = true;
      setInputValue(newInputValue);
      if (newInputValue.trim().length >= 3) {
        setOpen(true);
      }
    } else if (reason === 'reset') {
      isUserTypingRef.current = false;
      setInputValue(value || '');
    } else if (reason === 'clear') {
      isUserTypingRef.current = false;
      setInputValue('');
      setOptions([]);
      setHasSearched(false);
    }
  };

  /**
   * Format the selected value for display
   */
  const getSelectedValue = () => {
    if (!value) return null;
    
    // Check if value matches any option (can match area or full_address)
    const matchingOption = options.find(opt => {
      if (typeof opt === 'string') {
        return opt === value;
      }
      const optArea = opt.area || '';
      const optFullAddress = opt.full_address || '';
      return optArea === value || optFullAddress === value;
    });
    
    if (matchingOption) {
      return matchingOption;
    }
    
    return value;
  };

  /**
   * Render option with full address details on a single line
   */
  const renderOption = (props, option) => {
    if (typeof option === 'string') {
      return (
        <Box component="li" {...props}>
          <Typography variant="body2" noWrap>{option}</Typography>
        </Box>
      );
    }

    const { area, city, emirate, full_address, street, house_number, building, apartment, area_base } = option;
    
    const addressParts = [];
    
    if (house_number) addressParts.push(house_number);
    if (street) addressParts.push(street);
    if (building) addressParts.push(building);
    if (apartment) addressParts.push(`Apt ${apartment}`);
    
    const areaName = area_base || area;
    if (areaName) addressParts.push(areaName);
    
    if (city) addressParts.push(city);
    if (emirate) addressParts.push(emirate);
    
    const displayText = addressParts.length > 0 
      ? addressParts.join(', ')
      : (full_address || area || 'Unknown Area');
    
    return (
      <Box component="li" {...props}>
        <Typography 
          variant="body2" 
          noWrap
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            width: '100%'
          }}
        >
          {displayText}
        </Typography>
      </Box>
    );
  };

  return (
    <Autocomplete
      open={open}
      onOpen={() => setOpen(true)}
      onClose={(event, reason) => {
        if (reason === 'blur' || reason === 'escape') {
          setOpen(false);
        }
      }}
      freeSolo
      options={options}
      loading={loading}
      value={getSelectedValue()}
      onChange={handleChange}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      getOptionLabel={getOptionLabel}
      renderOption={renderOption}
      disabled={disabled}
      filterOptions={(options) => options}
      noOptionsText={
        loading 
          ? 'Loading areas...' 
          : hasSearched && inputValue.trim().length >= 3
          ? 'No areas match your search'
          : 'Start typing to search areas'
      }
      isOptionEqualToValue={(option, value) => {
        if (!option || !value) return false;
        
        if (typeof option === 'string' && typeof value === 'string') {
          return option === value;
        }
        if (typeof option === 'object' && typeof value === 'object') {
          const optArea = option.area || '';
          const optFullAddress = option.full_address || '';
          const valArea = value.area || '';
          const valFullAddress = value.full_address || '';
          // Match if area matches OR full_address matches
          return (optArea && optArea === valArea) || 
                 (optFullAddress && optFullAddress === valFullAddress) ||
                 (optArea && optArea === valFullAddress) ||
                 (optFullAddress && optFullAddress === valArea);
        }
        if (typeof option === 'object' && typeof value === 'string') {
          const optArea = option.area || '';
          const optFullAddress = option.full_address || '';
          // Match if value matches either area or full_address
          return optArea === value || optFullAddress === value;
        }
        if (typeof option === 'string' && typeof value === 'object') {
          const valArea = value.area || '';
          const valFullAddress = value.full_address || '';
          return option === valArea || option === valFullAddress;
        }
        return false;
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Area"
          placeholder="Start typing area name (e.g., Dubai Marina)"
          error={error}
          helperText={helperText}
          fullWidth
          margin="normal"
          required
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
    />
  );
};

export default AreaAutocomplete;
