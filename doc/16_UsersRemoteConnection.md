
---

## 1) รวบรวมคำสั่งทั้งหมดในสไลด์ (แบบสั้นๆ)

### เปลี่ยน user / สิทธิ์ root

```bash
su [username]           # เปลี่ยนเป็น user นั้น
su - [username]         # เปลี่ยน user + ใช้ environment แบบล็อกอินใหม่
su -                    # เป็น root + environment ของ root
su -c "command"         # รัน command ในนาม user นั้นแล้วจบ
```

```bash
whoami                  # ดูว่าตอนนี้เราเป็น user ไหน
```

```bash
sudo command            # รัน command แบบสิทธิ์ root
sudo -u root command    # เหมือนด้านบน
sudo -u user command    # รัน command ในนาม user นั้น
sudo -l                 # ดูว่ามีสิทธิ์ sudo ทำคำสั่งอะไรบ้าง
sudo su                 # สลับเป็น root
sudo su -               # เป็น root + environment root
sudo su - username      # สลับเป็น user นั้น
sudo -s                 # เปิด shell เป็น root (ตามค่าเริ่มต้น)
sudo -u root -s         # เหมือน sudo -s
sudo -u user -s         # เปิด shell ในนาม user นั้น
```

```bash
sudo usermod -aG sudo username   # เพิ่ม user เข้า group sudo
```

---

### SSH / OpenSSH / Service

```bash
sudo systemctl status ssh    # เช็คสถานะ ssh service
sudo systemctl restart ssh   # restart ssh
sudo systemctl enable ssh    # ให้ ssh start อัตโนมัติตอนไฟลต์เครื่อง
sudo apt install openssh-server   # ติดตั้ง ssh server (ถ้ายังไม่มี)
```

---

### Network / หาว่า server IP อะไร

```bash
ip addr                      # ดู IP address ของเครื่อง (ทุก interface)
```

---

### Remote login / remote file

```bash
ssh user@server_ip_address               # ssh เข้า server
ssh user1@192.168.0.100                  # ตัวอย่าง

scp [options] [source] [destination]     # copy ไฟล์ผ่าน ssh

# ตัวอย่างส่งไฟล์จาก client -> server (ไปไว้ที่ home user1)
scp file1 user1@192.168.0.100:.

# ตัวอย่างดึงไฟล์จาก server -> client (จาก home user1)
scp user1@192.168.0.100:./file1 .
```

---

### SSH key & config

ฝั่ง client:

```bash
ssh-keygen                      # สร้าง ssh key (กด Enter ยาวๆ ถ้าไม่ตั้ง passphrase)
ssh-copy-id user@server_ip_address   # ส่ง public key ไปเก็บที่ server
```

ฝั่ง server: แก้ไฟล์ config

```bash
sudo nano /etc/ssh/sshd_config    # (หรือใช้ vim ฯลฯ)

# ตัวอย่างบรรทัดในไฟล์
Port 1234
PermitRootLogin no
PasswordAuthentication no

# แก้ไฟล์เสร็จ ต้อง restart service
sudo systemctl restart ssh
```

เวลาจะ ssh เข้า port ใหม่:

```bash
ssh user@server_ip_address -p 1234
```

---

## 2) สิ่งที่น่าจะออกสอบ lab + ขั้นตอน step-by-step

### Lab 1: เปลี่ยน user / เช็คว่าใช้ user ไหน

**โจทย์ตัวอย่าง:**
ให้เปลี่ยนจาก user ปัจจุบันไปเป็น user1 แล้วเช็คชื่อ user ปัจจุบัน

**ขั้นตอน:**

```bash
whoami              # 1. ดูว่าตอนนี้เราเป็นใคร
su user1            # 2. เปลี่ยนเป็น user1 (ใส่ password user1)
whoami              # 3. เช็คอีกทีว่ากลายเป็น user1 แล้ว
exit                # 4. กลับไป user เดิม (ถ้าต้องการ)
```

---

### Lab 2: ใช้ sudo / เพิ่ม user เข้า sudo group

**โจทย์ตัวอย่าง 1:**
ให้ใช้สิทธิ์ root เพื่อดูไฟล์ใน /root

```bash
sudo ls /root       # 1. รันคำสั่งด้วย sudo
# ใส่ password ของ user ปัจจุบัน
```

**โจทย์ตัวอย่าง 2:**
ให้เพิ่ม user ชื่อ `user1` เข้า group `sudo`

