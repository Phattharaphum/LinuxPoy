
---

## 1. รวมคำสั่ง Linux ทั้งหมดที่โผล่ในสไลด์ (แบบสั้นๆ)

### กลุ่มดู process / init

```bash
ps -aux
ls -l /sbin/init
pstree
```

### กลุ่ม runlevel / systemd target

```bash
runlevel

systemctl isolate multi-user.target
systemctl isolate rescue.target          # ใช้เข้า single-user mode (จากคำถาม exercise)

sudo systemctl get-default
ls -l /etc/systemd/system/default.target

systemctl set-default multi-user.target
systemctl set-default graphical.target

ln -sf /lib/systemd/system/multi-user.target /etc/systemd/system/default.target
ln -sf /lib/systemd/system/graphical.target /etc/systemd/system/default.target
```

### กลุ่ม shutdown / reboot

```bash
/sbin/shutdown [-r|-h] time "message"

# ตัวอย่างที่ใช้ได้จริง
sudo /sbin/shutdown -r now "reboot now"
sudo /sbin/shutdown -h now "poweroff now"
sudo /sbin/shutdown -r +10 "reboot in 10 minutes"
sudo /sbin/shutdown -h 23:00 "shutdown at 23:00"
```

### กลุ่ม shell script พื้นฐาน

```bash
read value
echo "Sleep for" $value "seconds"
sleep $value
ls -l
```

### กลุ่ม script + systemd service รันตอนบูต

```bash
sudo chmod 744 /usr/local/bin/disk-space-check.sh
sudo chmod 664 /etc/systemd/system/disk-space-check.service

sudo systemctl daemon-reload
sudo systemctl enable disk-space-check.service
```

---

## 2. โจทย์/ขั้นตอนที่มีโอกาสออกแล็บ + step-by-step (สั้นแต่ทำได้จริง)

### 2.1 เช็ก process init / ดูต้นไม้ process

**เป้าหมาย:** แคปหน้าจอให้เห็นว่า `/sbin/init` คือ process แม่ (PID 1) และโครงสร้าง process tree

1. ดู process ทั้งหมด + หา `/sbin/init`

   ```bash
   ps -aux | head
   ps -aux | grep "/sbin/init"
   ```
2. ดูว่า `/sbin/init` ลิงก์ไปไหน

   ```bash
   ls -l /sbin/init
   ```
3. ดูต้นไม้ process

   ```bash
   pstree
   ```
4. แคปหน้าจอ ps / ls / pstree ส่ง

---

### 2.2 เช็ก runlevel ปัจจุบัน

**เป้าหมาย:** รันคำสั่งแล้วแคป output

1. พิมพ์:

   ```bash
   runlevel
   ```
2. แคปหน้าจอผลลัพธ์ (เช่น `N 5` ฯลฯ)

---

### 2.3 สลับ runlevel (systemd target) แบบชั่วคราว

#### 2.3.1 เข้าสู่ single user mode (rescue)

1. รัน:

   ```bash
   sudo systemctl isolate rescue.target
   ```
2. แคปหน้าจอหลังสั่ง (ถ้าขึ้น shell เดียวของ root)

#### 2.3.2 สลับเป็น multi-user mode (ไม่มี X)

1. รัน:

   ```bash
   sudo systemctl isolate multi-user.target
   ```
2. แคปหน้าจอ TTY / console ที่ได้

---

### 2.4 ดูและเปลี่ยน default runlevel (boot target)

#### 2.4.1 เช็ก default target

วิธีที่ 1:

```bash
sudo systemctl get-default
```

วิธีที่ 2:

```bash
ls -l /etc/systemd/system/default.target
```

> แคปหน้าจอ output ทั้งสองคำสั่ง

#### 2.4.2 ตั้ง default ให้บูตขึ้นมาเป็น multi-user (ไม่มี GUI)

**วิธีที่ 1: ใช้ systemctl**

```bash
sudo systemctl set-default multi-user.target
sudo systemctl get-default      # เช็กอีกที
```

**วิธีที่ 2: ใช้ ln -sf**

```bash
sudo ln -sf /lib/systemd/system/multi-user.target /etc/systemd/system/default.target
ls -l /etc/systemd/system/default.target
```

> จากโจทย์ในสไลด์: “How would you configure your machine to start up with multiuser mode without X?” → คำตอบคือ `multi-user.target` นี่แหละ

#### 2.4.3 กลับไปใช้ graphical mode

```bash
sudo systemctl set-default graphical.target
sudo systemctl get-default
```

---

### 2.5 สั่ง shutdown / reboot แบบตั้งเวลา

**เป้าหมาย:** ใช้ `/sbin/shutdown` ให้ครบ option หลักๆ (-r, -h, now, +m, HH:MM)

1. รีบูตเดี๋ยวนี้:

   ```bash
   sudo /sbin/shutdown -r now "reboot now"
   ```
