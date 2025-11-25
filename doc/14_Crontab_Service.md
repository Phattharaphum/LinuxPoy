
---

## 1) รวบรวม **คำสั่งทั้งหมดในสไลด์** (แบบกระชับ)

### 1.1 คำสั่ง `crontab`

```bash
crontab file          # ติดตั้ง crontab จากไฟล์
crontab mycronfile    # ตัวอย่าง ใช้ไฟล์ชื่อ mycronfile

crontab -l            # แสดง cron jobs ของ user นี้
crontab -e            # แก้ไข cron jobs ของ user นี้
crontab -r            # ลบ cron jobs ของ user นี้ทั้งหมด
```

### 1.2 ตัวอย่างบรรทัดใน crontab (รูปแบบเวลา + คำสั่ง)

```bash
0 7 * * 1 /opt/sales/bin/weekly-report
0 2 * * * /root/backupdb > /tmp/db.log 2>&1
0,30 * * * * /opt/acme/bin/half-hour-check
*/2 * * * * /opt/acme/bin/half-hour-check
0-4 * * * * /opt/acme/bin/first-five-mins
```

### 1.3 Crontab shortcuts (@reboot, @daily ฯลฯ)

```bash
@reboot  /usr/bin/prepare_env.sh
@hourly  /usr/bin/check_status.sh
@daily   /usr/bin/backup.sh
@weekly  /usr/bin/cleanup.sh
@monthly /usr/bin/generate_report.sh
@yearly  /usr/bin/rotate_logs.sh
```

ตัวอย่างโหลดจากไฟล์ `mycronfile`:

```bash
crontab mycronfile
```

ตัวอย่างเนื้อในไฟล์ `mycronfile`:

```bash
*/10 * * * * /usr/bin/check_temp.sh
@daily /home/user/cleanup.sh
```

รันตอนเครื่องบูต:

```bash
@reboot /home/user/startup.sh
```

log stdout + stderr ลงไฟล์:

```bash
0 3 * * * /home/user/backup.sh 2>&1 >> /home/user/backup.log
```

---

### 1.4 คำสั่ง `systemctl` (จัดการ service)

เช็คสถานะ service:

```bash
sudo systemctl status cron
sudo systemctl status apache2
sudo systemctl status ssh
```

เช็ค active / enabled:

```bash
systemctl is-active cron
systemctl is-enabled cron
```

สั่ง start/stop/restart:

```bash
sudo systemctl start cron
sudo systemctl stop cron
sudo systemctl restart cron
```

ดูรายการ services ที่รันอยู่:

```bash
systemctl list-units --type=service --state=running
```

### 1.5 คำสั่ง `journalctl` (ดู log ของ service)

```bash
sudo journalctl -u cron
```

---

## 2) สิ่งที่คาดว่า “ออกสอบแลบได้” + Step-by-step

### โจทย์ 1: ให้สร้าง cron job รันทุกวันตอนตี 2 แล้วเก็บ log

**เป้า:** รัน `/root/backupdb` ตอน 02:00 ทุกวัน แล้วเก็บ log ไว้ที่ `/tmp/db.log` พร้อม error

**ขั้นตอน:**

1. เปิดแก้ crontab ของ user ปัจจุบัน

   ```bash
   crontab -e
   ```
2. เพิ่มบรรทัดนี้ลงไป:

   ```bash
   0 2 * * * /root/backupdb > /tmp/db.log 2>&1
   ```
3. เซฟไฟล์แล้วออก (ใน nano: `Ctrl+O`, `Enter`, `Ctrl+X`)
4. เช็คว่าบันทึกแล้วจริงไหม

   ```bash
   crontab -l
   ```

---

### โจทย์ 2: สร้าง cron job รันทุกวันจันทร์ 07:00

**ใช้คำสั่งตัวอย่างในสไลด์**

1. เปิด crontab:

   ```bash
   crontab -e
   ```
2. เพิ่มบรรทัด:

   ```bash
   0 7 * * 1 /opt/sales/bin/weekly-report
   ```
3. เซฟ + เช็ค:

   ```bash
   crontab -l
   ```

---

### โจทย์ 3: ตั้งให้ script รันทุก 30 นาที (สองแบบ)

1. เปิด crontab:

   ```bash
   crontab -e
   ```
2. แบบใช้ list นาที:

   ```bash
   0,30 * * * * /opt/acme/bin/half-hour-check
   ```

   หรือใช้ step:

   ```bash
   */30 * * * * /opt/acme/bin/half-hour-check
   ```

   (ในสไลด์ใช้ `*/2` แปลว่า “ทุก 2 ชั่วโมง” แต่ concept เดียวกัน)
