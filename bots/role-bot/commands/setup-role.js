const {
  MessageFlags, PermissionFlagsBits, SlashCommandBuilder,
  ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder,
} = require('discord.js');
const config = require('../config');

const data = new SlashCommandBuilder()
  .setName('setup-role')
  .setDescription('สร้างข้อความพร้อมปุ่มรับยศ')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
  .addStringOption(o => o.setName('message').setDescription('ข้อความเหนือปุ่ม').setRequired(true))
  .addRoleOption(o => o.setName('role1').setDescription('ยศที่ 1').setRequired(true));
for (let i = 2; i <= 5; i++) {
  command.addRoleOption(o => o.setName(`role${i}`).setDescription(`ยศที่ ${i}`));
}

// ยศที่มีสิทธิ์เหล่านี้ ห้ามแจกผ่านปุ่ม
const DANGEROUS = [
  'Administrator', 'ManageGuild', 'ManageRoles', 'ManageChannels',
  'ManageWebhooks', 'ManageMessages', 'BanMembers', 'KickMembers',
  'ModerateMembers', 'MentionEveryone',
];

async function execute(interaction) {
  const { guild, member } = interaction;
  const roles = [];
  for (let i = 1; i <= 5; i++) {
    const role = interaction.options.getRole(`role${i}`);
    if (role && !roles.some(r => r.id === role.id)) roles.push(role);
  }

  const bad = roles.find(r =>
    r.id === guild.id || r.managed || !r.editable ||
    DANGEROUS.some(p => r.permissions.has(PermissionFlagsBits[p])) ||
    (guild.ownerId !== member.id && member.roles.highest.comparePositionTo(r) <= 0));

  if (bad) {
    return interaction.reply({
      content: `ใช้ยศ "${bad.name}" ไม่ได้: ยศของบอทและของคุณต้องอยู่สูงกว่า และต้องไม่ใช่ยศแอดมิน`,
      flags: MessageFlags.Ephemeral,
    });
  }

  const row = new ActionRowBuilder().addComponents(
    roles.map((r, i) => new ButtonBuilder()
      .setCustomId(`role:${r.id}`)
      .setLabel(`รับยศ ${r.name}`.slice(0, 80))
      .setEmoji(config.buttons[i].emoji)
      .setStyle(ButtonStyle[config.buttons[i].style])));

  const list = roles.map((r, i) => `> ${config.buttons[i].emoji} ┃ <@&${r.id}>`).join('\n');

  const embed = new EmbedBuilder()
    .setTitle(config.title)
    .setDescription(`${interaction.options.getString('message')}\n\n${list}`)
    .setColor(config.color)
    .setThumbnail(guild.iconURL())
    .setFooter({ text: config.footer });
  if (config.banner) embed.setImage(config.banner);

  await interaction.channel.send({ embeds: [embed], components: [row] });
  await interaction.reply({ content: 'สร้างปุ่มเรียบร้อย', flags: MessageFlags.Ephemeral });
}

module.exports = { data, execute };
