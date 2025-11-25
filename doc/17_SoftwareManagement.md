

---

## 1) รวบรวมคำสั่งทั้งหมดจากสไลด์

### กลุ่ม `dpkg` (จัดการ .deb แบบ manual)

```bash
dpkg -l
dpkg -L package
dpkg -i package.deb
dpkg -r package

sudo dpkg -i vlc_3.0.16-1build7_amd64.deb.deb
sudo dpkg -l
sudo dpkg -L vlc
sudo dpkg -r vlc
sudo dpkg --configure -a
```

> ในแลบส่วนใหญ่ ให้ใช้ `sudo` นำหน้าเกือบทุกคำสั่งที่แตะระบบ

---

### กลุ่ม `apt` (ตัวหลัก ใช้บ่อยสุด)

```bash
apt update
apt upgrade

apt install package
apt search string
apt show package

apt remove package
apt purge package

sudo apt update
sudo apt install vlc
apt search ssh
apt search vlc
apt show vlc
sudo apt purge vlc

sudo apt --fix-broken install
sudo apt -f install
apt show <package>
```

---

## 2) สิ่งที่ “ออกสอบแลบ” ได้ + ขั้นตอนแบบ step-by-step

ด้านล่างคือไอเดียโจทย์แลบ + วิธีทำทีละขั้น เอาไปซ้อมรันจริงใน VM ได้เลย

---

### Lab 1: ติดตั้งโปรแกรมจากไฟล์ `.deb` ด้วย `dpkg`

**โจทย์ตัวอย่าง:**
ให้ติดตั้งโปรแกรม `vlc` จากไฟล์ `vlc_3.0.16-1build7_amd64.deb.deb` แล้วตรวจสอบไฟล์ที่ติดตั้ง จากนั้นให้ลบโปรแกรม

**ขั้นตอน:**

1. ไปที่โฟลเดอร์ที่มีไฟล์ `.deb`

   ```bash
   cd /path/to/download
   ```

2. ติดตั้งแพ็กเกจจากไฟล์ `.deb`

   ```bash
   sudo dpkg -i vlc_3.0.16-1build7_amd64.deb.deb
   ```

3. ดูรายการแพ็กเกจที่ติดตั้งทั้งหมด (เช็คว่ามี `vlc` หรือไม่)

   ```bash
   dpkg -l
   ```

4. แสดงไฟล์ทั้งหมดที่อยู่ในแพ็กเกจ `vlc`

   ```bash
   dpkg -L vlc
   ```

5. ลบแพ็กเกจ `vlc` ออกจากระบบ

   ```bash
   sudo dpkg -r vlc
   ```

---

### Lab 2: ใช้ `apt` ติดตั้ง/ค้นหา/ดูข้อมูล/ลบแพ็กเกจ

**โจทย์ตัวอย่าง:**
ให้ update ระบบ, ติดตั้ง `vlc`, ค้นหาแพ็กเกจที่เกี่ยวกับ `ssh`, แสดงข้อมูลแพ็กเกจ `vlc` จากนั้นลบแบบ purge

**ขั้นตอน:**

1. อัปเดตข้อมูลแพ็กเกจใน repo

   ```bash
   sudo apt update
   ```

2. อัปเกรดแพ็กเกจทั้งหมด (ถ้าโจทย์สั่ง)

   ```bash
   sudo apt upgrade
   ```

3. ติดตั้งแพ็กเกจ `vlc`

   ```bash
   sudo apt install vlc
   ```

4. ค้นหาแพ็กเกจที่เกี่ยวกับ `ssh`

   ```bash
   apt search ssh
   ```

5. ค้นหาแพ็กเกจ `vlc`

   ```bash
   apt search vlc
   ```

6. แสดงข้อมูลรายละเอียดแพ็กเกจ `vlc`

   ```bash
   apt show vlc
   ```

7. ลบ `vlc` แบบลบไฟล์ config ด้วย (purge)

   ```bash
   sudo apt purge vlc
   ```

