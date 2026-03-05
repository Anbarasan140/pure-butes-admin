import { useState, useEffect, useRef } from 'react';
import { TextField, InputAdornment } from '@mui/material';

/**
 * WhatsApp Number Input Component with UAE (+971) prefix
 * 
 * Features:
 * - Fixed +971 prefix that cannot be deleted
 * - Auto-formats mobile number as user types (5X XXX XXXX)
 * - Stores value in format: +9715XXXXXXXX
 * - Only allows entry of mobile number part after prefix
 */
const WhatsAppNumberInput = ({ value, onChange, name, error, helperText, ...other }) => {
  const [displayValue, setDisplayValue] = useState('');
  const inputRef = useRef(null);

  /**
   * Format mobile part for display: 5X XXX XXXX
   */
  const formatMobilePart = (mobilePart) => {
    if (!mobilePart) return '';
    
    // Remove all formatting
    const cleaned = mobilePart.replace(/[\s\-\(\)]/g, '');
    
    // Format as: 5X XXX XXXX
    if (cleaned.length <= 2) {
      return cleaned;
    } else if (cleaned.length <= 5) {
      return `${cleaned.substring(0, 2)} ${cleaned.substring(2)}`;
    } else {
      return `${cleaned.substring(0, 2)} ${cleaned.substring(2, 5)} ${cleaned.substring(5, 9)}`;
    }
  };

  /**
   * Extract mobile part from full international number
   */
  const extractMobilePart = (fullNumber) => {
    if (!fullNumber) return '';
    
    // Remove all formatting
    const cleaned = fullNumber.replace(/[\s\-\(\)]/g, '');
    
    // Extract mobile part (9 digits after +971)
    if (cleaned.startsWith('+971')) {
      return cleaned.substring(4);
    } else if (cleaned.startsWith('971')) {
      return cleaned.substring(3);
    } else if (cleaned.startsWith('5') && cleaned.length === 9) {
      return cleaned;
    }
    
    // Return as is if it doesn't match expected patterns
    return cleaned;
  };

  // Initialize display value from prop
  useEffect(() => {
    const mobilePart = extractMobilePart(value);
    setDisplayValue(formatMobilePart(mobilePart));
  }, [value]);

  /**
   * Handle input change
   */
  const handleChange = (e) => {
    const inputValue = e.target.value;
    
    // Remove all formatting to get raw digits
    const cleaned = inputValue.replace(/[\s\-\(\)]/g, '');
    
    // Only allow digits and limit to 9 digits (UAE mobile length)
    const digitsOnly = cleaned.replace(/\D/g, '').substring(0, 9);
    
    // Format the mobile part for display
    const formatted = formatMobilePart(digitsOnly);
    setDisplayValue(formatted);
    
    // Store full number in international format: +9715XXXXXXXX
    const fullNumber = digitsOnly ? `+971${digitsOnly}` : '';
    
      // Call parent onChange with full international format
      // react-hook-form expects an event object with target.value
      if (onChange) {
        // Create a synthetic event to match react-hook-form's expected format
        const syntheticEvent = {
          target: {
            value: fullNumber,
            name: name || 'whatsapp_number',
          },
          type: 'change',
        };
        // Pass the event directly (react-hook-form will extract value from event.target.value)
        onChange(syntheticEvent);
      }
  };

  return (
    <TextField
      {...other}
      inputRef={inputRef}
      value={displayValue}
      onChange={handleChange}
      name={name}
      error={error}
      helperText={helperText}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start" sx={{ marginRight: 1 }}>
            <span style={{ 
              fontSize: '14px', 
              color: error ? '#d32f2f' : 'inherit',
              userSelect: 'none',
              pointerEvents: 'none',
            }}>
              +971
            </span>
          </InputAdornment>
        ),
      }}
      placeholder="5X XXX XXXX"
      inputProps={{
        maxLength: 13, // 5X XXX XXXX = 13 characters with spaces (e.g., "56 505 1125")
        inputMode: 'numeric',
        pattern: '[0-9 ]*',
      }}
    />
  );
};

export default WhatsAppNumberInput;

