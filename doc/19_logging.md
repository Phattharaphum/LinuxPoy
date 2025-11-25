
---

## 1) รู้ตำแหน่งไฟล์ log หลัก (แค่จำ path)

* `/var/log/syslog` – log ระบบรวม ๆ
* `/var/log/auth.log` – log การ login / sudo
* `/var/log/kern.log` – kernel
* `/var/log/dmesg` – boot / hardware
* `/var/log/apt/` – การลง package
* `/var/log/Xorg.0.log` – display (X)



---

## 2) คำสั่งดูไฟล์ log แบบพื้นฐาน

```bash
cat /var/log/syslog              # เปิดทั้งไฟล์
less /var/log/syslog             # เปิดอ่านแบบเลื่อนขึ้นลงได้
tail -f /var/log/syslog          # ดู log ไหล real-time
grep 'error' /var/log/syslog     # หาเฉพาะบรรทัดที่มีคำว่า error
```

---

## 3) ใช้ `journalctl` ดู log ของ systemd

```bash
journalctl                       # ดู journal ทั้งหมด
journalctl --list-boots          # list boot ทั้งหมด
journalctl -b                    # log ของ boot ปัจจุบัน
journalctl -b -1                 # boot ก่อนหน้า
journalctl -b -2                 # ย้อน 2 boot
```

---

## 4) Filter log ตาม priority (-p)

รูปแบบ:

```bash
journalctl -p <PRIORITY>
journalctl -p <FROM>..<TO>
```

ตัวอย่าง:

```bash
journalctl -p err                # เอาตั้งแต่ error ขึ้นไป (3..0)
journalctl -p 3                  # เหมือนด้านบน

journalctl -p "warning".."err"   # ระหว่าง warning ถึง error
journalctl -p 3 -b               # errors..critical ของ boot ปัจจุบัน
```

Priority level ที่เกี่ยวกับคำสั่งในสไลด์:

* `err` = 3
* `warning` = 4
  (ตัวอื่นก็มีแต่ไม่ต้องท่องเยอะในที่นี้) 

---

## 5) Filter log ตามเวลา

รูปแบบ (ในสไลด์เขียน `journal` แต่ของจริงใช้ `journalctl`):

```bash
journalctl --since <เวลา> [--until <เวลา>]
```

ตัวอย่าง:

```bash
journalctl --since '2025-10-01' --until '2025-10-27'
journalctl --since '1 hour ago'
journalctl --since yesterday
```

---

## 6) Filter log ตาม service / unit

รูปแบบ:

```bash
journalctl -u <service หรือ unit>
```

ตัวอย่าง:

```bash
journalctl -u ssh.service
journalctl -u nginx
journalctl -u mysql
```

---

## 7) Filter log ตาม tag (-t)

รูปแบบ:

```bash
journalctl -t <TAG>
```

ตัวอย่าง:

```bash
journalctl -t kernel
journalctl -t sudo
journalctl -t login
```

---

## 8) จำกัดจำนวน, กลับลำดับ, follow

```bash
journalctl -n 20        # เอา 20 บรรทัดสุดท้าย
journalctl -r           # เรียงจากใหม่ไปเก่า
journalctl -f           # ดูไหล real-time (เหมือน tail -f)
```

---

## 9) จัดการขนาด log ของ systemd

```bash
journalctl --disk-usage          # ดูใช้พื้นที่เท่าไหร่
journalctl --vacuum-size=1G      # ลด log เหลือประมาณ 1GB
journalctl --vacuum-time=1years  # ลบ log ที่เก่ากว่า 1 ปี
```

---

## 10) logrotate (จัดการการหมุน log file)

เช็ก version:

```bash
logrotate --version
```

ไฟล์ config หลัก:

```bash
/etc/logrotate.conf
```

ตัวอย่าง block ในสไลด์:

```conf
/var/log/syslog {
    rotate 7
    daily
    compress
    missingok
    notifempty
}
```

ความหมาย (สั้น ๆ พอ):

* `rotate 7` = เก็บไฟล์เก่า 7 รุ่น
* `daily` = หมุนทุกวัน
* `compress` = บีบอัดไฟล์เก่า เป็น `.gz`
* `missingok` = ไม่มีไฟล์ก็ไม่ error
* `notifempty` = ถ้าไฟล์ว่างไม่ต้อง rotate

---

## 11) ใช้ `logger` สร้าง log เอง

รูปแบบ:

```bash
logger [OPTIONS] message
```

options สำคัญ:

```bash
-p FACILITY.LEVEL
-t TAG
```

ตัวอย่างพื้นฐาน:

```bash
logger
logger "System backup completed successfully."
```

เช็คใน syslog:

```bash
tail /var/log/syslog
```

ตัวอย่างดูเฉพาะข้อความที่มีคำว่า BACKUP:

```bash
tail /var/log/syslog | grep BACKUP
```

ใช้ tag แล้วดูด้วย `journalctl -t`:

```bash
logger -t BACKUP "System backup completed successfully."
journalctl -t BACKUP
```

ใช้ facility + level เขียนไปที่ auth log:

```bash
tail /var/log/auth.log
logger -p auth.crit "Critical User Authentication"
```



---

