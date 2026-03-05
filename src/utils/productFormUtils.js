import * as yup from 'yup';

const variationSchema = yup.object({
  quantity: yup.number().min(0.01, 'Quantity must be greater than 0').required('Quantity is required'),
  unit: yup.string().oneOf(['gm', 'kg', 'ml', 'liter', 'piece', 'packet', 'dozen']).required('Unit is required'),
  price: yup.number().min(0, 'Price must be 0 or greater').required('Price is required'),
  stock_quantity: yup.number().integer().min(0, 'Stock quantity must be 0 or greater').required('Stock quantity is required'),
  sku: yup.string().nullable(),
  enabled: yup.boolean(),
});

export const productFormSchema = yup.object({
  name: yup.string().required('Name is required'),
  item_code: yup.string().required('Item code is required'),
  category_id: yup.number().nullable(),
  original_price: yup.number().min(0).required('Price is required'),
  discount_type: yup.string().oneOf(['none', 'percentage', 'fixed']).required(),
  discount_value: yup.number().nullable().when('discount_type', {
    is: (val) => val !== 'none',
    then: (schema) => schema.min(0).required('Discount value is required'),
  }),
  discount_start_date: yup.string().nullable(),
  discount_end_date: yup
    .string()
    .nullable()
    .when('discount_start_date', (start, schema) =>
      start ? schema.test('end-after-start', 'End date must be after start date', (end) => !end || end >= start) : schema
    ),
  stock_quantity: yup.number().min(0).required('Stock quantity is required'),
  stock_unit: yup.string().required('Stock unit is required'),
  enabled: yup.boolean(),
  product_type: yup.string().oneOf(['daily', 'standard']).required(),
  variations: yup
    .array()
    .of(variationSchema)
    .min(1, 'At least one variation is required')
    .required('Variations are required')
    .test('has-valid-variations', 'At least one variation is required', function(value) {
      return value && Array.isArray(value) && value.length > 0;
    }),
});


export const getProductFormDefaults = (product) => {
  let stockUnit = 'Kg';
  if (product?.stock_unit) {
    const unit = String(product.stock_unit).trim();
    const unitMap = {
      'kg': 'Kg',
      'Kg': 'Kg',
      'KG': 'Kg',
      'l': 'L',
      'L': 'L',
      'Liters': 'L',
      'liters': 'L',
      'pieces': 'Pieces',
      'Pieces': 'Pieces',
      'units': 'Units',
      'Units': 'Units',
    };
    stockUnit = unitMap[unit] || unit;
  }

  let variations = [];
  if (product?.variations && Array.isArray(product.variations) && product.variations.length > 0) {
    variations = product.variations.map((v) => ({
      quantity: v.quantity || 1,
      unit: v.unit || 'kg',
      price: v.price || 0,
      stock_quantity: v.stock_quantity || 0,
      sku: v.sku || null,
      enabled: v.enabled !== undefined ? v.enabled : true,
    }));
  } else if (product) {
    variations = [
      {
        quantity: 1,
        unit: 'kg',
        price: product?.original_price || 0,
        stock_quantity: product?.stock_quantity || 0,
        enabled: true,
      },
    ];
  } else {
    variations = [
      {
        quantity: 1,
        unit: 'kg',
        price: 0,
        stock_quantity: 0,
        enabled: true,
      },
    ];
  }

  const defaults = {
    id: product?.id || undefined,
    name: product?.name || '',
    item_code: product?.item_code || '',
    category_id: product?.category_id || undefined,
    original_price: product?.original_price || 0,
    discount_type: product?.discount_type || 'none',
    discount_value: product?.discount_value || undefined,
    discount_start_date: product?.discount_start_date || null,
    discount_end_date: product?.discount_end_date || null,
    stock_quantity: product?.stock_quantity || 0,
    stock_unit: stockUnit,
    enabled: product?.enabled ?? true,
    product_type: product?.product_type || 'standard',
    variations: variations,
    image: null,
    image_removed: false,
  };

  return defaults;
};

