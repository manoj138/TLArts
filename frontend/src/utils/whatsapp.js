import { ARTIST_INFO } from '../data/artworks';

/**
 * Build WhatsApp checkout/inquiry URL for an original artwork.
 */
export function buildArtworkBuyUrl(artwork, { detailed = true } = {}) {
  const priceText = (artwork.price || 0).toLocaleString('en-IN');
  const message = detailed
    ? `🎨 *${ARTIST_INFO.brandName} — Original Artwork Purchase Inquiry*\n\nHello Tushar! I would like to purchase your authentic original artwork:\n\n• *Artwork Title:* "${artwork.title}"\n• *Medium:* ${artwork.medium}\n• *Dimensions:* ${artwork.dimensions}\n• *Listed Price:* ₹${priceText}\n\nPlease share availability status, courier packaging details, and UPI/Bank payment methods.`
    : `🎨 *${ARTIST_INFO.brandName} Inquiry*\nHello Tushar! I want to purchase your original sketch "${artwork.title}" (₹${priceText}). Please share payment & shipping details.`;

  return `${ARTIST_INFO.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

/**
 * Build WhatsApp URL for a custom sketch commission submission.
 */
export function buildCommissionUrl(formData, selectedFile = null) {
  const hasPhotoText = selectedFile
    ? `\n📸 *Reference Photo:* _Yes, uploaded to website studio (${selectedFile.name})_`
    : `\n📸 *Reference Photo:* _Sharing directly here in chat_`;

  const notesText = formData.message?.trim()
    ? `\n📝 *Client Notes:* _"${formData.message.trim()}"_`
    : '';

  const text = encodeURIComponent(
    `🎨 *${ARTIST_INFO.brandName} — New Custom Sketch Commission* 🎨\n────────────────────────────\n👋 _Hello Tushar!_\n\nI just submitted a custom sketch commission request on your website:\n\n👤 *Client Name:* *${formData.name?.trim() || 'Art Lover'}*\n📞 *Contact / Phone:* _${formData.contact?.trim()}_\n🖼️ *Sketch Type:* *${formData.sketchType}*\n📐 *Requested Size:* *${formData.size}*${hasPhotoText}${notesText}\n\n────────────────────────────\nPlease share pricing quotation, slot availability, and delivery timeline.\n\n_Looking forward to your response!_ ✨`
  );

  return `${ARTIST_INFO.whatsappUrl}?text=${text}`;
}

/**
 * Build WhatsApp reply URL for Owner Studio to message a client back.
 */
export function buildOwnerReplyUrl(inquiry) {
  const cleanPhone = (inquiry.contact || '').replace(/[^\d+]/g, '');
  if (!cleanPhone) return null;

  const digits = cleanPhone.startsWith('+') ? cleanPhone.slice(1) : cleanPhone;
  const text = encodeURIComponent(
    `Hello ${inquiry.name}! This is artist ${ARTIST_INFO.artistName} (${ARTIST_INFO.brandName}) regarding your ${inquiry.sketchType} (${inquiry.size}) portrait commission request.`
  );

  return `https://wa.me/${digits}?text=${text}`;
}
