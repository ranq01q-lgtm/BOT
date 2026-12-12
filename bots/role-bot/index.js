const { GatewayIntentBits } = require('discord.js');

module.exports = {
  name: 'role-bot',
  tokenEnv: 'DISCORD_TOKEN',
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  commands: [require('./commands/setup-role')],
  buttons: [require('./buttons/role')],
  events: [require('./events/antiscam')],
};
