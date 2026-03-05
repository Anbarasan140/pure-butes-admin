import { PageHeader } from 'components/PageHeader'
import { SendWhatsAppForm } from './SendWhatsApp.List.Form'

/**
 * Send WhatsApp Update page base component
 * Matches Category module structure
 */
const SendWhatsAppList = () => {
    return (
        <>
            <PageHeader title="Send WhatsApp Update" breadcrumbs={[{ path: '#', label: 'Send WhatsApp Update' }]} />
            <SendWhatsAppForm />
        </>
    )
}

export default SendWhatsAppList
