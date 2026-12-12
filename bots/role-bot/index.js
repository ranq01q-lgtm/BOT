const { GatewayIntentBits } = require('discord.js');

module.exports = {
  name: 'role-bot',
  tokenEnv: 'DISCORD_TOKEN',
  intents: [GatewayIntentBits.Guilds],
  commands: [require('./commands/setup-role')],
  buttons: [require('./buttons/role')],
};
