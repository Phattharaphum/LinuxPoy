

---

## 1) รวม **ทุกคำสั่งในสไลด์นี้** (แบบกระชับ)

```bash
# เช็กปัญหาแพ็กเกจ / dpkg
apt-get check
sudo apt-check

# ลบ lock file ของ apt/dpkg
sudo rm /var/lib/apt/lists/lock
sudo rm /var/cache/apt/archives/lock
sudo rm /var/lib/dpkg/lock

# kill process ที่ค้าง
kill <pid>
kill -9 <pid>

# หาว่า process apt ตัวไหนรันอยู่
ps aux | grep apt

# ตัวอย่างติดตั้ง package จาก repository
sudo apt install vlc

# workflow apt ทั่วไป
sudo apt update
sudo apt install package
dpkg

# ดูไฟล์แหล่ง repo
cat /etc/apt/sources.list
ls /etc/apt/sources.list.d/

# ตัวอย่างติดตั้งเวอร์ชันที่ base repo ไม่มี
sudo apt install python3.12
sudo apt install python2

# เพิ่ม PPA แบบปกติ
sudo apt-add-repository ppa:<owner>/<repo>
sudo apt update
sudo apt install python3.11

sudo add-apt-repository ppa:deadsnakes/ppa
sudo apt update
sudo apt install python3.12

# ถ้าไม่มีคำสั่ง add-apt-repository
sudo apt install software-properties-common

# วิธีเพิ่ม repo แบบใช้ key เอง
sudo apt-key list
wget -qO - KEY_URL > [pgp-key]
sudo apt-key add [pgp-key]
sudo add-apt-repository 'DOWNLOAD_URL'
sudo apt update
sudo apt install [software]

# ถ้าไม่มีคำสั่ง wget
sudo apt install wget

# ติดตั้ง Google Chrome
wget -qO - https://dl.google.com/linux/linux_signing_key.pub > googlekey.pgp
sudo apt-key add googlekey.pgp
sudo add-apt-repository 'deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main'
ls -l /etc/apt/sources.list.d/
sudo apt update
sudo apt install google-chrome-stable

# ลบ/เอา repository (PPA) ออก
sudo add-apt-repository --remove ppa:<name>
sudo add-apt-repository --remove ppa:deadsnakes/ppa
sudo apt update

# ลบ key และไฟล์ repo เอง
sudo apt-key del <keyid>
sudo rm /etc/apt/sources.list.d/<name>-ppa.list
sudo apt update
```

---

## 2) สิ่งที่น่าจะออกสอบ lab + ขั้นตอนแบบ step-by-step

### Lab 1: แก้ปัญหา `Unable to lock /var/lib/dpkg/lock`

**เป้าหมาย:** เคลียร์ lock file ที่ทำให้ใช้ `apt` ไม่ได้

```bash
# 1. ลบ lock ของ apt list
sudo rm /var/lib/apt/lists/lock

# 2. ลบ lock ของ cache
sudo rm /var/cache/apt/archives/lock

# 3. ลบ lock ของ dpkg
sudo rm /var/lib/dpkg/lock

# 4. หา process apt ที่ยังรัน แล้วเอา pid มาดู
ps aux | grep apt

# 5. kill process ที่ยังค้าง (เช่น pid = 1234)
kill 1234
# ถ้ายังไม่ตาย ค่อย -9
kill -9 1234

# 6. ทดสอบ apt ทำงานปกติไหม
apt-get check
```

---

### Lab 2: ดูรายชื่อ repository ที่ระบบใช้

```bash
# 1. ดูไฟล์แหล่ง repository หลัก
cat /etc/apt/sources.list

# 2. ดูไฟล์ .list ของ repo เพิ่มเติม
ls /etc/apt/sources.list.d/
```

---

### Lab 3: เพิ่ม PPA `deadsnakes` แล้วติดตั้ง `python3.12`

```bash
# 1. เพิ่ม PPA deadsnakes
sudo add-apt-repository ppa:deadsnakes/ppa

# 2. อัปเดตรายการแพ็กเกจ
sudo apt update

# 3. ติดตั้ง python3.12 จาก PPA
sudo apt install python3.12
```

> ถ้าเครื่องยังไม่มี `add-apt-repository`

```bash
# ติดตั้งตัวช่วยจัดการ PPA ก่อน
sudo apt install software-properties-common
```

---

### Lab 4: เพิ่ม repository แบบใช้ key เอง และติดตั้งโปรแกรม

เช่น โจทย์ให้ KEY_URL กับ DOWNLOAD_URL มา

```bash
# 1. ดู key ที่มีอยู่ก่อน
sudo apt-key list

# 2. ดาวน์โหลด public key จาก KEY_URL
wget -qO - KEY_URL > myrepo-key.pgp

# 3. เพิ่ม key ให้ apt
sudo apt-key add myrepo-key.pgp

# 4. เพิ่ม repository จาก URL ที่โจทย์ให้
sudo add-apt-repository 'DOWNLOAD_URL'

# 5. อัปเดตแพ็กเกจ
sudo apt update

# 6. ติดตั้งโปรแกรมตามที่โจทย์บอก
sudo apt install [software]
```

ถ้าไม่มี `wget` จะโดนให้ลงเอง:

```bash
sudo apt install wget
```

---

### Lab 5: ติดตั้ง Google Chrome จาก repository ของ Google

```bash
# 1. โหลดและบันทึก signing key
wget -qO - https://dl.google.com/linux/linux_signing_key.pub > googlekey.pgp

# 2. เพิ่ม key ให้ระบบ
sudo apt-key add googlekey.pgp

# 3. เพิ่ม repository ของ Google Chrome
sudo add-apt-repository 'deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main'

# 4. เช็กว่ามีไฟล์ .list ของ chrome แล้ว
ls -l /etc/apt/sources.list.d/

# 5. อัปเดตแพ็กเกจ
sudo apt update

# 6. ติดตั้ง Google Chrome
sudo apt install google-chrome-stable
```

---

### Lab 6: ลบ PPA ที่เพิ่มไป (เช่น `deadsnakes`) ออกจากระบบ

```bash
# 1. ลบ PPA จากระบบ (วิธีหลัก)
sudo add-apt-repository --remove ppa:deadsnakes/ppa

# 2. อัปเดตแพ็กเกจอีกครั้ง
sudo apt update
```

ถ้าโจทย์ให้ลบแบบ manual:

```bash
# 3. ลบ key ตาม keyid ที่โจทย์ให้
sudo apt-key del <keyid>

# 4. ลบไฟล์ .list ของ PPA
sudo rm /etc/apt/sources.list.d/<name>-ppa.list

# 5. อัปเดตแพ็กเกจอีกครั้ง
sudo apt update
```

---

