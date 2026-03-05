import { Typography, Box, Chip, Button } from '@mui/material'
import { Description as DescriptionIcon } from '@mui/icons-material'
import DailyProductAutocomplete from '../../../components/inputs/Autocomplete/DailyProductAutocomplete'
import StandardProductAutocomplete from '../../../components/inputs/Autocomplete/StandardProductAutocomplete'

/**
 * Product Selection Section
 * Matches Category module component structure
 */
export const SendWhatsAppProductSection = ({
    pdfType,
    selectedDailyProducts,
    selectedStandardProducts,
    selectedProducts,
    onSelectedDailyProductsChange,
    onSelectedStandardProductsChange,
    onRemoveProduct,
    onGeneratePDF,
    customPdfFile,
}) => {
    // Show product selection only for regular PDF type
    if (pdfType !== 'regular') {
        // Show custom PDF preview section instead
        return (
            <Box
                sx={{
                    border: '2px dashed',
                    borderColor: 'divider',
                    borderRadius: 2,
                    p: 3,
                    textAlign: 'center',
                    mb: 2,
                    mt: 2,
                }}
            >
                <DescriptionIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                <Typography variant="body2" color="text.secondary" mb={1}>
                    {customPdfFile
                        ? `Custom PDF: ${customPdfFile.name}`
                        : 'Upload a custom PDF file above'}
                </Typography>
                {customPdfFile && (
                    <Button
                        size="small"
                        onClick={() => {
                            const url = URL.createObjectURL(customPdfFile)
                            window.open(url, '_blank')
                        }}
                    >
                        Preview PDF
                    </Button>
                )}
            </Box>
        )
    }

    return (
        <>
            <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ mt: 3, mb: 0 }}>
                Daily Products
            </Typography>
            <DailyProductAutocomplete
                value={selectedDailyProducts}
                onChange={onSelectedDailyProductsChange}
                helperText={`${selectedDailyProducts.length} daily product(s) selected`}
            />

            <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ mt: 3, mb: 0 }}>
                Standard Products
            </Typography>
            <StandardProductAutocomplete
                value={selectedStandardProducts}
                onChange={onSelectedStandardProductsChange}
                helperText={`${selectedStandardProducts.length} standard product(s) selected`}
            />

            {selectedProducts.length > 0 && (
                <Box sx={{ mb: 2, mt: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                        Total Selected Products ({selectedProducts.length}):
                    </Typography>
                    <Box
                        sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 1,
                            maxHeight: 100,
                            overflowY: 'auto',
                            overflowX: 'hidden',
                            p: 1,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                        }}
                    >
                        {selectedProducts.map((product) => (
                            <Chip
                                key={product.id}
                                label={`${product.name} (${product.product_type})`}
                                size="small"
                                onDelete={() => onRemoveProduct(product)}
                            />
                        ))}
                    </Box>
                </Box>
            )}

            <Box
                sx={{
                    border: '2px dashed',
                    borderColor: 'divider',
                    borderRadius: 2,
                    p: 3,
                    textAlign: 'center',
                    mb: 2,
                    mt: 2,
                }}
            >
                <DescriptionIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                <Typography variant="body2" color="text.secondary" mb={1}>
                    PDF will be generated with selected products only
                </Typography>
                <Button
                    size="small"
                    onClick={onGeneratePDF}
                    disabled={selectedProducts.length === 0}
                >
                    Preview PDF
                </Button>
            </Box>
        </>
    )
}

