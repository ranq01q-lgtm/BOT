module.exports = {
  logChannel: 'mod-log', // ชื่อห้องแจ้งเตือนแอดมิน
  deleteSeconds: 24 * 60 * 60, // ลบข้อความย้อนหลัง (สูงสุด 14 วัน = 1209600)
  spamChannels: 3, // ส่งรูป/ลิงก์ครบกี่ห้อง
  spamWindowMs: 60 * 1000, // ภายในเวลาเท่าไร
};
