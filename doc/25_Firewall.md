
---

## 1) รวมคำสั่งทั้งหมดในสไลด์ (แบบสั้น ๆ)

### 1.1 UFW Firewall (Ubuntu)

```bash
# ติดตั้ง + เช็คสถานะ
sudo apt install ufw
sudo ufw status verbose

# Default policy
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow service / port
sudo ufw allow 80/tcp
sudo ufw allow 6000:6007/tcp

# Allow IP เดี่ยว / IP+port / subnet
sudo ufw allow from 15.15.15.51
sudo ufw allow from 192.168.0.4 to any port 22 proto tcp
sudo ufw allow from 15.15.15.0/24

# Deny port / IP / IP+port / subnet
sudo ufw deny 80/tcp
sudo ufw deny from 15.15.15.51
sudo ufw deny from 192.168.0.4 to any port 22 proto tcp
sudo ufw deny from 15.15.15.0/24

# ลบ rule
sudo ufw status numbered
sudo ufw delete 2

# Block outbound
sudo ufw deny out from any to 51.51.51.2
sudo ufw deny out 80/tcp

# เปิด/ปิด/รีเซ็ต UFW
sudo ufw disable
sudo ufw enable
sudo ufw reset
```

---

### 1.2 Squid Web Proxy

```bash
# ติดตั้ง squid
sudo apt install squid

# backup config เดิม
sudo cp /etc/squid/squid.conf /etc/squid/squid.conf.original
```

> ใน `/etc/squid/squid.conf`

**ตั้งค่า port proxy**

```conf
http_port 8888
```

**Allow network 192.168.1.0/24 ใช้ proxy**

```conf
acl fortytwo_network src 192.168.1.0/24
http_access allow fortytwo_network
```

**Auth ด้วย username/password**

```conf
auth_param basic program /usr/lib/squid/basic_ncsa_auth /etc/shadow
auth_param basic children 5
auth_param basic realm Squid proxy-caching web server
auth_param basic credentialsttl 2 hours

acl mynetwork src 10.200.20.0/24
acl myuser proxy_auth required

http_access allow myuser
http_access allow mynetwork
```

**เปลี่ยน permission ของ basic_ncsa_auth**

```bash
cd /usr/lib/squid
sudo chmod 750 basic_ncsa_auth
sudo chgrp proxy basic_ncsa_auth
sudo chmod u+s basic_ncsa_auth
```

**Block website ด้วย banlist**
ไฟล์: `/etc/squid/ban_domains.txt`

```text
www.facebook.com
www.youtube.com
```

เพิ่มใน `squid.conf` (ส่วน ACL + http_access)

```conf
acl ban_domains dstdomain "/etc/squid/ban_domains.txt"
http_access deny ban_domains
```

**Restart squid**

```bash
sudo systemctl restart squid
```

---

## 2) สิ่งที่น่าจะออกสอบ Lab + Step-by-step

ต่อไปนี้คือ pattern โจทย์ที่น่าจะมา + วิธีทำแบบ step-by-step (สั่งตามได้เลย)

---

### Lab 1: ตั้งค่า UFW ให้

* block incoming ทั้งหมด
* allow outgoing ทั้งหมด
* allow HTTP (80/tcp)
* allow SSH จาก IP 192.168.0.4 เท่านั้น

**ขั้นตอน**

```bash
# 1) เช็คว่า ufw มีไหม
sudo apt install ufw

# 2) ตั้ง default policy
sudo ufw default deny incoming
sudo ufw default allow outgoing

# 3) อนุญาต HTTP
sudo ufw allow 80/tcp

# 4) อนุญาต SSH จาก IP เดียว
sudo ufw allow from 192.168.0.4 to any port 22 proto tcp

# 5) เปิดใช้งาน firewall
sudo ufw enable

# 6) ดูผลลัพธ์
sudo ufw status verbose
```

---

### Lab 2: Block IP / Port และลบ rule

**โจทย์ตัวอย่าง**

* block IP 15.15.15.51
* block HTTP (80/tcp)
* ดูหมายเลข rule แล้วลบ rule หมายเลข 2

**ขั้นตอน**

