const { MessageFlags } = require('discord.js');

async function execute(interaction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const role = interaction.guild.roles.cache.get(interaction.customId.split(':')[1]);
  if (!role || !role.editable) {
    return interaction.editReply('ให้ยศนี้ไม่ได้ กรุณาแจ้งแอดมิน');
  }
  const { roles } = interaction.member;
  if (roles.cache.has(role.id)) {
    await roles.remove(role);
    return interaction.editReply(`➖ ถอดยศ ${role.name} แล้ว`);
  }
  await roles.add(role);
  return interaction.editReply(`✅ คุณได้รับยศ ${role.name} แล้ว`);
}

module.exports = { prefix: 'role', execute };
