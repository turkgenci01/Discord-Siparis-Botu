import {
  SlashCommandBuilder,
  PermissionFlagsBits,
} from 'discord.js';
import { DataManager } from '../utils/DataManager.js';
import { EmbedManager } from '../utils/EmbedManager.js';

export const logCommand = {
  data: new SlashCommandBuilder()
    .setName('sipariş-log-ayarla')
    .setDescription('Sipariş log kanalını belirler')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption((option) =>
      option
        .setName('kanal')
        .setDescription('Log kanalı')
        .setRequired(true)
    ),

  async execute(interaction) {
    const guildId = interaction.guildId;
    const logChannel = interaction.options.getChannel('kanal');

    // Yapılandırmayı yükle
    let config = DataManager.loadGuildConfig(guildId);

    if (!config) {
      return interaction.reply({
        content:
          '❌ Öncelikle `/sipariş-sistemi-kur` komutu ile sistemi kurmalısınız.',
        ephemeral: true,
      });
    }

    // Log kanalını ayarla
    config.logChannelId = logChannel.id;
    DataManager.saveGuildConfig(guildId, config);

    // Log ekle
    DataManager.addLog(guildId, 'log_channel_set', {
      logChannel: logChannel.name,
    });

    return interaction.reply({
      content: `✅ Log kanalı olarak ${logChannel} belirlenmiştir.`,
      ephemeral: true,
    });
  },
};
