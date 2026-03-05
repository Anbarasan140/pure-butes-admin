// Error formatting utilities

export const formatValidationErrors = (errors) => {
  return Object.entries(errors)
    .map(([field, messages]) => {
      const fieldName = field.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
      const messageList = Array.isArray(messages) ? messages : [messages];
      return `• ${fieldName}: ${messageList.join(', ')}`;
    })
    .join('\n');
};

export const getErrorMessage = (error, defaultMessage) => {
  if (error?.errors) {
    return formatValidationErrors(error.errors);
  }
  return error?.message || defaultMessage;
};




