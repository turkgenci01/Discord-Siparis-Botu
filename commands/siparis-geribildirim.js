import {
  SlashCommandBuilder,
} from 'discord.js';
import { DataManager } from '../utils/DataManager.js';
import { EmbedManager } from '../utils/EmbedManager.js';

export const feedbackCommand = {
  data: new SlashCommandBuilder()
    .setName('sipariş-geribildirim')
    .setDescription('Tüm geri bildirimleri gösterir')
    .addIntegerOption((option) =>
      option
        .setName('sayfa')
        .setDescription('Sayfanı numarası (1, 2, 3...)')
        .setRequired(false)
        .setMinValue(1)
    ),

  async execute(interaction) {
    const guildId = interaction.guildId;
    const page = interaction.options.getInteger('sayfa') || 1;

    // Yapılandırmayı yükle
    const config = DataManager.loadGuildConfig(guildId);

    if (!config) {
      return interaction.reply({
        content:
          '❌ Sistem henüz kurulmamıştır. Lütfen `/sipariş-sistemi-kur` komutu kullanınız.',
        ephemeral: true,
      });
    }

    // Geri bildirimleri yükle
    const feedbacks = DataManager.loadFeedback(guildId);

    if (feedbacks.length === 0) {
      return interaction.reply({
        content: '📭 Henüz geri bildirim alınmamıştır.',
        ephemeral: true,
      });
    }

    // Geri bildirimleri puanına göre sırala (yeni → eski)
    const sortedFeedbacks = feedbacks.sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    const embed = EmbedManager.createFeedbackListEmbed(
      sortedFeedbacks,
      page
    );

    return interaction.reply({
      embeds: [embed],
      ephemeral: false,
    });
  },
};
