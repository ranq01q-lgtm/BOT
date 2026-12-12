# Discord Bots

```
index.js            โหลดบอททุกตัว
core/createBot.js   ระบบกลางที่ใช้ร่วมกัน
bots/role-bot/      บอทปุ่มรับยศ
  config.js         สี อีโมจิ ข้อความ
  commands/         คำสั่ง /
  buttons/          การทำงานของปุ่ม
```

## เพิ่มบอทใหม่
1. คัดลอกโฟลเดอร์ `bots/role-bot` แล้วตั้งชื่อใหม่
2. แก้ `name`, `tokenEnv` (เช่น `MUSIC_TOKEN`), `commands`, `buttons` ใน `index.js`
3. เพิ่มตัวแปรชื่อเดียวกับ `tokenEnv` ใน Railway
