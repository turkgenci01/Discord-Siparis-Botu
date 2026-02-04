import {
  EmbedBuilder,
  ButtonStyle,
  ActionRowBuilder,
  ButtonBuilder,
  PermissionFlagsBits,
} from 'discord.js';

// Renk konfigürasyonu
const getColor = (type) => {
  const colors = {
    setup: process.env.COLOR_SETUP || '#FFFFFF',
    approval: process.env.COLOR_APPROVAL || '#FFA500',
    approved: process.env.COLOR_APPROVED || '#00FF00',
    rejected: process.env.COLOR_REJECTED || '#FF0000',
    delivery: process.env.COLOR_DELIVERY || '#00FF00',
    feedback: process.env.COLOR_FEEDBACK || '#FFD700',
    log: process.env.COLOR_LOG || '#808080',
    help: process.env.COLOR_HELP || '#5865F2',
  };
  return colors[type] || '#FFFFFF';
};

export class EmbedManager {
  /**
   * Sipariş sistemi kurulum embed'i
   */
  static createSetupEmbed() {
    return new EmbedBuilder()
      .setColor(getColor('setup'))
      .setTitle('🛒 Sipariş Sistemi')
      .setDescription(
        'Profesyonel sipariş yönetimi için buradan başlayabilirsiniz.'
      )
      .addFields(
        {
          name: '📋 Yapılan Projeler',
          value:
            '• Discord Botları\n• Web Sitesi Projeleri\n• Otomasyon Sistemleri\n• Özel Komut Sistemleri',
          inline: false,
        },
        {
          name: '💳 Ödeme Yöntemleri',
          value: '• Kredi Kartı\n• Banka Transferi\n• Crypto\n• Özel Anlaşma',
          inline: false,
        },
        {
          name: '⏰ Teslim Süreleri',
          value:
            '• Basit Projeler: 3-5 gün\n• Orta Projeler: 7-10 gün\n• Karmaşık Projeler: 14+ gün',
          inline: false,
        },
        {
          name: '📞 İletişim ve Kurallar',
          value:
            '• Lütfen detaylı açıklamalar yapınız\n• Proje tarafında sorunlar olabilir\n• Güvenilir ve profesyonel hizmet',
          inline: false,
        }
      )
      .setFooter({ text: 'Sipariş oluşturmak için aşağıdaki butona basınız' })
      .setTimestamp();
  }

  /**
   * Sipariş onay embed'i
   */
  static createOrderApprovalEmbed(order) {
    return new EmbedBuilder()
      .setColor(getColor('approval'))
      .setTitle('📋 Yeni Sipariş - Onay Beklemede')
      .setDescription(`**Sipariş ID:** ${order.id}`)
      .addFields(
        {
          name: '👤 Müşteri',
          value: `<@${order.userId}> (${order.username})`,
          inline: true,
        },
        {
          name: '📦 Sipariş Türü',
          value: order.orderType,
          inline: true,
        },
        {
          name: '💳 Ödeme Yöntemi',
          value: order.paymentMethod,
          inline: true,
        },
        {
          name: '⏰ İstenilen Teslim',
          value: order.deliveryTime,
          inline: true,
        },
        {
          name: '📝 Proje Detayları',
          value:
            order.details.length > 1024
              ? order.details.substring(0, 1021) + '...'
              : order.details,
          inline: false,
        },
        {
          name: '⏱️ Oluşturma Tarihi',
          value: new Date(order.createdAt).toLocaleString('tr-TR'),
          inline: false,
        }
      )
      .setFooter({ text: 'Lütfen yapılan seçimi onaylayınız' })
      .setTimestamp();
  }

  /**
   * Sipariş onaylandı embed'i
   */
  static createOrderConfirmedEmbed(order) {
    return new EmbedBuilder()
      .setColor(getColor('approved'))
      .setTitle('✅ Sipariş Onaylandı')
      .setDescription(`**Sipariş ID:** ${order.id}`)
      .addFields(
        {
          name: '👤 Müşteri',
          value: `<@${order.userId}>`,
          inline: true,
        },
        {
          name: '📦 Sipariş Türü',
          value: order.orderType,
          inline: true,
        },
        {
          name: '💬 Durum',
          value: '✅ Onaylandı',
          inline: true,
        }
      )
      .setFooter({
        text: 'Ticket kanalında yetkililer ile iletişim kurabilirsiniz',
      })
      .setTimestamp();
  }

