import { DataManager } from '../utils/DataManager.js';
import { EmbedManager } from '../utils/EmbedManager.js';
import { ChannelType, PermissionFlagsBits } from 'discord.js';

export async function handleOrderModalSubmit(interaction, client) {
  try {
    const guildId = interaction.guildId;

    // Form verilerini al
    const orderType = interaction.fields.getTextInputValue('order_type');
    const details = interaction.fields.getTextInputValue('order_details');
    const paymentMethod = interaction.fields.getTextInputValue('payment_method');
    const deliveryTime = interaction.fields.getTextInputValue('delivery_time');

    // Yapılandırmayı yükle
    const config = DataManager.loadGuildConfig(guildId);
    if (!config) {
      return interaction.reply({
        content: '❌ Sistem yapılandırması bulunamadı.',
        ephemeral: true,
      });
    }

    // Siparişi oluştur
    const order = DataManager.createOrder(guildId, interaction.user.id, {
      username: interaction.user.username,
      orderType,
      details,
      paymentMethod,
      deliveryTime,
    });

    // Onay kanalına embed gönder
    try {
      const approvalChannel = await client.channels.fetch(
        config.approvalChannelId
      );
      const embed = EmbedManager.createOrderApprovalEmbed(order);
      const buttons = EmbedManager.createApprovalButtons(order.id);

      const message = await approvalChannel.send({
        content: `<@&${config.orderResponsibleId}>`,
        embeds: [embed],
        components: [buttons],
      });

      // Sipariş onay mesaj ID'sini kaydet
      DataManager.updateOrder(guildId, order.id, {
        'messages.approval': message.id,
      });
    } catch (error) {
      console.error('Onay kanalı hatası:', error);
    }

    // Log ekle
    DataManager.addLog(guildId, 'order_created', {
      orderId: order.id,
      userId: interaction.user.id,
      orderType,
    });

    // Kullanıcıya yanıt ver
    return interaction.reply({
      content: `✅ Siparişiniz başarıyla oluşturuldu!\n\n**Sipariş ID:** \`${order.id}\`\n\nYetkililer tarafından incelenerek size dönüş yapılacaktır.`,
      ephemeral: true,
    });
  } catch (error) {
    console.error('Order modal error:', error);
    return interaction.reply({
      content: '❌ Sipariş oluşturulurken bir hata oluştu.',
      ephemeral: true,
    });
  }
}

export async function handleRejectReasonModal(interaction, client, orderId) {
  try {
    const guildId = interaction.guildId;
    const reason = interaction.fields.getTextInputValue('reject_reason');

    // Siparişi yükle
    let order = DataManager.getOrder(guildId, orderId);
    if (!order) {
      return interaction.reply({
        content: '❌ Sipariş bulunamadı.',
        ephemeral: true,
      });
    }

    // Siparişi reddet
    DataManager.updateOrder(guildId, orderId, {
      status: 'rejected',
      rejectionReason: reason,
    });

    // Log ekle
    DataManager.addLog(guildId, 'order_rejected', {
      orderId,
      reason,
    });

    // Onay mesajını sil/güncelle
    try {
      const config = DataManager.loadGuildConfig(guildId);
      const approvalChannel = await client.channels.fetch(
        config.approvalChannelId
      );
      const message = await approvalChannel.messages.fetch(
        order['messages.approval']
      );
      // Button'ları kaldır
      await message.edit({
        components: [],
      });
    } catch {
      // Mesaj düzenlenemedi
    }

    // Kullanıcıya DM gönder
    try {
      const user = await client.users.fetch(order.userId);
      const embed = EmbedManager.createOrderRejectedEmbed(order, reason);
      await user.send({
        embeds: [embed],
      });
    } catch (error) {
      console.error('DM gönderilemedi:', error);
    }

    return interaction.reply({
      content: '✅ Sipariş başarıyla reddedildi ve kullanıcıya bilgilendirildi.',
      ephemeral: true,
    });
  } catch (error) {
    console.error('Reject reason modal error:', error);
    return interaction.reply({
      content: '❌ Sipariş reddedilirken bir hata oluştu.',
      ephemeral: true,
    });
  }
}

