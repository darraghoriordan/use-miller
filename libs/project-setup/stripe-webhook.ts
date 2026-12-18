export function stripeWebhookUrl(backendBaseUrl: string): string {
    return `${backendBaseUrl.replace(/\/+$/u, "")}/payments/stripe/webhook-receiver`;
}