> บางข้ออาจให้แค่ `apt remove vlc` (ลบโปรแกรมแต่ยังเก็บ config) หรือให้ใช้ `apt purge` ต้องจำความต่างไว้ แต่ในข้อสอบแลบ ส่วนใหญ่คือดูที่คำสั่งที่ใช้

---

### Lab 3: แก้ปัญหา dependency / package พังด้วย `apt` และ `dpkg`

**โจทย์ตัวอย่าง:**
หลังจากติดตั้งแพ็กเกจด้วย `dpkg -i` มี error เรื่อง dependency ให้ใช้คำสั่งแก้ไข

**ขั้นตอนพื้นฐานที่มักใช้:**

1. รัน `sudo apt update` ก่อนเพื่อ sync repo (บ่อยมาก)

   ```bash
   sudo apt update
   ```

2. ใช้คำสั่งแก้ dependency ที่พัง
   เลือกใช้ได้คำสั่งใดคำสั่งหนึ่ง (โจทย์อาจระบุชัดเลย):

   ```bash
   sudo apt --fix-broken install
   # หรือ
   sudo apt -f install
   ```

3. ถ้ามีปัญหาว่าแพ็กเกจ configure ไม่เสร็จ ให้รัน

   ```bash
   sudo dpkg --configure -a
   ```

4. ถ้าโจทย์ให้ “ดูข้อมูลแพ็กเกจที่มีปัญหา”

   ```bash
   apt show <package>
   ```

   แล้วแทน `<package>` ด้วยชื่อจริง เช่น

   ```bash
   apt show vlc
   ```

---

### Lab 4: เปรียบเทียบการใช้ `dpkg` กับ `apt` (แบบปฏิบัติ)

**โจทย์ตัวอย่าง:**
ให้ติดตั้งโปรแกรมเดียวกัน 2 วิธี

1. ด้วย `apt` จาก repository
2. ด้วย `dpkg` จากไฟล์ `.deb`

**วิธีทำ (แบบสั้น ๆ):**

**แบบที่ 1: ใช้ `apt`**

1. อัปเดต repo

   ```bash
   sudo apt update
   ```

2. ติดตั้งแพ็กเกจ (เช่น `vlc`)

   ```bash
   sudo apt install vlc
   ```

3. ลบออกด้วย apt (โจทย์อาจให้ใช้ remove หรือ purge)

   ```bash
   sudo apt remove vlc
   # หรือ
   sudo apt purge vlc
   ```

**แบบที่ 2: ใช้ `dpkg`**

1. สมมติไฟล์ `.deb` อยู่ในโฟลเดอร์ Downloads

   ```bash
   cd ~/Downloads
   ```

2. ติดตั้งจากไฟล์ `.deb`

   ```bash
   sudo dpkg -i vlc_3.0.16-1build7_amd64.deb.deb
   ```

3. ถ้า dependency พัง ให้ตามด้วย

   ```bash
   sudo apt -f install
   ```

4. ลบแพ็กเกจด้วย `dpkg`

   ```bash
   sudo dpkg -r vlc
   ```

---

### Lab 5: โจทย์รวมคำสั่ง `apt` + รายงานผล

**โจทย์ตัวอย่าง:**

1. ใช้คำสั่ง `apt` หาแพ็กเกจที่เกี่ยวกับ `ssh`
2. ติดตั้งแพ็กเกจ `openssh-server`
3. แสดงข้อมูลแพ็กเกจ `openssh-server`
4. ลบแพ็กเกจแบบ keep config (remove ไม่ใช่ purge)

**ขั้นตอน:**

1. ค้นหาแพ็กเกจที่มีคำว่า `ssh`

   ```bash
   apt search ssh
   ```

2. ติดตั้ง `openssh-server`

   ```bash
   sudo apt install openssh-server
   ```

3. แสดงข้อมูลแพ็กเกจ `openssh-server`

   ```bash
   apt show openssh-server
   ```

4. ลบแบบไม่ลบไฟล์ config

   ```bash
   sudo apt remove openssh-server
   ```

---