## 12) สรุปเป็นชุด “ท่าออกสอบ lab” + step-by-step

### 12.1 โจทย์: ดู system log แบบพื้นฐาน

**Step:**

1. ดูไฟล์ log หลัก:

   ```bash
   ls /var/log
   ```
2. เปิดไฟล์ syslog:

   ```bash
   less /var/log/syslog
   ```
3. หาเฉพาะบรรทัดที่มี error:

   ```bash
   grep 'error' /var/log/syslog
   ```
4. ดู log ไหล real-time:

   ```bash
   tail -f /var/log/syslog
   ```

---

### 12.2 โจทย์: ดู log ของ boot ปัจจุบัน & boot ก่อนหน้า

**Step:**

1. เช็ก boot ทั้งหมด:

   ```bash
   journalctl --list-boots
   ```
2. ดู log ของ boot ปัจจุบัน:

   ```bash
   journalctl -b
   ```
3. ดู boot ก่อนหน้า:

   ```bash
   journalctl -b -1
   ```

---

### 12.3 โจทย์: หา error/critical จาก journal

**Step:**

1. ดู log ระดับ error ขึ้นไปทั้งหมด:

   ```bash
   journalctl -p err
   # หรือ
   journalctl -p 3
   ```
2. ถ้าโจทย์บอกให้ดูเฉพาะ boot ปัจจุบัน:

   ```bash
   journalctl -p 3 -b
   ```
3. ถ้าอยากดูตั้งแต่ warning ถึง error:

   ```bash
   journalctl -p "warning".."err"
   ```

---

### 12.4 โจทย์: Filter log ตามเวลา

**Step:**

1. ดู log ช่วงวันที่กำหนด:

   ```bash
   journalctl --since '2025-10-01' --until '2025-10-27'
   ```
2. ดู log ย้อน 1 ชม.:

   ```bash
   journalctl --since '1 hour ago'
   ```
3. ดู log ตั้งแต่เมื่อวาน:

   ```bash
   journalctl --since yesterday
   ```

---

### 12.5 โจทย์: ดู log ของ service/daemon เฉพาะตัว

**Step:**

1. ถ้าโจทย์ให้ดู log ssh:

   ```bash
   journalctl -u ssh.service
   ```
2. ถ้าโจทย์เกี่ยวกับ nginx:

   ```bash
   journalctl -u nginx
   ```
3. ถ้าเป็น mysql:

   ```bash
   journalctl -u mysql
   ```

---

### 12.6 โจทย์: ใช้ tag + follow log

**Step:**

1. ดู log ตาม tag ที่กำหนด (เช่น sudo):

   ```bash
   journalctl -t sudo
   ```
2. ดู log 20 บรรทัดล่าสุด แบบเรียงใหม่ไปเก่า:

   ```bash
   journalctl -n 20 -r
   ```
3. ถ้าให้ดู real-time ด้วย journalctl:

   ```bash
   journalctl -f
   ```

---

### 12.7 โจทย์: เคลียร์ / จำกัดพื้นที่ log ของ systemd

**Step:**

1. เช็ก disk usage:

   ```bash
   journalctl --disk-usage
   ```
2. จำกัดให้อยู่ใน 1GB:

   ```bash
   journalctl --vacuum-size=1G
   ```
3. ลบ log ที่เกิน 1 ปี:

   ```bash
   journalctl --vacuum-time=1years
   ```

---

### 12.8 โจทย์: ปรับ logrotate ของ /var/log/syslog

**Step:**

1. เปิด config:

   ```bash
   sudo nano /etc/logrotate.conf
   ```
2. เพิ่ม/แก้ block ให้เป็น (ตามสไลด์):

   ```conf
   /var/log/syslog {
       rotate 7
       daily
       compress
       missingok
       notifempty
   }
   ```
3. (ถ้าให้ test logrotate) รัน:

   ```bash
   sudo logrotate --version    # แค่เช็ก version
   # หรือ lab บางทีใช้:
   # sudo logrotate -f /etc/logrotate.conf
   ```

---

### 12.9 โจทย์: ใช้ logger เขียน log + ตรวจในไฟล์

**เคส 1: logger ธรรมดาเข้า syslog**

**Step:**

1. เขียนข้อความ:

   ```bash
   logger "System backup completed successfully."
   ```
2. ไปดูท้าย syslog:

   ```bash
   tail /var/log/syslog
   ```
3. ถ้าโจทย์ให้ filter ด้วยคำว่า BACKUP:

   ```bash
   tail /var/log/syslog | grep BACKUP
   ```

---

**เคส 2: ใช้ tag BACKUP แล้วดูด้วย journalctl**

**Step:**

1. เขียน log พร้อม tag:

   ```bash
   logger -t BACKUP "System backup completed successfully."
   ```
2. ดูผ่าน tag:

   ```bash
   journalctl -t BACKUP
   ```

---

**เคส 3: เขียน log ไปยัง auth ด้วย facility.level**

**Step:**

1. เขียน log แบบ critical ไปที่ auth:

   ```bash
   logger -p auth.crit "Critical User Authentication"
   ```
2. ดูใน auth log:

   ```bash
   tail /var/log/auth.log
   ```

---


