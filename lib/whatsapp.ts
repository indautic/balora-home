export const WHATSAPP_NUMBER = "34648495983";

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function propertyWhatsAppMessage(title: string, location: string): string {
  return `Hola, me gustaría más información sobre "${title}" (${location}).`;
}

export const VALORACION_WHATSAPP_MESSAGE =
  "Hola, quiero solicitar una valoración gratuita de mi propiedad.";

export const CONTACTO_WHATSAPP_MESSAGE = "Hola, me gustaría poneros un mensaje.";
