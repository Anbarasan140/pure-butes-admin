import { TextField, Card, CardContent, Grid, Divider, Typography, FormControl, InputLabel, Select, MenuItem, Button, Alert, CircularProgress } from '@mui/material'
import { Send as SendIcon } from '@mui/icons-material'
import { ToggleButton, ToggleButtonGroup } from '@mui/material'

/**
 * Message Configuration Section
 * Matches Category module component structure
 */
export const SendWhatsAppMessageSection = ({
    messageTemplate,
    pdfType,
    pdfLayout,
    selectedProducts,
    sending,
    isValid,
    customerCount,
    onMessageTemplateChange,
    onPdfLayoutChange,
    onPdfTypeChange,
    onSend,
}) => {
    return (
        <>
            <Typography variant="h5" gutterBottom fontWeight="bold">
                Message Configuration
            </Typography>

            <TextField
                fullWidth
                label="Message Template"
                multiline
                rows={10}
                value={messageTemplate}
                onChange={(e) => onMessageTemplateChange(e.target.value)}
                sx={{ mb: 2 }}
            />

            <Card variant="outlined" sx={{ mb: 3, mt: 3 }}>
                <CardContent>
                    <Grid container spacing={3}>
                        <Grid item size={{ xs: 12 }}>
                            <Typography variant="h5" fontWeight="bold">
                                PDF Settings
                            </Typography>
                            <Divider sx={{ mt: 1 }} />
                        </Grid>

                        <Grid item size={{ sm: 6, xs: 12 }}>
                            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
                                PDF Source
                            </Typography>

                            <ToggleButtonGroup
                                value={pdfType}
                                exclusive
                                fullWidth
                                onChange={(e, newValue) => {
                                    if (newValue !== null && onPdfTypeChange) {
                                        onPdfTypeChange(newValue)
                                    }
                                }}
                            >
                                <ToggleButton value="regular">Regular PDF</ToggleButton>
                                <ToggleButton value="custom">Custom PDF</ToggleButton>
                            </ToggleButtonGroup>
                        </Grid>

                        {pdfType === 'regular' && (
                            <Grid item size={{ sm: 6, xs: 12 }}>
                                <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
                                    PDF Layout
                                </Typography>

                                <FormControl fullWidth>
                                    <InputLabel id="pdf-layout-label">Layout</InputLabel>
                                    <Select
                                        labelId="pdf-layout-label"
                                        value={pdfLayout}
                                        label="Layout"
                                        onChange={(e) => onPdfLayoutChange(e.target.value)}
                                        sx={{ p: '3px' }}
                                    >
                                        <MenuItem value="regular">Regular PDF</MenuItem>
                                        <MenuItem value="catalog">Catalog PDF</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                        )}
                    </Grid>
                </CardContent>
            </Card>

            <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={sending ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
                onClick={onSend}
                disabled={sending || !isValid}
                sx={{ mb: 2 }}
            >
                {sending
                    ? 'Sending...'
                    : `Send WhatsApp Update (${customerCount} customer${customerCount !== 1 ? 's' : ''}${pdfType === 'regular' ? `, ${selectedProducts.length} product${selectedProducts.length !== 1 ? 's' : ''}` : ', custom PDF'})`}
            </Button>

            {!isValid && (
                <Alert severity="info">
                    <Typography variant="h6">
                        {pdfType === 'regular'
                            ? 'Please select at least one customer and one product (daily or standard) to send the update.'
                            : 'Please select at least one customer and upload a PDF file to send the update.'}
                    </Typography>
                </Alert>
            )}

            <Alert severity="warning" sx={{ mt: 2 }}>
                <Typography variant="h6">
                    <strong>Note:</strong>
                    {pdfType === 'regular'
                        ? ' The PDF will be auto-generated with selected products only.'
                        : ' The uploaded custom PDF will be attached to the message.'}
                </Typography>
            </Alert>
        </>
    )
}