  /**
   * Sipariş reddedildi embed'i
   */
  static createOrderRejectedEmbed(order, reason) {
    return new EmbedBuilder()
      .setColor(getColor('rejected'))
      .setTitle('❌ Sipariş Reddedildi')
      .setDescription(`**Sipariş ID:** ${order.id}`)
      .addFields(
        {
          name: 'Red Sebebi',
          value: reason || 'Belirtilmedi',
          inline: false,
        },
        {
          name: '📞 İletişim',
          value: 'Detaylar için lütfen sunucu yöneticisi ile iletişime geçiniz',
          inline: false,
        }
      )
      .setFooter({ text: 'Size başka türde bir hizmet sunabilir miyiz?' })
      .setTimestamp();
  }

  /**
   * Teslim onayı embed'i
   */
  static createDeliveryEmbed(order) {
    return new EmbedBuilder()
      .setColor(getColor('delivery'))
      .setTitle('📦 Proje Teslime Hazır')
      .setDescription(
        'Lütfen "Teslim Aldım" butonuna basarak projeyi teslim alınız.'
      )
      .addFields(
        {
          name: 'Sipariş Bilgisi',
          value: `ID: ${order.id}\nTürü: ${order.orderType}`,
          inline: false,
        },
        {
          name: 'Teslim Alma',
          value: 'Butonlara basarak işlemi tamamlayınız',
          inline: false,
        }
      )
      .setTimestamp();
  }

  /**
   * Geri bildirim formu başlangıç embed'i
   */
  static createFeedbackStartEmbed() {
    return new EmbedBuilder()
      .setColor(getColor('feedback'))
      .setTitle('⭐ Geri Bildirim Formu')
      .setDescription(
        'Lütfen hizmetten memnun olup olmadığınız hakkında geri bildirim veriniz.'
      )
      .addFields({
        name: '📝 Değerlendirme',
        value:
          'Aşağıdaki butonlardan puanınızı seçiniz ve yorumunuzu yazınız',
        inline: false,
      })
      .setFooter({ text: 'Geri bildiriminiz bize çok değerli' })
      .setTimestamp();
  }

  /**
   * Geri bildirim özeti embed'i
   */
  static createFeedbackSummaryEmbed(rating, comment) {
    const stars = '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
    return new EmbedBuilder()
      .setColor(getColor('feedback'))
      .setTitle(`Geri Bildiriminiz - ${stars}`)
      .addFields(
        {
          name: 'Puan',
          value: `${rating}/5`,
          inline: true,
        },
        {
          name: 'Yorum',
          value: comment || 'Yorum yapılmadı',
          inline: false,
        }
      )
      .setFooter({ text: 'Teşekkür ederiz!' })
      .setTimestamp();
  }

  /**
   * Geri bildirim raporu (kurulu kanala gönderilecek daha detaylı ve profesyonel embed)
   */
  static createFeedbackReportEmbed(rating, comment, orderId, user) {
    const stars = '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
    return new EmbedBuilder()
      .setColor(getColor('feedback'))
      .setTitle(`Yeni Geri Bildirim - ${stars}`)
      .addFields(
        { name: 'Sipariş ID', value: `${orderId}`, inline: true },
        { name: 'Kullanıcı', value: `<@${user.id}> (${user.tag || user.username})`, inline: true },
        { name: 'Puan', value: `${rating}/5`, inline: true },
        { name: 'Yorum', value: comment || 'Yorum yapılmadı', inline: false },
        { name: 'Tarih', value: new Date().toLocaleString('tr-TR'), inline: false }
      )
      .setFooter({ text: 'Gelen geri bildirimler buradan takip edilebilir' })
      .setTimestamp();
  }

