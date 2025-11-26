
-----

## **25) Firewalls**

### **หลักการพื้นฐาน (Firewall Rules)**

สิ่งที่ต้องดูในการกำหนด Rule:

  * **Source IP:** จะอนุญาตจากที่ไหนบ้าง (เช่น allow แค่จาก `192.168.1.0/24`)
  * **Destination IP:** จะให้ไปที่เครื่องไหน
  * **Destination Port / Application Port:** เช่น allow port `80 (HTTP)`, `443 (HTTPS)`
  * **Direction:** ทิศทางทราฟฟิก `in` / `out` (เช่น deny incoming ทั้งหมด แต่ allow outgoing ทั้งหมด)

### **ประเภทของ Firewall**

1.  **HW Firewall (Hardware):** เป็นกล่องเฉพาะ ใช้คุม network ขององค์กรทั้ง segment
      * *ตัวอย่าง:* Cisco PIX, Netscreen
2.  **Software Firewall:** ติดบน Server / OS
      * *ตัวอย่าง:* UFW บน Ubuntu

-----

### **การใช้งาน UFW (Linux Firewall)**

*UFW = Uncomplicated Firewall*

#### **1. การติดตั้งและตั้งค่าเริ่มต้น**

```bash
sudo apt install ufw        # ถ้าเครื่องยังไม่มี
sudo ufw status verbose     # ดูสถานะและ rule ปัจจุบัน
sudo ufw enable             # เปิดใช้งาน Firewall
```

**ตั้งค่า Default Policy (แนะนำ)**

```bash
sudo ufw default deny incoming   # ปฏิเสธขาเข้าทั้งหมด (Deny all incoming connections)
sudo ufw default allow outgoing  # อนุญาตขาออกทั้งหมด (Allow all outgoing connections)
```

#### **2. การอนุญาต (Allow Rules)**

**อนุญาตตาม Service/Port**

```bash
sudo ufw allow 80/tcp        # เปิดเว็บปกติ (HTTP)
sudo ufw allow 443/tcp       # เปิด HTTPS
sudo ufw allow 22/tcp        # ให้ SSH เข้าเครื่องได้
sudo ufw allow 6000:6007/tcp # อนุญาตช่วง port
```

**อนุญาตตาม IP Address**

```bash
sudo ufw allow from 15.15.15.51                  # Allow จาก IP เดียว
sudo ufw allow from 15.15.15.0/24                # Allow ทั้ง Subnet
sudo ufw allow from 192.168.0.4 to any port 22 proto tcp  # Allow จาก IP + Port เฉพาะ
```

#### **3. การบล็อกและลบ Rule (Deny & Delete)**

**การลบ Rule**

```bash
sudo ufw status numbered     # ดูหมายเลข rule
sudo ufw delete 2            # ลบ rule หมายเลข 2
```

**การบล็อก (Deny)**
*เปลี่ยนจาก `allow` -\> `deny`*

```bash
sudo ufw deny out from any to 51.51.51.2   # บล็อกการออกไปหา IP ปลายทางนี้
sudo ufw deny out 80/tcp                   # บล็อก traffic ขาออก port 80
```

#### **4. คำสั่งจัดการอื่นๆ**

```bash
sudo ufw enable    # เปิด firewall
sudo ufw disable   # ปิด firewall
sudo ufw reset     # Reset rule ทั้งหมดกลับค่าเริ่มต้น
```

-----

## **Web Proxy (Squid Proxy)**

**นิยาม:** Host ที่รับ request จาก browser แล้วไปขอเว็บแทน

### **การติดตั้งและเตรียมการ**

```bash
sudo apt install squid
sudo cp /etc/squid/squid.conf /etc/squid/squid.conf.original   # Backup config เดิม
```

### **ลำดับการตั้งค่า Squid (Configuration)**

ไฟล์: `/etc/squid/squid.conf`

#### **ส่วนประกอบสำคัญ (เรียงตามลำดับที่ถูกต้อง 100%)**

