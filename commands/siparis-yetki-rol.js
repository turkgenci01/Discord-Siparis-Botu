import {
  SlashCommandBuilder,
  PermissionFlagsBits,
} from 'discord.js';
import { DataManager } from '../utils/DataManager.js';

export const roleCommand = {
  data: new SlashCommandBuilder()
    .setName('sipariş-yetki-rol')
    .setDescription('Sipariş yönetimi için yetkili rol belirler')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addRoleOption((option) =>
      option
        .setName('rol')
        .setDescription('Yetkili rol')
        .setRequired(true)
    ),

  async execute(interaction) {
    const guildId = interaction.guildId;
    const role = interaction.options.getRole('rol');

    // Yapılandırmayı yükle
    let config = DataManager.loadGuildConfig(guildId);

    if (!config) {
      return interaction.reply({
        content:
          '❌ Öncelikle `/sipariş-sistemi-kur` komutu ile sistemi kurmalısınız.',
        ephemeral: true,
      });
    }

    // Yetkili rolü ayarla
    config.orderResponsibleId = role.id;
    config.orderResponsibleType = 'role';
    DataManager.saveGuildConfig(guildId, config);

    // Log ekle
    DataManager.addLog(guildId, 'admin_role_set', {
      role: role.name,
    });

    return interaction.reply({
      content: `✅ Yetkili rol olarak ${role} belirlenmiştir.`,
      ephemeral: true,
    });
  },
};
