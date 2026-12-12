const { MessageFlags } = require('discord.js');

async function execute(interaction) {
  // รับการกดปุ่มแบบเงียบ ไม่ส่งข้อความตอบกลับ
  await interaction.deferUpdate();
  const role = interaction.guild.roles.cache.get(interaction.customId.split(':')[1]);
  if (!role || !role.editable) {
    // แจ้งเฉพาะตอนมีปัญหา
    return interaction.followUp({
      content: '⚠️ ให้ยศนี้ไม่ได้ กรุณาแจ้งแอดมิน',
      flags: MessageFlags.Ephemeral,
    });
  }
  const { roles } = interaction.member;
  if (roles.cache.has(role.id)) await roles.remove(role);
  else await roles.add(role);
}

module.exports = { prefix: 'role', execute };
