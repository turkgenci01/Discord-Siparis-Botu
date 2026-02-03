import { DataManager } from '../utils/DataManager.js';
import { EmbedManager } from '../utils/EmbedManager.js';
import { createRejectReasonModal, createFeedbackCommentModal } from '../utils/ModalManager.js';

export async function handleRejectionButton(interaction, orderId) {
  try {
    const guildId = interaction.guildId;

    const config = DataManager.loadGuildConfig(guildId);
    if (!config) {
      return interaction.reply({
        content: '❌ Sistem yapılandırması bulunamadı.',
        ephemeral: true,
      });
    }

    const order = DataManager.getOrder(guildId, orderId);
    if (!order) {
      return interaction.reply({
        content: '❌ Sipariş bulunamadı.',
        ephemeral: true,
      });
    }

    const modal = createRejectReasonModal(orderId);
    await interaction.showModal(modal);
  } catch (error) {
    console.error('Rejection button error:', error);
  }
}

export async function handleConfirmDeliveryButton(interaction, orderId) {
  try {
    const guildId = interaction.guildId;
    const client = interaction.client;

    const order = DataManager.getOrder(guildId, orderId);
    if (!order) {
      return interaction.reply({
        content: '❌ Sipariş bulunamadı.',
        ephemeral: true,
      });
    }

    // Siparişi teslim edildi olarak işaretle
    DataManager.updateOrder(guildId, orderId, {
      status: 'delivered',
    });

    // Log ekle
    DataManager.addLog(guildId, 'delivery_confirmed', {
      orderId,
      userId: interaction.user.id,
    });

    // Teslim alma mesajındaki butonları kaldır (varsa)
    try {
      if (order.ticketChannelId) {
        const ticketChannel = await client.channels.fetch(order.ticketChannelId);
        if (ticketChannel) {
          // Kanal mesajlarında butonları temizle
          const messages = await ticketChannel.messages.fetch({ limit: 10 });
          for (const msg of messages.values()) {
            if (msg.components && msg.components.length > 0) {
              await msg.edit({ components: [] });
            }
          }
        }
      }
    } catch {
      console.error('Ticket mesajlarındaki butonlar kaldırılamadı');
    }

    // Ticket kanalını sil
    if (order.ticketChannelId) {
      try {
        const ticketChannel = await client.channels.fetch(order.ticketChannelId);
        if (ticketChannel) {
          await ticketChannel.delete();
        }
      } catch {
        console.error('Ticket kanalı silinemedi');
      }
    }

    // Embed oluştur
    const embed = EmbedManager.createFeedbackStartEmbed();
    const buttons = EmbedManager.createFeedbackRatingButtons(orderId);

    // Kullanıcıya DM gönder
    try {
      const user = await interaction.client.users.fetch(order.userId);
      await user.send({
        embeds: [embed],
        components: [buttons],
      });
    } catch {
      console.error('DM gönderilemedi');
    }

    // Yanıt ver
    return interaction.reply({
      content: '✅ Proje başarıyla teslim alındı. Geri bildirim formu müşteriye gönderildi.',
      ephemeral: true,
    });
  } catch (error) {
    console.error('Delivery confirmation error:', error);
  }
}

export async function handleFeedbackRatingButton(interaction, rating, orderId) {
  try {
    // Yorum modalını göster - rating bilgisini ilet
    const modal = createFeedbackCommentModal(orderId, rating);
    await interaction.showModal(modal);
  } catch (error) {
    console.error('Feedback rating button error:', error);
  }
}