2. ปิดเครื่องเดี๋ยวนี้:

   ```bash
   sudo /sbin/shutdown -h now "poweroff now"
   ```
3. รีบูตอีก 10 นาที:

   ```bash
   sudo /sbin/shutdown -r +10 "reboot in 10 minutes"
   ```
4. ปิดเครื่องเวลา 23:00:

   ```bash
   sudo /sbin/shutdown -h 23:00 "shutdown at 23:00"
   ```

> ก่อนสั่งอันที่ทำให้เครื่องดับจริง อาจรันบน VM แล้วแคปก่อน หรือใช้ `+1` แทนเพื่อให้มีเวลาถ่ายรูปหน้าจอ 😅

---

### 2.6 เขียน shell script ตามตัวอย่างในสไลด์

**โจทย์:** เขียนสคริปต์ถามตัวเลข → sleep ตามค่านั้น → แสดงไฟล์ในไดเรกทอรีปัจจุบัน

1. สร้างไฟล์สคริปต์:

   ```bash
   nano ~/sleep_and_list.sh
   ```
2. ใส่เนื้อหา:

   ```bash
   #!/bin/bash
   read value
   echo "Sleep for" $value "seconds"
   sleep $value
   ls -l
   ```
3. บันทึกไฟล์ (ใน nano: `Ctrl+O`, Enter, แล้ว `Ctrl+X`)
4. ทำให้รันได้:

   ```bash
   chmod +x ~/sleep_and_list.sh
   ```
5. รัน:

   ```bash
   ./sleep_and_list.sh
   ```
6. ตอนสคริปต์รัน ใส่เลข เช่น `5` แล้วรอ → จะเห็น `ls -l` ออกมา
   แคปหน้าจอ output ส่ง

---

### 2.7 ทำสคริปต์ให้รันตอนบูตด้วย systemd

**โจทย์สไตล์แล็บ:** สร้าง script เช็ก disk space แล้วให้มันรันอัตโนมัติทุกครั้งที่บูต

#### 2.7.1 เขียน script

1. สร้างไฟล์:

   ```bash
   sudo nano /usr/local/bin/disk-space-check.sh
   ```

2. ตัวอย่างเนื้อหา (พอให้ครบ requirement สไลด์):

   ```bash
   #!/bin/bash
   df -h > /root/disk-space.txt
   ```

3. บันทึกไฟล์

4. ตั้ง permission ตามสไลด์:

   ```bash
   sudo chmod 744 /usr/local/bin/disk-space-check.sh
   ```

#### 2.7.2 สร้างไฟล์ service

1. สร้าง unit file:

   ```bash
   sudo nano /etc/systemd/system/disk-space-check.service
   ```

2. ใส่ config ขั้นพื้นฐาน:

   ```ini
   [Unit]
   Description=Disk Space Check on Boot
   After=network.target

   [Service]
   Type=oneshot
   ExecStart=/usr/local/bin/disk-space-check.sh

   [Install]
   WantedBy=multi-user.target
   ```

3. บันทึกไฟล์

4. ตั้ง permission ตามสไลด์:

   ```bash
   sudo chmod 664 /etc/systemd/system/disk-space-check.service
   ```

#### 2.7.3 ให้ systemd รู้จัก service และเปิดใช้งาน

1. reload daemon:

   ```bash
   sudo systemctl daemon-reload
   ```
2. enable service ให้รันตอนบูต:

   ```bash
   sudo systemctl enable disk-space-check.service
   ```
3. (ถ้าอยากเทสต์ทันที)

   ```bash
   sudo systemctl start disk-space-check.service
   sudo systemctl status disk-space-check.service
   ```
4. รีบูตเครื่อง:

   ```bash
   sudo /sbin/shutdown -r now "reboot for test"
   ```
5. หลังบูตเสร็จ เช็กไฟล์ที่ script สร้าง:

   ```bash
   sudo cat /root/disk-space.txt
   ```
6. แคปหน้าจอไฟล์ service, คำสั่ง enable, และผลลัพธ์ไฟล์ `disk-space.txt`

---

### 2.8 สลับ default ให้บูตเข้า console ชั่วคราว – แล้วกลับมา GUI (flow ครบๆ)

**Flow ที่ออกสอบง่ายมาก:**

1. ดู default:

   ```bash
   sudo systemctl get-default
   ```
2. ตั้งให้บูตเข้า multi-user (ไม่มี GUI):

   ```bash
   sudo systemctl set-default multi-user.target
   ```
3. รีบูต:

   ```bash
   sudo /sbin/shutdown -r now "boot to text mode"
   ```
4. หลังบูต แคปหน้า login แบบ text
5. กลับไป GUI:

   ```bash
   sudo systemctl set-default graphical.target
   sudo /sbin/shutdown -r now "back to GUI"
   ```

---

