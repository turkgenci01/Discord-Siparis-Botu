import { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from 'discord.js';

export function createOrderModal() {
  const modal = new ModalBuilder()
    .setCustomId('order_modal')
    .setTitle('Sipariş Oluştur');

  const orderTypeInput = new TextInputBuilder()
    .setCustomId('order_type')
    .setLabel('Sipariş Türü')
    .setPlaceholder('Örn: Discord Botu, Web Sitesi, Otomasyon')
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  const detailsInput = new TextInputBuilder()
    .setCustomId('order_details')
    .setLabel('Proje Detayları')
    .setPlaceholder(
      'Lütfen projeniz hakkında detaylı açıklama yapınız...'
    )
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setMinLength(20)
    .setMaxLength(4000);

  const paymentInput = new TextInputBuilder()
    .setCustomId('payment_method')
    .setLabel('Ödeme Yöntemi')
    .setPlaceholder('Örn: Kredi Kartı, Banka Transferi, Crypto')
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  const deliveryInput = new TextInputBuilder()
    .setCustomId('delivery_time')
    .setLabel('İstenilen Teslim Süresi')
    .setPlaceholder('Örn: 3 gün, 1 hafta, 2 hafta')
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  modal.addComponents(
    new ActionRowBuilder().addComponents(orderTypeInput),
    new ActionRowBuilder().addComponents(detailsInput),
    new ActionRowBuilder().addComponents(paymentInput),
    new ActionRowBuilder().addComponents(deliveryInput)
  );

  return modal;
}

export function createRejectReasonModal(orderId) {
  const modal = new ModalBuilder()
    .setCustomId(`reject_reason_${orderId}`)
    .setTitle('Sipariş Reddetme Sebebi');

  const reasonInput = new TextInputBuilder()
    .setCustomId('reject_reason')
    .setLabel('Reddetme Sebebi')
    .setPlaceholder(
      'Lütfen müşteriye açıklanabilecek bir sebep girin...'
    )
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setMinLength(10)
    .setMaxLength(1000);

  modal.addComponents(new ActionRowBuilder().addComponents(reasonInput));

  return modal;
}

export function createFeedbackCommentModal(orderId, rating) {
  const modal = new ModalBuilder()
    .setCustomId(`feedback_${rating}_${orderId}`)
    .setTitle('Geri Bildirim Yorumu');

  const commentInput = new TextInputBuilder()
    .setCustomId('feedback_comment')
    .setLabel('Yorum (Opsiyonel)')
    .setPlaceholder('Kısa bir yorum yazabilirsiniz...')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(false)
    .setMaxLength(1000);

  modal.addComponents(new ActionRowBuilder().addComponents(commentInput));

  return modal;
}
