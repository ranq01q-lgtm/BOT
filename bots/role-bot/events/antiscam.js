const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { Events, PermissionFlagsBits } = require('discord.js');
const config = require('../antiscam-config');

const sha = buffer => crypto.createHash('sha256').update(buffer).digest('hex');

const imageDir = path.join(__dirname, '../scam-images');
const blocked = new Set(fs.readdirSync(imageDir)
  .filter(f => /\.(png|jpe?g|webp|gif)$/i.test(f))
  .map(f => sha(fs.readFileSync(path.join(imageDir, f)))));

const recent = new Map(); // ผู้ใช้ -> ข้อความที่มีรูป/ลิงก์ล่าสุด
const handling = new Set();

async function hasScamImage(message) {
  if (!blocked.size) return false;
  for (const file of message.attachments.values()) {
    if (!file.contentType?.startsWith('image/') || file.size > 10_000_000) continue;
    const res = await fetch(file.url);
    if (res.ok && blocked.has(sha(Buffer.from(await res.arrayBuffer())))) return true;
  }
  return false;
}

function isSpreading(message) {
  const key = `${message.guildId}:${message.author.id}`;
  const now = Date.now();
  const list = (recent.get(key) ?? []).filter(m => now - m.time < config.spamWindowMs);
  list.push({ time: now, channelId: message.channelId });
  recent.set(key, list);
  return new Set(list.map(m => m.channelId)).size >= config.spamChannels;
}

// ลบข้อความของผู้ใช้ย้อนหลังในทุกห้อง (ตรวจ 100 ข้อความล่าสุดของแต่ละห้อง)
async function purge(guild, userId) {
  const since = Date.now() - config.deleteSeconds * 1000;
  for (const channel of guild.channels.cache.values()) {
    if (!channel.isTextBased()) continue;
    try {
      const messages = await channel.messages.fetch({ limit: 100 });
      const mine = messages.filter(m => m.author.id === userId && m.createdTimestamp > since);
      if (mine.size) await channel.bulkDelete(mine, true);
    } catch {
      // ข้ามห้องที่บอทไม่มีสิทธิ์
    }
  }
}

async function execute(message) {
  if (!message.inGuild() || message.author.bot || message.webhookId) return;
  const member = message.member ?? await message.guild.members.fetch(message.author.id);
  // ไม่ตรวจเจ้าของเซิร์ฟและทีมงาน
  if (member.id === message.guild.ownerId ||
      member.permissions.has(PermissionFlagsBits.ManageMessages)) return;

  const hasMedia = message.attachments.size > 0 || /https?:\/\//i.test(message.content);
  let reason;
  if (hasMedia && /@(everyone|here)/.test(message.content)) reason = 'แท็กทุกคนพร้อมรูป/ลิงก์';
  else if (hasMedia && isSpreading(message)) reason = 'ส่งรูป/ลิงก์หลายห้องติดกัน';
  else if (await hasScamImage(message)) reason = 'ตรงกับรูปสแกมที่บันทึกไว้';
  if (!reason) return;

  await message.delete().catch(() => {});
  const key = `${message.guildId}:${member.id}`;
  if (handling.has(key)) return;
  handling.add(key);

  let result = 'เตะออกและลบข้อความแล้ว';
  try {
    if (!member.kickable) {
      result = 'ลบได้แค่ข้อความนี้ เตะไม่ได้ (ตรวจสิทธิ์และลำดับยศของบอท)';
    } else {
      await member.send(`บัญชีของคุณส่งข้อความต้องสงสัยใน ${message.guild.name} จึงถูกเตะออก กรุณาเปลี่ยนรหัสผ่านและเปิด 2FA`).catch(() => {});
      await member.kick(reason);
      await purge(message.guild, member.id);
    }
    const log = message.guild.channels.cache.find(c => c.name === config.logChannel && c.isTextBased());
    await log?.send({ content: `🛡️ <@${member.id}> (${member.user.tag}): ${reason} → ${result}`, allowedMentions: { parse: [] } });
  } finally {
    setTimeout(() => handling.delete(key), 10_000);
  }
}

module.exports = { name: Events.MessageCreate, execute };
