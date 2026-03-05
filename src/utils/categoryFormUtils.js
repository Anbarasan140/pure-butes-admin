import * as yup from 'yup';

export const categoryFormSchema = yup.object({
  name: yup.string().required('Name is required'),
  description: yup.string(),
  is_active: yup.boolean(),
  parent_id: yup.number().nullable(),
});

export const getCategoryFormDefaults = (category) => ({
  id: category?.id || undefined,
  name: category?.name || '',
  description: category?.description || '',
  is_active: category?.is_active ?? true,
  parent_id: category?.parent_id || undefined,
  image: null,
});