1.  **Port:** ตั้งค่า Port ที่ Proxy จะรับ
    ```squid
    http_port 8888
    ```
2.  **ACL (Access Control List):** ประกาศตัวแปร Network และ Domain
    ```squid
    # Network ภายใน (แก้ตาม IP เครื่อง)
    acl fortytwo_network src 192.168.1.0/24
    acl mynetwork src 10.200.20.0/24

    # Domain ที่ต้องการบล็อก (สร้างไฟล์แยก)
    acl ban_domains dstdomain "/etc/squid/ban_domains.txt"

    # User สำหรับ Authentication
    acl myuser proxy_auth required
    ```
3.  **Authentication Config:** (ถ้ามีการใช้รหัสผ่าน)
    ```squid
    auth_param basic program /usr/lib/squid/basic_ncsa_auth /etc/shadow
    auth_param basic children 5
    auth_param basic realm Squid proxy-caching web server
    auth_param basic credentialsttl 2 hours
    ```
4.  **http\_access (สำคัญมาก ต้องเรียงตามนี้):**
    ```squid
    http_access deny !Safe_ports        # 1. Block unsafe ports (มาตรฐาน squid)
    http_access deny ban_domains        # 2. Block banned domains (ต้องมาก่อน allow)
    http_access allow myuser            # 3. Allow authenticated users
    http_access allow fortytwo_network  # 4. Allow networks ภายใน
    http_access allow mynetwork         # (ถ้ามี subnet อื่น)
    http_access deny all                # 5. Deny all remaining requests (ปิดท้าย)
    ```

-----

### **การตั้งค่า Authentication (Basic Auth)**

ต้องทำ Permission ให้ไฟล์ `basic_ncsa_auth` ไม่งั้น Login ไม่ผ่าน

```bash
cd /usr/lib/squid
sudo chmod 750 basic_ncsa_auth
sudo chgrp proxy basic_ncsa_auth
sudo chmod u+s basic_ncsa_auth
```

*หลังจากตั้งค่าเสร็จให้ restart service:*

```bash
sudo systemctl restart squid
```

-----

### **Workshop: ตั้งค่า Squid Proxy ใน LAN**

**โจทย์:** \* เครื่อง Ubuntu เป็น Proxy Server (IP: `192.168.1.11/24`)

  * Port: `8888`
  * Allow: เฉพาะ subnet `192.168.1.0/24`
  * Block Domain: `facebook.com`, `youtube.com`

**ขั้นตอนการทำ:**

1.  **สร้างไฟล์โดเมนที่ต้องแบน:**

    ```bash
    sudo nano /etc/squid/ban_domains.txt
    # ใส่ facebook.com, youtube.com ข้างในไฟล์
    ```

2.  **ตั้งค่า `/etc/squid/squid.conf`:**

    ```squid
    # 1. Proxy Port
    http_port 8888

    # 2. ACL Definition
    acl fortytwo_network src 192.168.1.0/24
    acl ban_domains dstdomain "/etc/squid/ban_domains.txt"

    # 3. HTTP Access Rules (Sequence is key!)
    http_access deny !Safe_ports
    http_access deny ban_domains         # ห้ามเข้าเว็บแบน (ต้องมาก่อน allow)
    http_access allow fortytwo_network   # อนุญาตคนในวง LAN
    http_access deny all                 # ที่เหลือห้ามหมด
    ```

3.  **Client Setting:** ตั้งค่า Web Proxy ในเครื่องลูกข่าย (Browser/OS) ให้ชี้ไปที่ IP `192.168.1.11` Port `8888`

4.  **Restart Service:**

    ```bash
    sudo systemctl restart squid
    ```

-----

## **26) Shell Scripting**

**นิยาม:** ไฟล์ที่เก็บ "ชุดคำสั่ง" ให้ระบบรันอัตโนมัติ (Automate Tasks) เช่น backup, rename, deploy

