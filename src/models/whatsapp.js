import { fetchPost } from '../services/Apiservice'

/**
 * Generate price list PDF through API
 */
export const whatsappGeneratePriceList = (productIds = [], pdfLayout = 'regular') => {
    return fetchPost('/whatsapp/generate-price-list', {
        product_ids: productIds,
        pdf_layout: pdfLayout
    })
        .then((res) => {
            return res.data
        })
        .catch((res) => {
            throw res
        })
}

/**
 * Send WhatsApp message through API
 */
export const whatsappSendMessage = (data) => {
    return fetchPost('/whatsapp/send-message', data)
        .then((res) => {
            return res.data
        })
        .catch((res) => {
            throw res
        })
}

/**
 * Send test WhatsApp message through API
 */
export const whatsappSendTestMessage = (customerId) => {
    return fetchPost(`/whatsapp/test-message/${customerId}`)
        .then((res) => {
            return res.data
        })
        .catch((res) => {
            throw res
        })
}

/**
 * Validate phone number through API
 */
export const whatsappValidateNumber = (phoneNumber) => {
    return fetchPost('/whatsapp/validate-number', {
        phone_number: phoneNumber
    })
        .then((res) => {
            return res.data
        })
        .catch((res) => {
            throw res
        })
}

/**
 * Send product update through WhatsApp API
 */
export const whatsappSendProductUpdate = (data) => {
    return fetchPost('/whatsapp/send-product-update', data)
        .then((res) => {
            return res.data
        })
        .catch((res) => {
            throw res
        })
}

// Backward compatibility export
export const whatsappApi = {
    generatePriceList: whatsappGeneratePriceList,
    sendMessage: whatsappSendMessage,
    sendTestMessage: whatsappSendTestMessage,
    validateNumber: whatsappValidateNumber,
    sendProductUpdate: whatsappSendProductUpdate,
}
