// จุดเริ่มต้น: โหลดบอททุกตัวในโฟลเดอร์ bots/
const fs = require('node:fs');
const path = require('node:path');
const createBot = require('./core/createBot');

const botsDir = path.join(__dirname, 'bots');
for (const entry of fs.readdirSync(botsDir, { withFileTypes: true })) {
  if (entry.isDirectory()) createBot(require(path.join(botsDir, entry.name)));
}
