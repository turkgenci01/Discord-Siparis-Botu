import {
  SlashCommandBuilder,
  PermissionFlagsBits,
} from 'discord.js';
import { DataManager } from '../utils/DataManager.js';
import { EmbedManager } from '../utils/EmbedManager.js';
import { ButtonBuilder, ActionRowBuilder, ButtonStyle } from 'discord.js';

export const setupCommand = {
  data: new SlashCommandBuilder()
    .setName('sipariş-sistemi-kur')
    .setDescription('Sipariş sistemini kurar')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption((option) =>
      option
        .setName('sipariş-kanalı')
        .setDescription('Siparişlerin oluşturulacağı kanal')
        .setRequired(true)
    )
    .addChannelOption((option) =>
      option
        .setName('onay-kanalı')
        .setDescription('Siparişlerin onaylanacağı kanal')
        .setRequired(true)
    )
    .addChannelOption((option) =>
      option
        .setName('geri-bildirim-kanalı')
        .setDescription('Geri bildirimlerin gönderileceği kanal')
        .setRequired(true)
    )
    .addMentionableOption((option) =>
      option
        .setName('sipariş-sorumlusu')
        .setDescription('Siparişleri yönetecek rol veya kullanıcı')
        .setRequired(true)
    ),

  async execute(interaction) {
    const guildId = interaction.guildId;
    const orderChannel = interaction.options.getChannel('sipariş-kanalı');
    const approvalChannel = interaction.options.getChannel('onay-kanalı');
    const feedbackChannel = interaction.options.getChannel('geri-bildirim-kanalı');
    const orderResponsible = interaction.options.getMentionable(
      'sipariş-sorumlusu'
    );

    // Guild yapılandırmasını oluştur
    const config = {
      guildId,
      orderChannelId: orderChannel.id,
      approvalChannelId: approvalChannel.id,
      feedbackChannelId: feedbackChannel.id,
      orderResponsibleId: orderResponsible.id,
      orderResponsibleType: orderResponsible.constructor.name === 'Role' ? 'role' : 'user',
      setupDate: new Date().toISOString(),
      logChannelId: null,
      statusUpdates: true,
    };

    // Yapılandırmayı kaydet
    DataManager.saveGuildConfig(guildId, config);

    // Sipariş kanalına setup embed'i gönder
    try {
      const setupEmbed = EmbedManager.createSetupEmbed();

      const button = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('create_order')
          .setLabel('Sipariş Oluştur')
          .setEmoji('🛒')
          .setStyle(ButtonStyle.Primary)
      );

      await orderChannel.send({
        embeds: [setupEmbed],
        components: [button],
      });

      // Log ekle
      DataManager.addLog(guildId, 'system_setup', {
        orderChannel: orderChannel.name,
        approvalChannel: approvalChannel.name,
            feedbackChannel: feedbackChannel.name,
            orderResponsible: orderResponsible.name,
      });

      return interaction.reply({
        content:
          '✅ Sipariş sistemi başarıyla kuruldu!\n\n' +
          `📦 Sipariş Kanalı: ${orderChannel}\n` +
          `✔️ Onay Kanalı: ${approvalChannel}\n` +
          `📣 Geri Bildirim Kanalı: ${feedbackChannel}\n` +
          `👮 Sorumlu: ${orderResponsible}`,
        ephemeral: true,
      });
    } catch (error) {
      console.error('Setup error:', error);
      DataManager.addLog(guildId, 'system_error', { error: error.message });
      return interaction.reply({
        content: '❌ Sistem kurulumu sırasında bir hata oluştu.',
        ephemeral: true,
      });
    }
  },
};
