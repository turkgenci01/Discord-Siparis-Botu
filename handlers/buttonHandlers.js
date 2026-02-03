import { DataManager } from '../utils/DataManager.js';
import { EmbedManager } from '../utils/EmbedManager.js';
import { createOrderModal } from '../utils/ModalManager.js';

export async function handleCreateOrderButton(interaction) {
  try {
    const guildId = interaction.guildId;

    // Yapılandırmayı yükle
    const config = DataManager.loadGuildConfig(guildId);

    if (!config) {
      return interaction.reply({
        content:
          '❌ Sistem henüz kurulmamıştır. Lütfen yönetici ile iletişime geçiniz.',
        ephemeral: true,
      });
    }

    // Modal'ı göster
    const modal = createOrderModal();
    await interaction.showModal(modal);
  } catch (error) {
    console.error('Create order button error:', error);
    return interaction.reply({
      content: '❌ Bir hata oluştu. Lütfen daha sonra tekrar deneyiniz.',
      ephemeral: true,
    });
  }
}