```bash
# 1) Block IP
sudo ufw deny from 15.15.15.51

# 2) Block HTTP
sudo ufw deny 80/tcp

# 3) ดู rule แบบมีเลข
sudo ufw status numbered

# 4) ลบ rule หมายเลข 2
sudo ufw delete 2

# 5) เช็คอีกรอบ
sudo ufw status numbered
```

---

### Lab 3: Block outbound traffic

**โจทย์ตัวอย่าง**

* block การออกไป IP 51.51.51.2
* block การออก HTTP (80/tcp)

**ขั้นตอน**

```bash
# 1) Block ออกไป IP นั้น
sudo ufw deny out from any to 51.51.51.2

# 2) Block ออก port 80
sudo ufw deny out 80/tcp

# 3) ดูสถานะ
sudo ufw status verbose
```

---

### Lab 4: Reset / ปิด UFW

**โจทย์ตัวอย่าง**

* reset rule ทั้งหมด แล้วปิด firewall

**ขั้นตอน**

```bash
# 1) Reset UFW (ลบทุก rule)
sudo ufw reset

# 2) ปิด firewall
sudo ufw disable

# 3) เช็คสถานะ
sudo ufw status verbose
```

---

### Lab 5: ติดตั้งและตั้งค่า Squid Proxy เบื้องต้น

**เป้าหมาย**

* ติดตั้ง squid
* ตั้ง proxy port 8888
* allow network 192.168.1.0/24 ใช้ proxy ได้

**ขั้นตอน**

```bash
# 1) ติดตั้ง squid
sudo apt install squid

# 2) backup config เดิม
sudo cp /etc/squid/squid.conf /etc/squid/squid.conf.original

# 3) แก้ไฟล์ config
sudo nano /etc/squid/squid.conf
```

ในไฟล์ `squid.conf` ใส่/แก้ให้มีบรรทัดประมาณนี้ (ส่วนหลัก ๆ):

```conf
http_port 8888

acl fortytwo_network src 192.168.1.0/24
http_access allow fortytwo_network
```

บันทึกไฟล์แล้วออก จากนั้น:

```bash
# 4) restart squid
sudo systemctl restart squid
```

(จากนั้นใน browser client ไปตั้งค่า proxy host = IP server, port = 8888)

---

### Lab 6: ตั้ง Squid ให้ใช้ Basic Auth + จำกัด network

**เป้าหมาย**

* ใช้ basic auth ผ่าน `/usr/lib/squid/basic_ncsa_auth`
* ให้ network 10.200.20.0/24 ใช้งาน + require login
* ตั้ง permission binary ให้ถูก

**ขั้นตอนหลัก ๆ**

```bash
# 1) แก้ squid.conf
sudo nano /etc/squid/squid.conf
```

เพิ่ม/แก้ในส่วน auth + ACL + http_access:

```conf
auth_param basic program /usr/lib/squid/basic_ncsa_auth /etc/shadow
auth_param basic children 5
auth_param basic realm Squid proxy-caching web server
auth_param basic credentialsttl 2 hours

acl mynetwork src 10.200.20.0/24
acl myuser proxy_auth required

http_access allow myuser
http_access allow mynetwork
```

บันทึกไฟล์แล้ว:

```bash
# 2) ตั้ง permission ให้ binary
cd /usr/lib/squid
sudo chmod 750 basic_ncsa_auth
sudo chgrp proxy basic_ncsa_auth
sudo chmod u+s basic_ncsa_auth

# 3) restart squid
sudo systemctl restart squid
```

---

### Lab 7: Block เว็บไซต์ด้วย Squid ACL

**เป้าหมาย**

* block facebook + youtube ผ่าน banlist file

**ขั้นตอน**

```bash
# 1) สร้างไฟล์ banlist
sudo nano /etc/squid/ban_domains.txt
```

ใส่เนื้อหา:

```text
www.facebook.com
www.youtube.com
```

```bash
# 2) แก้ squid.conf
sudo nano /etc/squid/squid.conf
```

เพิ่มในส่วน ACL:

```conf
acl ban_domains dstdomain "/etc/squid/ban_domains.txt"
```

เพิ่มในส่วนต้น ๆ ของ `http_access`:

```conf
http_access deny ban_domains
```

บันทึกแล้ว:

```bash
# 3) restart squid
sudo systemctl restart squid
```

---

