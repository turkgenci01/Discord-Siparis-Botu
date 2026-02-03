import { SlashCommandBuilder } from 'discord.js';
import { EmbedManager } from '../utils/EmbedManager.js';

export const helpCommand = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Yardım menüsünü gösterir'),

  async execute(interaction) {
    const embed = EmbedManager.createHelpEmbed();

    return interaction.reply({
      embeds: [embed],
      ephemeral: false,
    });
  },
};
