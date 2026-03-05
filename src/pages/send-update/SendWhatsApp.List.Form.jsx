import { useEffect, useState } from 'react'

// material-ui
import { Alert, Paper, Grid } from '@mui/material'
import { useSnackbar } from 'notistack'

// project import
import { customerList } from 'models/customer'
import { whatsappApi } from 'models/whatsapp'
import { SendWhatsAppCustomerSection } from './list/SendWhatsApp.List.CustomerSection'
import { SendWhatsAppProductSection } from './list/SendWhatsApp.List.ProductSection'
import { SendWhatsAppMessageSection } from './list/SendWhatsApp.List.MessageSection'
import { SendWhatsAppPdfSection } from './list/SendWhatsApp.List.PdfSection'
import { whatsappGeneratePriceList, whatsappSendMessage } from '../../models/whatsapp'

/**
 * Send WhatsApp Update form component
 * Main container for form logic and state management
 * Matches Category module structure
 */
export const SendWhatsAppForm = () => {
    const { enqueueSnackbar } = useSnackbar()
    
    // State management
    const [sending, setSending] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(null)
    const [customers, setCustomers] = useState([])
    const [recipientType, setRecipientType] = useState('all')
    
    // Selected products
    const [selectedDailyProducts, setSelectedDailyProducts] = useState([])
    const [selectedStandardProducts, setSelectedStandardProducts] = useState([])
    
    // Selected customers
    const [selectedCustomers, setSelectedCustomers] = useState([])
    
    // Message template
    const [messageTemplate, setMessageTemplate] = useState(`Hello,

Here are today's updated prices for fresh groceries!

Check the attached PDF for all product details.

Thank you for your continued support!

Order your groceries online at: https://groceryapi.dealstvm.com`)
    
    // PDF type: 'regular' or 'custom'
    const [pdfType, setPdfType] = useState('regular')
    
    // PDF layout: 'regular' or 'catalog' (only used when pdfType is 'regular')
    const [pdfLayout, setPdfLayout] = useState('catalog')
    
    // Custom PDF file
    const [customPdfFile, setCustomPdfFile] = useState(null)

    // Load customers on mount
    useEffect(() => {
        loadCustomers()
    }, [])

    const loadCustomers = async () => {
        try {
            const response = await customerList({ limit: 100 })
            setCustomers(response.data || [])
        } catch (err) {
            setError(err.message || 'Failed to load customers')
            enqueueSnackbar(err.message || 'Failed to load customers', { variant: 'error' })
        }
    }

    // Combine all selected products
    const getAllSelectedProducts = () => {
        const all = [...selectedDailyProducts, ...selectedStandardProducts]
        // Remove duplicates based on ID
        return all.filter((product, index, self) =>
            index === self.findIndex((p) => p.id === product.id)
        )
    }

    const selectedProducts = getAllSelectedProducts()

    const handleGeneratePDF = async () => {
        try {
            setError(null)
            setSuccess(null)

            if (selectedProducts.length === 0) {
                setError('Please select at least one product to generate PDF')
                enqueueSnackbar('Please select at least one product to generate PDF', { variant: 'warning' })
                return
            }

            const productIds = selectedProducts.map((p) => p.id)
            const result = await whatsappGeneratePriceList(productIds, pdfLayout)
            
            if (result.pdf_url) {
                window.open(result.pdf_url, '_blank')
                setSuccess('PDF generated successfully!')
                enqueueSnackbar('PDF generated successfully!', { variant: 'success', autoHideDuration: 1500 })
            }
        } catch (err) {
            setError(err.message || 'Failed to generate PDF')
            enqueueSnackbar(err.message || 'Failed to generate PDF', { variant: 'error' })
        }
    }

    const handleSend = async () => {
        try {
            setSending(true)
            setError(null)
            setSuccess(null)

            // Validate customer selection based on recipient type
            if (recipientType === 'selected' && selectedCustomers.length === 0) {
                setError('Please select at least one customer')
                enqueueSnackbar('Please select at least one customer', { variant: 'warning' })
                setSending(false)
                return
            }

            // Validation based on PDF type
            if (pdfType === 'regular') {
                // Regular PDF: require at least one product
                if (selectedProducts.length === 0) {
                    setError('Please select at least one product (daily or standard) to generate PDF')
                    enqueueSnackbar('Please select at least one product (daily or standard) to generate PDF', { variant: 'warning' })
                    setSending(false)
                    return
                }
            } else {
                // Custom PDF: require PDF upload
                if (!customPdfFile) {
                    setError('Please upload a PDF file')
                    enqueueSnackbar('Please upload a PDF file', { variant: 'warning' })
                    setSending(false)
                    return
                }
            }

            let customerIds = null
            let sendToAll = false
            let customerCount = 0

            const activeCustomers = customers.filter((c) => c.active || c.status === 'active')

            if (recipientType === 'all') {
                sendToAll = true
                customerCount = customers.length
            } else if (recipientType === 'active') {
                customerIds = activeCustomers.map((c) => c.id)
                customerCount = customerIds.length
                // Ensure we have at least one customer
                if (customerIds.length === 0) {
                    setError('No active customers found')
                    enqueueSnackbar('No active customers found', { variant: 'warning' })
                    setSending(false)
                    return
                }
            } else {
                // selected
                customerIds = selectedCustomers.map((c) => c.id)
                customerCount = customerIds.length
            }

            // Build request payload
            const payload = new FormData()
            
            if (pdfType === 'regular') {
                // Regular PDF: include product IDs
                const productIds = selectedProducts.map((p) => p.id)
                const productTypes = []
                if (selectedDailyProducts.length > 0) productTypes.push('daily')
                if (selectedStandardProducts.length > 0) productTypes.push('standard')
                
                payload.append('product_ids', JSON.stringify(productIds))
                payload.append('product_types', JSON.stringify(productTypes))
                payload.append('include_pdf', '1') // Send as '1' for boolean true (FormData compatibility)
                payload.append('pdf_type', 'regular')
                payload.append('pdf_layout', pdfLayout)
            } else {
                // Custom PDF: upload the file
                payload.append('custom_pdf', customPdfFile)
                payload.append('include_pdf', '1') // Send as '1' for boolean true (FormData compatibility)
                payload.append('pdf_type', 'custom')
            }

            // Add message template
            payload.append('message_template', messageTemplate)

            if (sendToAll) {
                payload.append('send_to_all', '1') // Send as '1' for boolean true (FormData compatibility)
            } else {
                // Only send customer_ids if we have customers (already validated above)
                payload.append('customer_ids', JSON.stringify(customerIds))
            }

            await whatsappSendMessage(payload)

            const productCountText = pdfType === 'regular' 
                ? `with ${selectedProducts.length} product${selectedProducts.length !== 1 ? 's' : ''}`
                : 'with custom PDF'
            setSuccess(`WhatsApp update sent successfully to ${customerCount} customer(s) ${productCountText}!`)
            enqueueSnackbar(`WhatsApp update sent successfully to ${customerCount} customer(s) ${productCountText}!`, { variant: 'success', autoHideDuration: 2000 })
            
            // Reset selections after successful send
            setSelectedDailyProducts([])
            setSelectedStandardProducts([])
            setSelectedCustomers([])
            setRecipientType('all')
            setCustomPdfFile(null)
            setPdfType('regular')
        } catch (err) {
            setError(err.message || 'Failed to send WhatsApp update')
            enqueueSnackbar(err.message || 'Failed to send WhatsApp update', { variant: 'error' })
        } finally {
            setSending(false)
        }
    }

    // Calculate customer count for button display
    const getCustomerCount = () => {
        const activeCustomers = customers.filter((c) => c.active || c.status === 'active')
        if (recipientType === 'all') {
            return customers.length
        } else if (recipientType === 'active') {
            return activeCustomers.length
        } else {
            return selectedCustomers.length
        }
    }

    const activeCustomers = customers.filter((c) => c.active || c.status === 'active')
    
    // Validation logic based on PDF type
    const isValid = (() => {
        // Always require customers
        const hasCustomers = recipientType !== 'selected' || selectedCustomers.length > 0
        
        if (pdfType === 'regular') {
            // Regular PDF: require at least one product
            return hasCustomers && selectedProducts.length > 0
        } else {
            // Custom PDF: require PDF file upload
            return hasCustomers && customPdfFile !== null
        }
    })()

    const handlePdfTypeChange = (newValue) => {
        if (newValue !== null) {
            setPdfType(newValue)
            setError(null)

            if (newValue === 'custom') {
                setSelectedDailyProducts([])
                setSelectedStandardProducts([])
            } else {
                setCustomPdfFile(null)
            }
        }
    }

    const handleCustomPdfChange = (file) => {
        if (file) {
            if (file.type !== 'application/pdf') {
                setError('Please upload a PDF file only')
                enqueueSnackbar('Please upload a PDF file only', { variant: 'error' })
                return
            }
            setCustomPdfFile(file)
            setError(null)
        }
    }

    const handleRemoveProduct = (product) => {
        // Remove from appropriate list
        if (product.product_type === 'daily') {
            setSelectedDailyProducts((prev) =>
                prev.filter((p) => p.id !== product.id)
            )
        } else {
            setSelectedStandardProducts((prev) =>
                prev.filter((p) => p.id !== product.id)
            )
        }
    }

    return (
        <>
            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
                    {success}
                </Alert>
            )}

            <Paper sx={{ boxShadow: (theme) => theme.customShadows.soft }}>
                <Grid container spacing={3} sx={{ p: 3 }}>
                    <Grid item size={{ sm: 6, xs: 12 }}>
                        <SendWhatsAppCustomerSection
                            customers={customers}
                            activeCustomers={activeCustomers}
                            recipientType={recipientType}
                            selectedCustomers={selectedCustomers}
                            onRecipientTypeChange={setRecipientType}
                            onSelectedCustomersChange={setSelectedCustomers}
                        />

                        <SendWhatsAppPdfSection
                            pdfType={pdfType}
                            customPdfFile={customPdfFile}
                            onPdfTypeChange={handlePdfTypeChange}
                            onCustomPdfChange={handleCustomPdfChange}
                            onError={setError}
                            enqueueSnackbar={enqueueSnackbar}
                        />

                        <SendWhatsAppProductSection
                            pdfType={pdfType}
                            selectedDailyProducts={selectedDailyProducts}
                            selectedStandardProducts={selectedStandardProducts}
                            selectedProducts={selectedProducts}
                            onSelectedDailyProductsChange={setSelectedDailyProducts}
                            onSelectedStandardProductsChange={setSelectedStandardProducts}
                            onRemoveProduct={handleRemoveProduct}
                            onGeneratePDF={handleGeneratePDF}
                            customPdfFile={customPdfFile}
                        />
                    </Grid>

                    <Grid item size={{ sm: 6, xs: 12 }}>
                        <SendWhatsAppMessageSection
                            messageTemplate={messageTemplate}
                            pdfType={pdfType}
                            pdfLayout={pdfLayout}
                            selectedProducts={selectedProducts}
                            sending={sending}
                            isValid={isValid}
                            customerCount={getCustomerCount()}
                            onMessageTemplateChange={setMessageTemplate}
                            onPdfLayoutChange={setPdfLayout}
                            onPdfTypeChange={handlePdfTypeChange}
                            onSend={handleSend}
                        />
                    </Grid>
                </Grid>
            </Paper>
        </>
    )
}