3. เซฟ + ตรวจ:

   ```bash
   crontab -l
   ```

---

### โจทย์ 4: รัน script เฉพาะ “5 นาทีแรกของทุกชั่วโมง”

1. เปิด crontab:

   ```bash
   crontab -e
   ```
2. เพิ่มบรรทัด:

   ```bash
   0-4 * * * * /opt/acme/bin/first-five-mins
   ```
3. เซฟ + เช็ค:

   ```bash
   crontab -l
   ```

---

### โจทย์ 5: ใช้ @shortcut เช่น รัน script ตอน reboot

1. เปิด crontab:

   ```bash
   crontab -e
   ```
2. เพิ่มบรรทัด:

   ```bash
   @reboot /home/user/startup.sh
   ```
3. เซฟแล้วเช็ค:

   ```bash
   crontab -l
   ```

คล้ายกันกับ:

```bash
@daily   /usr/bin/backup.sh
@weekly  /usr/bin/cleanup.sh
@monthly /usr/bin/generate_report.sh
```

---

### โจทย์ 6: โหลด cron jobs จากไฟล์ `mycronfile`

ให้สมมติว่าไฟล์ชื่อ `mycronfile` มีเนื้อหาแบบนี้:

```bash
*/10 * * * * /usr/bin/check_temp.sh
@daily /home/user/cleanup.sh
```

**ขั้นตอน:**

1. สร้างไฟล์:

   ```bash
   nano mycronfile
   ```
2. ใส่เนื้อหาด้านบน → เซฟออก
3. โหลดเข้า crontab:

   ```bash
   crontab mycronfile
   ```
4. เช็คผล:

   ```bash
   crontab -l
   ```

---

### โจทย์ 7: ลบ cron jobs ทั้งหมดของ user

1. ลบ:

   ```bash
   crontab -r
   ```
2. ลอง list ดู (น่าจะว่าง):

   ```bash
   crontab -l
   ```

   (ถ้า error “no crontab for user” แปลว่าลบสำเร็จ)

---

### โจทย์ 8: ตั้ง backup ตอนตี 3 แล้วเก็บ stdout + stderr ลงไฟล์ log

ตามตัวอย่างในสไลด์:

1. เปิด crontab:

   ```bash
   crontab -e
   ```
2. เพิ่มบรรทัด:

   ```bash
   0 3 * * * /home/user/backup.sh 2>&1 >> /home/user/backup.log
   ```
3. เซฟ + เช็ค:

   ```bash
   crontab -l
   ```

---

## กลุ่ม service / systemctl

### โจทย์ 9: เช็คสถานะ service `cron`

1. ใช้คำสั่ง:

   ```bash
   sudo systemctl status cron
   ```
2. แคปหน้าจอที่เห็น active / inactive ตามโจทย์

---

### โจทย์ 10: เช็คว่า `cron` ทำงานอยู่ไหม และ enable ตอนบูตหรือเปล่า

1. เช็ค active:

   ```bash
   systemctl is-active cron
   ```
2. เช็ค enabled:

   ```bash
   systemctl is-enabled cron
   ```

---

### โจทย์ 11: สั่ง start / stop / restart service `cron`

1. start:

   ```bash
   sudo systemctl start cron
   ```
2. stop:

   ```bash
   sudo systemctl stop cron
   ```
3. restart:

   ```bash
   sudo systemctl restart cron
   ```
4. ใช้ `status` ตรวจอีกที:

   ```bash
   sudo systemctl status cron
   ```

---

### โจทย์ 12: ดู service ที่กำลังรันอยู่ทั้งหมด

1. รัน:

   ```bash
   systemctl list-units --type=service --state=running
   ```
2. แคปหน้าจอ ตามโจทย์ให้หา service ชื่ออะไรบ้าง เป็นต้น

---

### โจทย์ 13: ดู log ของ service `cron`

1. ใช้:

   ```bash
   sudo journalctl -u cron
   ```
2. ถ้าอยากดูแค่ท้าย ๆ (option เสริมเองได้):

   ```bash
   sudo journalctl -u cron -n 50
   ```

---

### โจทย์ 14: เช็คสถานะ Apache / SSH

ตามตัวอย่างในสไลด์:

```bash
sudo systemctl status apache2
sudo systemctl status ssh
```

---