```bash
sudo usermod -aG sudo user1   # 1. เพิ่ม user1 เข้า group sudo
groups user1                  # 2. เช็ค group ของ user1
```

---

### Lab 3: เช็ค / เปิดใช้ ssh service

**โจทย์ตัวอย่าง:**
เช็คว่า ssh ทำงานหรือไม่ ถ้ายังให้ enable และ restart

```bash
sudo systemctl status ssh     # 1. เช็คสถานะ
sudo apt install openssh-server   # 2. ถ้าไม่มี service ให้ติดตั้ง
sudo systemctl enable ssh     # 3. ตั้งให้เปิดอัตโนมัติ
sudo systemctl restart ssh    # 4. restart service
sudo systemctl status ssh     # 5. เช็คอีกที
```

แคปหน้าจอ status ที่เป็น active ส่งอาจารย์ได้เลย

---

### Lab 4: หาหมายเลข IP ของ server

**โจทย์ตัวอย่าง:**
ให้หาว่า server มี IP อะไร (interface ที่เชื่อม network อยู่)

```bash
ip addr                        # 1. ดู IP ทั้งหมด
# 2. มองหา inet 192.168.x.x หรือที่อาจารย์กำหนด
```

แคปหน้าจอที่มี inet ของ interface ที่ใช้งานอยู่ (เช่น enp0s3, ens33 ฯลฯ)

---

### Lab 5: ssh เข้า server จาก client

**โจทย์ตัวอย่าง:**
ให้ ssh เข้าเครื่อง server ด้วย user1

สมมติ IP = `192.168.0.100`

```bash
ssh user1@192.168.0.100     # 1. รันคำสั่ง ssh
# 2. พิมพ์ yes ถ้าขึ้นถาม fingerprint ครั้งแรก
# 3. ใส่ password ของ user1
whoami                      # 4. เช็คว่าเราเป็น user1 บน server จริง
```

---

### Lab 6: ใช้ scp ส่ง/ดึงไฟล์

**โจทย์ตัวอย่าง 1:**
ส่งไฟล์ `test.txt` จาก client ไปไว้ที่ home ของ user1 บน server

```bash
scp test.txt user1@192.168.0.100:.    # 1. ส่งไฟล์
# 2. ใส่ password user1
ssh user1@192.168.0.100               # 3. ssh เข้าไป
ls                                    # 4. เช็คว่า test.txt ไปถึง
```

**โจทย์ตัวอย่าง 2:**
ดึงไฟล์ `file1` จาก server (home user1) กลับมาที่ client

```bash
scp user1@192.168.0.100:./file1 .     # 1. ดึงไฟล์มาที่ current directory
ls                                    # 2. เช็คว่าได้ไฟล์แล้ว
```

---

### Lab 7: ตั้งค่า SSH key authentication (ไม่ต้องใส่ password)

**โจทย์ฝั่ง client: สร้าง key + ส่งไป server**

```bash
ssh-keygen                     # 1. สร้าง key (กด Enter ยาวๆ ถ้าไม่อยากตั้ง passphrase)
ssh-copy-id user1@192.168.0.100   # 2. ส่ง public key ไป server
# 3. ใส่ password user1 ครั้งสุดท้าย
ssh user1@192.168.0.100        # 4. ลองเข้าใหม่ ควรจะไม่ถาม password แล้ว
```

---

### Lab 8: แก้ไฟล์ /etc/ssh/sshd_config (เปลี่ยน port + ปิด root + ปิด password)

**โจทย์ตัวอย่าง:**
ให้แก้ให้ ssh ใช้ port 1234, ปิด root login, และปิด password authentication

```bash
sudo nano /etc/ssh/sshd_config    # 1. เปิดไฟล์ config

# 2. แก้/เพิ่มบรรทัดให้เป็นประมาณนี้
Port 1234
PermitRootLogin no
PasswordAuthentication no

# 3. บันทึกไฟล์แล้วออกจาก editor
sudo systemctl restart ssh        # 4. restart ssh service
sudo systemctl status ssh         # 5. เช็คว่า active อยู่
```

**ทดสอบจาก client:**

```bash
ssh user1@192.168.0.100 -p 1234   # 6. ssh ด้วย port ใหม่ (ต้องใช้ key แล้วเพราะปิด password ไปแล้ว)
```

---

