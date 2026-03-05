import { Typography, Box, Button } from '@mui/material'
import { Upload as UploadIcon } from '@mui/icons-material'

/**
 * PDF Upload Section (for custom PDF)
 * Matches Category module component structure
 */
export const SendWhatsAppPdfSection = ({
    pdfType,
    customPdfFile,
    onPdfTypeChange,
    onCustomPdfChange,
    onError,
    enqueueSnackbar,
}) => {

    if (pdfType !== 'custom') {
        return null
    }

    return (
        <>
            <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ mt: 3 }}>
                Custom PDF Upload
            </Typography>
            <Box sx={{ mb: 2 }}>
                <input
                    accept=".pdf"
                    style={{ display: 'none' }}
                    id="custom-pdf-upload"
                    type="file"
                    onChange={(e) => {
                        const file = e.target.files[0]
                        if (file) {
                            if (file.type !== 'application/pdf') {
                                if (onError) {
                                    onError('Please upload a PDF file only')
                                }
                                if (enqueueSnackbar) {
                                    enqueueSnackbar('Please upload a PDF file only', { variant: 'error' })
                                }
                                return
                            }
                            onCustomPdfChange(file)
                        }
                    }}
                />
                <label htmlFor="custom-pdf-upload">
                    <Button
                        variant="outlined"
                        component="span"
                        fullWidth
                        startIcon={<UploadIcon />}
                        sx={{ mb: 1 }}
                    >
                        Upload PDF File
                    </Button>
                </label>
                {customPdfFile && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Selected: {customPdfFile.name}
                    </Typography>
                )}
            </Box>
        </>
    )
}