  /**
   * Log embed'i
   */
  static createLogEmbed(action, details) {
    const actionEmojis = {
      order_created: '📝',
      order_approved: '✅',
      order_rejected: '❌',
      ticket_opened: '🎫',
      ticket_closed: '🔒',
      delivery_confirmed: '📦',
      feedback_received: '⭐',
      system_error: '⚠️',
    };

    return new EmbedBuilder()
      .setColor(getColor('log'))
      .setTitle(`${actionEmojis[action] || '📋'} ${action.replace(/_/g, ' ')}`)
      .addFields({
        name: 'Detaylar',
        value: Object.entries(details)
          .map(([key, value]) => `**${key}:** ${value}`)
          .join('\n') || 'Detay yok',
        inline: false,
      })
      .setTimestamp();
  }

  /**
   * Help embed'i
   */
  static createHelpEmbed() {
    return new EmbedBuilder()
      .setColor(getColor('help'))
      .setTitle('📚 Yardım Menüsü')
      .addFields(
        {
          name: '🛒 Sipariş Sistemi',
          value: '`/sipariş-sistemi-kur` - Sipariş sistemini kurar',
          inline: false,
        },
        {
          name: '📝 Sipariş Oluşturma',
          value: 'Sipariş kanalında "Sipariş Oluştur" butonuna basınız',
          inline: false,
        },
        {
          name: '👮 Yetkili Komutları',
          value:
            '`/sipariş-log-ayarla #kanal` - Log kanalı belirler\n`/sipariş-yetki-rol @rol` - Yetkili rol belirler',
          inline: false,
        },
        {
          name: '🎫 Ticket Sistemi',
          value:
            'Sipariş onaylanınca otomatik olarak ticket kanalı açılır',
          inline: false,
        },
        {
          name: '📦 Teslim ve Geri Bildirim',
          value:
            'Proje teslim alındıktan sonra geri bildirim formu sunulur',
          inline: false,
        },
        {
          name: '📊 Geri Bildirimleri Görme',
          value: '`/sipariş-geribildirim` - Tüm geri bildirimleri gösterir',
          inline: false,
        }
      )
      .setFooter({ text: 'Başka sorularınız varsa yönetici ile iletişim kurunuz' })
      .setTimestamp();
  }

  /**
   * Geri bildirimleri listele embed'i
   */
  static createFeedbackListEmbed(feedbacks, page = 1) {
    const itemsPerPage = 5;
    const startIdx = (page - 1) * itemsPerPage;
    const endIdx = startIdx + itemsPerPage;
    const pageItems = feedbacks.slice(startIdx, endIdx);

    const description =
      pageItems.length > 0
        ? pageItems
            .map(
              (fb) =>
                `**${fb.rating}/5** ⭐ - *${fb.comment || 'Yorum yok'}*\n<@${fb.userId}> | ${new Date(fb.createdAt).toLocaleDateString('tr-TR')}`
            )
            .join('\n\n')
        : 'Henüz geri bildirim alınmamıştır';

    return new EmbedBuilder()
      .setColor(getColor('feedback'))
      .setTitle('⭐ Tüm Geri Bildirimleri')
      .setDescription(description)
      .setFooter({
        text: `Sayfa ${page}/${Math.ceil(feedbacks.length / itemsPerPage)} | Toplam: ${feedbacks.length}`,
      })
      .setTimestamp();
  }

  /**
   * Onay butonları
   */
  static createApprovalButtons(orderId) {
    return new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`approve_${orderId}`)
        .setLabel('Onayla')
        .setEmoji('✅')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`reject_${orderId}`)
        .setLabel('Reddet')
        .setEmoji('❌')
        .setStyle(ButtonStyle.Danger)
    );
  }

  /**
   * Teslim alma butonları
   */
  static createDeliveryButtons(orderId) {
    return new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`confirm_delivery_${orderId}`)
        .setLabel('Teslim Aldım')
        .setEmoji('✅')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`need_help_${orderId}`)
        .setLabel('Yardım Gerekli')
        .setEmoji('❓')
        .setStyle(ButtonStyle.Primary)
    );
  }

  /**
   * Geri bildirim puan butonları
   */
  static createFeedbackRatingButtons(orderId) {
    return new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`feedback_1_${orderId}`)
        .setLabel('1')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId(`feedback_2_${orderId}`)
        .setLabel('2')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId(`feedback_3_${orderId}`)
        .setLabel('3')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId(`feedback_4_${orderId}`)
        .setLabel('4')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId(`feedback_5_${orderId}`)
        .setLabel('5')
        .setStyle(ButtonStyle.Success)
    );
  }
}
