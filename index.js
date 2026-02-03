import 'dotenv/config';
import {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  ActivityType,
} from 'discord.js';
import { commands } from './utils/CommandManager.js';
import { handleCreateOrderButton } from './handlers/buttonHandlers.js';
import {
  handleRejectionButton,
  handleConfirmDeliveryButton,
  handleFeedbackRatingButton,
} from './handlers/approvalHandlers.js';
import {
  handleOrderModalSubmit,
  handleRejectReasonModal,
  handleApproveOrderModal,
  handleFeedbackCommentModal,
} from './handlers/modalHandlers.js';

// Environment variable kontrolleri
if (!process.env.DISCORD_TOKEN) {
  console.error('❌ HATA: DISCORD_TOKEN .env dosyasında bulunmamıştır!');
  console.error('Lütfen .env.example dosyasını .env olarak kopyalayıp token ekleyin.');
  process.exit(1);
}

if (!process.env.CLIENT_ID) {
  console.error('❌ HATA: CLIENT_ID .env dosyasında bulunmamıştır!');
  console.error('Lütfen .env.example dosyasını .env olarak kopyalayıp ID ekleyin.');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// Bot hazır olduğunda
client.once('ready', () => {
  console.log(`✅ Bot giriş yaptı: ${client.user.tag}`);

  // Komutları Discord'a gönder
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

  (async () => {
    try {
      const commandData = commands.map((cmd) => cmd.data.toJSON());

      await rest.put(Routes.applicationCommands(client.user.id), {
        body: commandData,
      });

      console.log('✅ Komutlar kayıtlı');
    } catch (error) {
      console.error('Komut kaydetme hatası:', error);
    }
  })();

  // Bot durum döngüsü
  const statuses = [
    { name: 'Siparişler açık', type: ActivityType.Watching },
    { name: 'Projeler hazırlanıyor', type: ActivityType.Game },
    { name: 'Aktif siparişler yönetiliyor', type: ActivityType.Watching },
  ];

  let statusIndex = 0;

  const updateStatus = () => {
    const status = statuses[statusIndex];
    client.user.setActivity(status.name, { type: status.type });
    statusIndex = (statusIndex + 1) % statuses.length;
  };

  updateStatus();
  setInterval(updateStatus, 10000); // Her 10 saniyede bir değiştir
});

// Slash komutları
client.on('interactionCreate', async (interaction) => {
  if (interaction.isCommand()) {
    const command = commands.find((cmd) => cmd.data.name === interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction, client);
    } catch (error) {
      console.error('Komut hatası:', error);
      await interaction.reply({
        content: '❌ Komut çalıştırılırken bir hata oluştu.',
        ephemeral: true,
      });
    }
  }

  // Button etkileşimleri
  if (interaction.isButton()) {
    const customId = interaction.customId;

    if (customId === 'create_order') {
      await handleCreateOrderButton(interaction);
    } else if (customId.startsWith('approve_')) {
      const orderId = customId.replace('approve_', '');
      await handleApproveOrderModal(interaction, client, orderId);
    } else if (customId.startsWith('reject_')) {
      const orderId = customId.replace('reject_', '');
      await handleRejectionButton(interaction, orderId);
    } else if (customId.startsWith('confirm_delivery_')) {
      const orderId = customId.replace('confirm_delivery_', '');
      await handleConfirmDeliveryButton(interaction, orderId);
    } else if (customId.startsWith('feedback_')) {
      const parts = customId.split('_');
      const rating = parseInt(parts[1]);
      const orderId = parts.slice(2).join('_');
      await handleFeedbackRatingButton(interaction, rating, orderId);
    } else if (customId.startsWith('need_help_')) {
      const orderId = customId.replace('need_help_', '');
      await interaction.reply({
        content: 'Lütfen sorunuz veya talebinizi yazınız.',
        ephemeral: false,
      });
    }
  }

  // Modal etkileşimleri
  if (interaction.isModalSubmit()) {
    const customId = interaction.customId;

    if (customId === 'order_modal') {
      await handleOrderModalSubmit(interaction, client);
    } else if (customId.startsWith('reject_reason_')) {
      const orderId = customId.replace('reject_reason_', '');
      await handleRejectReasonModal(interaction, client, orderId);
    } else if (customId.startsWith('feedback_')) {
      // feedback_[RATING]_[ORDERID]
      const match = customId.match(/^feedback_(\d)_(.+)$/);
      if (match) {
        const rating = parseInt(match[1]);
        const orderId = match[2];
        await handleFeedbackCommentModal(interaction, client, orderId, rating);
      }
    }
  }
});

// Hata ve uyarı handling'i
client.on('error', (error) => {
  console.error('Bot hatasız:', error);
});

client.on('warn', (warn) => {
  console.warn('Bot uyarısı:', warn);
});

process.on('unhandledRejection', (error) => {
  console.error('İşlenmemiş promise rejection:', error);
});

// Bot başlat
client.login(process.env.DISCORD_TOKEN);
