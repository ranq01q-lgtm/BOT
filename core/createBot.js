const { Client, Events, MessageFlags } = require('discord.js');

module.exports = function createBot({ name, tokenEnv, intents, commands = [], buttons = [], events = [] }) {
  const token = process.env[tokenEnv];
  if (!token) return console.warn(`[${name}] ข้าม: ไม่พบ ${tokenEnv}`);

  const client = new Client({ intents });
  const register = guild =>
    guild.commands.set(commands.map(c => c.data)).catch(console.error);

  client.once(Events.ClientReady, async c => {
    console.log(`[${name}] ออนไลน์แล้ว: ${c.user.tag}`);
    for (const guild of c.guilds.cache.values()) await register(guild);
  });
  client.on(Events.GuildCreate, register);

  for (const event of events) {
    client.on(event.name, (...args) =>
      Promise.resolve(event.execute(...args)).catch(err => console.error(`[${name}]`, err)));
  }

  client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.inCachedGuild()) return;
    try {
      if (interaction.isChatInputCommand()) {
        await commands.find(c => c.data.name === interaction.commandName)?.execute(interaction);
      } else if (interaction.isButton()) {
        await buttons.find(b => interaction.customId.startsWith(`${b.prefix}:`))?.execute(interaction);
      }
    } catch (err) {
      console.error(`[${name}]`, err);
      const msg = { content: '⚠️ เกิดข้อผิดพลาด ตรวจสอบสิทธิ์ของบอท', flags: MessageFlags.Ephemeral };
      await (interaction.deferred || interaction.replied
        ? interaction.followUp(msg) : interaction.reply(msg)).catch(() => {});
    }
  });

  client.login(token).catch(err => console.error(`[${name}] ล็อกอินไม่ได้:`, err.message));
};
