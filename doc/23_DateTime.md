
---

## 1) รวม **คำสั่ง Linux ทั้งหมดในสไลด์** (แบบสั้น ๆ)

### กลุ่ม date / cal

```bash
date
date "+%Y-%m-%d %H:%M:%S"
sudo date -s '2025-11-10 21:30:00'

cal
cal 2005
```

### กลุ่ม hwclock (Hardware Clock / RTC)

```bash
sudo hwclock --show
sudo hwclock --systohc      # sync system → RTC
sudo hwclock --hctosys      # sync RTC → system
sudo hwclock --set --date="YYYY-MM-DD HH:MM:SS"
```

### กลุ่ม timedatectl / time zone / NTP

```bash
timedatectl
timedatectl list-timezones
sudo timedatectl set-timezone <your time zone>
sudo timedatectl set-ntp on
timedatectl timesync-status
```

เช่นถ้าใช้โซนไทย:

```bash
sudo timedatectl set-timezone Asia/Bangkok
```

### กลุ่มแก้ config NTP (timesyncd)

เปิดไฟล์ config:

```bash
sudo nano /etc/systemd/timesyncd.conf
```

ตัวอย่างเนื้อหาในไฟล์ (Thailand NTP pool): 

```ini
[Time]
NTP=2.th.pool.ntp.org 1.th.pool.ntp.org 0.th.pool.ntp.org
FallbackNTP=asia.pool.ntp.org time.google.com
RootDistanceMaxSec=5
PollIntervalMinSec=32
PollIntervalMaxSec=2048
```

### กลุ่ม systemd / service

```bash
sudo systemctl restart systemd-timesyncd
sudo systemctl enable systemd-timesyncd
systemctl status systemd-timesyncd
```

---

## 2) โจทย์ Lab ที่มีโอกาสออก + วิธีทำ step-by-step

### Lab 1: แสดงวันเวลา และตั้งเวลาระบบเอง

**โจทย์ตัวอย่าง:**

1. แสดงเวลาปัจจุบัน
2. แสดงเวลาในรูปแบบ `YYYY-MM-DD HH:MM:SS`
3. ตั้งเวลาระบบเป็นวันที่/เวลาที่กำหนด แล้วตรวจสอบ

**วิธีทำ**

```bash
# 1) ดูวันเวลา
date

# 2) format สวย ๆ
date "+%Y-%m-%d %H:%M:%S"

# 3) ตั้งเวลา (ตัวอย่าง)
sudo date -s '2025-11-10 21:30:00'

# 4) เช็กอีกที
date
```

---

### Lab 2: ใช้ cal ดูปฏิทิน

**โจทย์ตัวอย่าง:**

1. แสดงปฏิทินเดือนปัจจุบัน
2. แสดงปฏิทินทั้งปี 2005

**วิธีทำ**

```bash
# 1) ปฏิทินเดือนนี้
cal

# 2) ปฏิทินปี 2005
cal 2005
```

---

### Lab 3: จัดการ Hardware Clock (RTC)

**โจทย์ตัวอย่าง:**

1. แสดงค่า Hardware Clock
2. sync เวลาระบบไปหา Hardware Clock
3. sync กลับจาก Hardware Clock → System Clock
4. ตั้งค่า Hardware Clock เป็นเวลาที่กำหนด

**วิธีทำ**

```bash
# 1) ดู hardware clock
sudo hwclock --show

# 2) sync system → RTC
sudo hwclock --systohc

# 3) sync RTC → system
sudo hwclock --hctosys

# 4) ตั้ง hardware clock เอง (ตัวอย่างเวลา)
sudo hwclock --set --date="2025-11-10 21:30:00"

# 5) ตรวจสอบอีกครั้ง
sudo hwclock --show
```

---

### Lab 4: ตั้ง Time Zone ให้เป็น Asia/Bangkok

**โจทย์ตัวอย่าง:**

1. ดู time zone ปัจจุบัน
2. แสดงรายชื่อ time zone ทั้งหมด
3. ตั้ง timezone เป็น Asia/Bangkok
4. ตรวจสอบอีกครั้ง

**วิธีทำ**

```bash
# 1) ดูสถานะวันเวลา+timezone
timedatectl

# 2) list timezones
timedatectl list-timezones   # (เลื่อนหา Asia/Bangkok)

# 3) ตั้ง timezone เป็น Asia/Bangkok
sudo timedatectl set-timezone Asia/Bangkok

# 4) ตรวจสอบ
timedatectl
```

---

### Lab 5: เปิดใช้ NTP sync ด้วย timedatectl

**โจทย์ตัวอย่าง:**

1. ตรวจสอบสถานะ NTP
2. เปิด NTP ให้ sync อัตโนมัติ
3. เช็กสถานะการ sync

**วิธีทำ**

```bash
# 1) ดูสถานะ
timedatectl

# 2) ถ้า NTP ไม่ active → เปิด
sudo timedatectl set-ntp on

# 3) ตรวจสอบอีกครั้ง
timedatectl

# 4) ดูรายละเอียดการ sync
timedatectl timesync-status
```

---

### Lab 6: แก้ `/etc/systemd/timesyncd.conf` ให้ใช้ Thailand NTP pool

**โจทย์ตัวอย่าง:**
แก้ config ให้ใช้เซิร์ฟเวอร์ `2.th.pool.ntp.org 1.th.pool.ntp.org 0.th.pool.ntp.org` และตั้ง FallbackNTP ตามตัวอย่าง จากนั้น restart service และเช็กสถานะ

**วิธีทำ**

```bash
# 1) เปิดไฟล์ config
sudo nano /etc/systemd/timesyncd.conf
```

**ใน nano** (แก้ให้มีแบบนี้ในส่วน [Time]):

```ini
[Time]
NTP=2.th.pool.ntp.org 1.th.pool.ntp.org 0.th.pool.ntp.org
FallbackNTP=asia.pool.ntp.org time.google.com
RootDistanceMaxSec=5
PollIntervalMinSec=32
PollIntervalMaxSec=2048
```

เซฟไฟล์แล้วออก (กด `Ctrl+O` → Enter → `Ctrl+X`)

```bash
# 2) restart service
sudo systemctl restart systemd-timesyncd

# 3) enable ให้รันตอนบู๊ต
sudo systemctl enable systemd-timesyncd

# 4) ดูสถานะ service
systemctl status systemd-timesyncd

# 5) เช็กสถานะการ sync
timedatectl timesync-status
```

---

### Lab 7: รวมตรวจสอบทุกอย่าง

**โจทย์ตัวอย่าง:**
ให้แคปหน้าจอ output ของ

* `date`
* `timedatectl`
* `timedatectl timesync-status`
* `systemctl status systemd-timesyncd`

**วิธีทำ**

```bash
date
timedatectl
timedatectl timesync-status
systemctl status systemd-timesyncd
```

แคปจอแต่ละคำสั่งส่งได้เลย 😆

---