### **โครงสร้างพื้นฐาน**

**Shebang (`#!`)**: บรรทัดแรกเพื่อบอกว่าใช้ Interpreter ตัวไหน

```bash
#!/bin/bash    # มาตรฐาน
#!/bin/csh
#!/bin/ksh
#!/bin/zsh
#!/usr/bin/python  # สำหรับ Python script
```

**การรัน Script (`script.sh`)**

```bash
# 1. ให้สิทธิ์ execute
chmod 755 script.sh

# 2. สั่งรัน
./script.sh
```

**รันแบบ Background (`&`)**

```bash
./sleepy.sh &      # จะคืนค่า PID กลับมา
```

*คำสั่งตรวจสอบ Process:*

  * `ps -fp <PID>`
  * `pstree -p <PID>`
  * `ps -ef | grep <PID> | grep -v grep`

-----

### **Variables (ตัวแปร)**

Syntax: `name=value` (ห้ามมีเว้นวรรคตรงเครื่องหมายเท่ากับ)
แนะนำให้ใช้ `${VAR}` เวลาเรียกใช้

```bash
#!/bin/bash
MY_SHELL="bash"
SERVER_NAME=$(hostname)  # เก็บ output ของคำสั่ง hostname

echo "I am ${MY_SHELL}ing on my keyboard."
echo "This server = $SERVER_NAME"
```

-----

### **Test Operators**

Syntax: `[ condition-to-test-for ]`

| ประเภท | Option | ความหมาย |
| :--- | :--- | :--- |
| **File** | `-e` | ไฟล์มีอยู่จริง (Exist) |
| | `-f` | เป็นไฟล์ปกติ (File) |
| | `-d` | เป็น Directory |
| | `-r`, `-w`, `-x` | Read, Write, Execute ได้ |
| **String** | `-z` | ว่างเปล่า (Zero length / Empty) |
| | `-n` | ไม่ว่าง (Not empty) |
| | `=`, `!=` | เท่ากับ, ไม่เท่ากับ |
| **Arithmetic** | `-eq` | Equal (=) |
| | `-ne` | Not Equal (\!=) |
| | `-lt` / `-le` | Less than (\<) / Less or Equal (\<=) |
| | `-gt` / `-ge` | Greater than (\>) / Greater or Equal (\>=) |

-----

### **Control Flow**

#### **If / Else**

```bash
#!/bin/bash
MY_SHELL="bash"

if [ "$MY_SHELL" = "bash" ]
then
    echo "You seem to like the bash shell."
elif [ condition ]
then
    ...
else
    ...
fi
```

#### **For Loop**

```bash
# แบบระบุ Item
for COLOR in red green blue
do
    echo "COLOR: $COLOR"
done

# แบบใช้ไฟล์ (Globbing)
for FILE in *.jpg
do
    mv $FILE ...
done
```

**ตัวอย่าง Script เปลี่ยนชื่อไฟล์รูปภาพ:**

```bash
#!/bin/bash
PICTURES=$(ls *jpg)
DATE=$(date +%F)

for PICTURE in $PICTURES
do
    echo "Renaming ${PICTURE} to ${DATE}-${PICTURE}"
    mv ${PICTURE} ${DATE}-${PICTURE}
done
```

-----

### **Parameters & Input**

**Special Variables:**

  * `$0`: ชื่อ Script
  * `$1`: Parameter ตัวที่ 1
  * `$2`: Parameter ตัวที่ 2
  * `$@`: Parameter ทั้งหมด

**User Input (`read`):**

```bash
read -p "Enter a user name: " USER
echo "Locking user: $USER"
passwd -l $USER
```

**Loop through Parameters:**

```bash
echo "Executing script: $0"
for USER in $@
do
    echo "Locking user: $USER"
    passwd -l $USER
done
```

> **Note:** ทุกครั้งที่เขียน Shell Script ห้ามลืม `#!/bin/bash` ไว้บรรทัดแรกเสมอ\!