export async function handleApproveOrderModal(interaction, client, orderId) {
  try {
    const guildId = interaction.guildId;

    // Siparişi yükle
    let order = DataManager.getOrder(guildId, orderId);
    if (!order) {
      return interaction.reply({
        content: '❌ Sipariş bulunamadı.',
        ephemeral: true,
      });
    }

    // Yapılandırmayı yükle
    const config = DataManager.loadGuildConfig(guildId);

    // Siparişi onayla
    DataManager.updateOrder(guildId, orderId, {
      status: 'approved',
    });

    // Ticket kanalı oluştur
    try {
      const guild = await client.guilds.fetch(guildId);
      const ticketChannel = await guild.channels.create({
        name: `sipariş-${order.userId.substring(0, 5)}`,
        type: 0, // TEXT
        topic: `Sipariş ID: ${order.id}`,
      });

      // Kanal izinlerini ayarla
      await ticketChannel.permissionOverwrites.create(guild.id, {
        ViewChannel: false,
      });

      await ticketChannel.permissionOverwrites.create(order.userId, {
        ViewChannel: true,
        SendMessages: true,
        ReadMessageHistory: true,
      });

      if (config.orderResponsibleType === 'role') {
        await ticketChannel.permissionOverwrites.create(
          config.orderResponsibleId,
          {
            ViewChannel: true,
            SendMessages: true,
            ReadMessageHistory: true,
          }
        );
      } else {
        const user = await client.users.fetch(config.orderResponsibleId);
        await ticketChannel.permissionOverwrites.create(user.id, {
          ViewChannel: true,
          SendMessages: true,
          ReadMessageHistory: true,
        });
      }

      // Ticket kanalını kaydet
      DataManager.updateOrder(guildId, orderId, {
        ticketChannelId: ticketChannel.id,
      });

      // Ticket kanalında embed gönder
      const embed = EmbedManager.createOrderConfirmedEmbed(order);
      const deliveryButtons = EmbedManager.createDeliveryButtons(order.id);

      await ticketChannel.send({
        embeds: [embed],
      });

      await ticketChannel.send({
        embeds: [EmbedManager.createDeliveryEmbed(order)],
        components: [deliveryButtons],
      });

      // Onay butonlarını kaldır
      try {
        const approvalChannel = await client.channels.fetch(
          config.approvalChannelId
        );
        const message = await approvalChannel.messages.fetch(
          order['messages.approval']
        );
        await message.edit({
          components: []
        });
      } catch {
        // Butonlar kaldırılamadı
      }

      // Log ekle
      DataManager.addLog(guildId, 'order_approved', {
        orderId,
        ticketChannelId: ticketChannel.id,
      });

      return interaction.reply({
        content: `✅ Sipariş onaylandı! Ticket kanalı oluşturuldu: ${ticketChannel}`,
        ephemeral: true,
      });
    } catch (error) {
      console.error('Ticket kanal oluşturma hatası:', error);
      return interaction.reply({
        content: '❌ Ticket kanalı oluşturulurken bir hata oluştu.',
        ephemeral: true,
      });
    }
  } catch (error) {
    console.error('Approval modal error:', error);
    return interaction.reply({
      content: '❌ Sipariş onaylanırken bir hata oluştu.',
      ephemeral: true,
    });
  }
}

export async function handleFeedbackCommentModal(interaction, client, orderId, rating) {
  try {
    let guildId = interaction.guildId;
    const comment = interaction.fields.getTextInputValue('feedback_comment') || '';

    // Eğer modal DM'de gönderildiyse interaction.guildId null olacaktır.
    // Bu durumda siparişi ID ile aranarak hangi guild'e ait olduğu tespit edilir.
    if (!guildId) {
      const found = DataManager.findOrderById(orderId);
      if (found && found.guildId) guildId = found.guildId;
    }

    if (!guildId) {
      return interaction.reply({
        content: '❌ Bu geri bildirim hangi sunucuya ait olduğu tespit edilemedi.',
        ephemeral: true,
      });
    }

    // Geri bildirimi kaydet
    const feedback = DataManager.addFeedback(
      guildId,
      orderId,
      interaction.user.id,
      rating,
      comment
    );

    // Sipariş durumunu tamamlandı olarak işaretle
    DataManager.updateOrder(guildId, orderId, {
      status: 'completed',
      feedback: feedback.id,
    });

    // Log ekle
    DataManager.addLog(guildId, 'feedback_received', {
      orderId,
      rating,
      userId: interaction.user.id,
    });

    // Embed gönder
    const embed = EmbedManager.createFeedbackSummaryEmbed(rating, comment);

    // Kuruluysa sunucu üzerindeki geri bildirim kanalına profesyonel rapor gönder
    try {
      const config = DataManager.loadGuildConfig(guildId);
      if (config && config.feedbackChannelId) {
        const channel = await client.channels.fetch(config.feedbackChannelId).catch(() => null);
        if (channel) {
          const report = EmbedManager.createFeedbackReportEmbed(rating, comment, orderId, interaction.user);
          await channel.send({ embeds: [report] }).catch(() => {});
        }
      }
    } catch (e) {
      console.error('Geri bildirim kanalına gönderilemedi:', e);
    }

    return interaction.reply({
      embeds: [embed],
      ephemeral: true,
    });
  } catch (error) {
    console.error('Feedback comment modal error:', error);
    return interaction.reply({
      content: '❌ Geri bildirimi kaydedilirken bir hata oluştu.',
      ephemeral: true,
    });
  }
}
