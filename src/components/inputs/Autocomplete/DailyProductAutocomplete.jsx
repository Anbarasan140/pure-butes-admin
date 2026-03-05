import { useState, useEffect, useRef } from 'react';
import { Autocomplete, TextField, CircularProgress, Typography, Box, Button, Chip } from '@mui/material';
import { productList } from '../../../models/product';

const DailyProductAutocomplete = ({ value, onChange, error, helperText }) => {
  const [inputValue, setInputValue] = useState('');
  const [options, setOptions] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const timerRef = useRef(null);
  
  const SELECT_ALL_OPTION = { id: '__SELECT_ALL_DAILY__', name: 'All Daily Products', isSelectAll: true };

  const loadProducts = async (searchQuery = '', keepOpen = false) => {
    try {
      setLoading(true);
      const params = {
        enabled: 1,
        product_type: 'daily',
        per_page: 100,
      };
      
      if (searchQuery && searchQuery.trim().length > 0) {
        params.search = searchQuery.trim();
      }
      
      const response = await productList(params);
      // Handle paginated response structure: { data: [...], meta: {...} }
      let productsArray = [];
      if (response?.data) {
        productsArray = Array.isArray(response.data) ? response.data : [];
      } else if (Array.isArray(response)) {
        productsArray = response;
      }
      
      console.log('Daily products loaded:', productsArray.length); // Debug log
      
      // Store all products for select all functionality (only when no search query)
      if (!searchQuery || searchQuery.trim().length === 0) {
        setAllProducts(productsArray);
      }
      
      // Add "Select All" option at the beginning, then all products
      const optionsWithSelectAll = [SELECT_ALL_OPTION, ...productsArray];
      setOptions(optionsWithSelectAll);
      
      // Keep dropdown open after search results return
      if (keepOpen) {
        setOpen(true);
      }
    } catch (err) {
      console.error('Error loading daily products:', err);
      setOptions([SELECT_ALL_OPTION]);
      // Keep dropdown open even on error
      if (keepOpen) {
        setOpen(true);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load products when component mounts
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      loadProducts(newInputValue, true); // Pass keepOpen flag
    }, 500);
  };

  const handleOpen = () => {
    setOpen(true);
    if (options.length === 0 || (options.length === 1 && options[0].isSelectAll)) {
      loadProducts(inputValue, true);
    }
  };

  const handleClose = (event, reason) => {
    // Only close if user clicked outside, pressed escape, or removed a tag
    // Keep open when selecting options (for multiple selection)
    if (reason === 'blur' || reason === 'escape') {
      setOpen(false);
    }
  };

  // Filter out already selected products from dropdown options
  const availableOptions = options.filter((option) => {
    // Keep the "Select All" option always visible
    if (option.isSelectAll) {
      return true;
    }
    // Hide products that are already selected
    const selectedIds = Array.isArray(value) ? value.map((item) => item?.id) : [];
    return !selectedIds.includes(option.id);
  });

  // Determine if we should show "no options" message
  // If searching and only "Select All" option exists, show no results
  const actualOptions = availableOptions.filter(opt => !opt.isSelectAll);
  const hasNoOptions = actualOptions.length === 0 && inputValue.trim().length > 0;

  // Check if all products are selected
  const allSelected = allProducts.length > 0 && value.length > 0 && value.length === allProducts.length;

  return (
    <Autocomplete
      multiple
      open={open}
      onOpen={handleOpen}
      onClose={handleClose}
      options={availableOptions}
      getOptionLabel={(option) => option.name || ''}
      filterOptions={(x) => x} // Disable client-side filtering, use server-side
      value={Array.isArray(value) ? value : []}
      renderTags={(value, getTagProps) => {
        // If all products are selected, show only one tag
        if (allSelected) {
          return (
            <Chip
              label={`All Daily Products (${value.length})`}
              size="small"
              {...getTagProps({ index: 0 })}
              onDelete={() => {
                // Clear all selections
                if (onChange) {
                  onChange([]);
                }
              }}
            />
          );
        }
        // Otherwise, show individual chips (limit to 3 visible, then show count)
        const maxVisible = 3;
        if (value.length > maxVisible) {
          return (
            <>
              {value.slice(0, maxVisible).map((option, index) => (
                <Chip
                  key={option.id}
                  label={option.name}
                  size="small"
                  {...getTagProps({ index })}
                />
              ))}
              <Chip
                label={`+${value.length - maxVisible} more`}
                size="small"
                {...getTagProps({ index: maxVisible })}
              />
            </>
          );
        }
        // Show all tags if 3 or fewer
        return value.map((option, index) => (
          <Chip
            key={option.id}
            label={option.name}
            size="small"
            {...getTagProps({ index })}
          />
        ));
      }}
      onChange={(event, newValue) => {
        if (onChange) {
          const selectAllOption = newValue.find(item => item.isSelectAll);
          if (selectAllOption) {
            // If "Select All" is selected, select all products (excluding the select all option)
            const allProductsSelected = allProducts.length > 0 ? allProducts : options.filter(opt => !opt.isSelectAll);
            onChange(Array.isArray(allProductsSelected) ? allProductsSelected : []);
          } else {
            // Normal selection - filter out the select all option if it exists
            const filteredValue = newValue.filter(item => !item.isSelectAll);
            onChange(Array.isArray(filteredValue) ? filteredValue : []);
          }
        }
        // Keep dropdown open after selection (for multiple selection)
        setOpen(true);
      }}
      onInputChange={handleInputChange}
      loading={loading}
      inputValue={inputValue}
      renderInput={(params) => (
        <TextField
          {...params}
          size="normal"
          label="Daily Products"
          placeholder="Start typing to search daily products..."
          error={error}
          helperText={helperText}
          fullWidth
          margin="normal"
          sx={{
            marginTop: 1,
            '& .MuiInputBase-input': { textAlign: 'center', boxSizing: 'border-box'

            },
            '& .MuiInputBase-input::placeholder': {
              textAlign: 'center',
            },
          }}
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
      renderOption={(props, option) => {
        if (option.isSelectAll) {
          return (
            <Box component="li" {...props} sx={{ fontWeight: 'bold', backgroundColor: 'action.hover' }}>
              <Typography variant="body2" fontWeight={600}>
                {option.name}
              </Typography>
            </Box>
          );
        }
        return (
          <Box component="li" {...props}>
            <Box>
              <Typography variant="body2" fontWeight={500}>
                {option.name}
              </Typography>
              {option.item_code && (
                <Typography variant="caption" color="text.secondary">
                  Code: {option.item_code}
                </Typography>
              )}
            </Box>
          </Box>
        );
      }}
      isOptionEqualToValue={(option, value) => {
        if (option.isSelectAll || value.isSelectAll) {
          return false; // Never match select all option with selected values
        }
        return option.id === value.id;
      }}
      noOptionsText={loading ? "Loading..." : (hasNoOptions && inputValue.trim().length > 0 ? "No daily products found" : "Start typing to search...")}
      ListboxProps={{
        sx: {
          maxHeight: 300,
          overflow: 'auto',
        },
      }}
    />
  );
};

export default DailyProductAutocomplete;

