import * as yup from 'yup';

// Get valid country codes from environment variable
const getValidCountryCodes = () => {
  const envValue = import.meta.env.VITE_VALID_COUNTRY_CODES || '';
  return envValue.split(',').map(code => code.trim().toUpperCase()).filter(Boolean);
};

// Get phone number validation regex based on country codes
const getPhoneValidation = () => {
  const validCodes = getValidCountryCodes();
  const patterns = [];

  if (validCodes.includes('UAE')) {
    // UAE: +971 followed by 2,3,4,6,7,9 or 50,52,54,55,56,58, then 7 more digits
    patterns.push(/^\+971(2|3|4|6|7|9|50|52|54|55|56|58)\d{7}$/);
  }

  if (validCodes.includes('IN')) {
    // India: +91 followed by 6-9, then 9 more digits (total 10 digits)
    patterns.push(/^\+91[6-9]\d{9}$/);
  }

  // If no valid codes specified, default to UAE and India
  if (patterns.length === 0) {
    patterns.push(/^\+971(2|3|4|6|7|9|50|52|54|55|56|58)\d{7}$/);
    patterns.push(/^\+91[6-9]\d{9}$/);
  }

  return {
    patterns,
    message: getPhoneErrorMessage(validCodes),
  };
};

// Get error message based on valid country codes
const getPhoneErrorMessage = (validCodes) => {
  if (validCodes.length === 0) {
    return 'Must be valid UAE (+971XXXXXXXXX) or India (+91XXXXXXXXXX) number';
  }

  const messages = [];
  if (validCodes.includes('UAE')) {
    messages.push('UAE (+971XXXXXXXXX)');
  }
  if (validCodes.includes('IN')) {
    messages.push('India (+91XXXXXXXXXX)');
  }

  return `Must be valid ${messages.join(' or ')} number`;
};

const phoneValidation = getPhoneValidation();

export const customerFormSchema = yup.object({
  name: yup
    .string()
    .required('Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters')
    .matches(
      /^[a-zA-Z\s\-']+$/,
      'Please enter a valid name (2-100 characters, letters only)'
    ),
  whatsapp_number: yup
    .string()
    .required('WhatsApp number is required'),
  address: yup.string().optional(),
  area: yup
    .string()
    .required('Area is required')
    .min(2, 'Area must be at least 2 characters'),
  landmark: yup.string().optional().max(255, 'Landmark must not exceed 255 characters'),
  remarks: yup.string().optional(),
  active: yup.boolean(),
});

export const getCustomerFormDefaults = (customer) => {
  // For edit mode: prioritize area, but if area is empty and address exists, use address for area field
  const areaValue = customer?.area || (customer?.address ? customer.address : '');
  
  return {
    id: customer?.id || undefined,
    name: customer?.name || '',
    whatsapp_number: customer?.whatsapp_number || '',
    address: customer?.address || '',
    // Use area if available, otherwise fallback to address (for edit form initialization)
    area: areaValue,
    landmark: customer?.landmark || '',
    remarks: customer?.remarks || '',
    active: customer?.active ?? true,
  };
};

