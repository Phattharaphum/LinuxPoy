
---

## 1) รวบรวม “คำสั่งทั้งหมด” ที่มีในสไลด์ (แบบกระชับ)

### Hostname

```bash
hostname
uname -n
sudo hostname newcs224
hostname
cat /etc/hostname
sudo hostnamectl set-hostname newcs224
hostname
cat /etc/hostname
```

ไฟล์ที่เกี่ยวข้อง:

* `/etc/hostname`

---

### DNS / Name resolve ที่เกี่ยวข้อง

ไฟล์/คอนฟิก:

```bash
/etc/nsswitch.conf
/etc/hosts
/etc/services
```

ตัวอย่างเนื้อใน `/etc/nsswitch.conf`:

```text
hosts: files dns
```

ตัวอย่างเนื้อใน `/etc/hosts`:

```text
127.0.0.1 localhost
203.131.208.6 courses.cs.tu.ac.th courseweb
```

---

### คำสั่ง DNS lookup

#### `host`

```bash
host google.com
host 8.8.8.8
host -t mx gmail.com
host -t ns google.com
```

#### `dig`

```bash
dig google.com
dig +short google.com
dig MX gmail.com
dig NS google.com
dig @8.8.8.8 google.com
dig -x 8.8.8.8
```

#### `nslookup`

```bash
nslookup google.com
nslookup 8.8.8.8
nslookup -query=mx gmail.com
nslookup google.com 8.8.8.8
```

interactive mode:

```bash
nslookup
> server 8.8.8.8
> set type=ns
> google.com
> exit
```

---

### ping / traceroute

```bash
ping HOST
ping -c COUNT HOST
ping -c 3 google.com
traceroute google.com
```

---

### netstat

```bash
netstat -n
netstat -i
netstat -r
netstat -rn
netstat -nlp
netstat -ntlp
netstat -nulp
sudo netstat -ntlp
```

---

### tcpdump

```bash
tcpdump
sudo tcpdump
sudo tcpdump -Anvvv
```

---

### telnet

```bash
telnet HOST_OR_IP PORT_NUMBER
telnet google.com 80
# ใน telnet:
GET /
HTTP/1.0 200 OK
# ออกจาก telnet:
^]
telnet> quit
```

---

## 2) ท่าที่ “มีสิทธิ์ออก lab” + ขั้นตอนแบบ step-by-step

เน้นว่าทำบนเทอร์มินัล แคปหน้าจอส่งได้เลย

---

### โจทย์ชุดที่ 1 : ดู / เปลี่ยน hostname (ชั่วคราว + ถาวร)

**1) ดู hostname ปัจจุบัน**

```bash
hostname
uname -n
cat /etc/hostname
```

**2) เปลี่ยน hostname ชั่วคราว**

```bash
sudo hostname newcs224
hostname
uname -n
cat /etc/hostname    # จะยังเป็นชื่อเดิม (ชั่วคราว)
```

**3) เปลี่ยน hostname ถาวร**

```bash
sudo hostnamectl set-hostname newcs224
hostname
cat /etc/hostname    # ตอนนี้ควรเป็น newcs224 แล้ว
```

---

### โจทย์ชุดที่ 2 : จัดการ /etc/hosts ให้เรียกชื่อเล่นได้

**ตัวอย่างโจทย์**: เพิ่มให้ IP `203.131.208.6` ใช้ชื่อ `courses.cs.tu.ac.th` และ alias `courseweb`

**ขั้นตอน**

1. ดูไฟล์ก่อน

   ```bash
   cat /etc/hosts
   ```

2. แก้ไขไฟล์ (เลือก editor ที่ถนัด เช่น `nano` หรือ `vi`)

   ```bash
   sudo nano /etc/hosts
   ```

   เพิ่มบรรทัด:

   ```text
   203.131.208.6 courses.cs.tu.ac.th courseweb
   ```

3. เซฟไฟล์ แล้วทดสอบเรียกชื่อ

   ```bash
   ping -c 3 courses.cs.tu.ac.th
   ping -c 3 courseweb
   ```

---

### โจทย์ชุดที่ 3 : DNS lookup ด้วย host / dig / nslookup

#### 3.1 หาว่า `google.com` มี IP อะไรบ้าง

```bash
host google.com
dig google.com
dig +short google.com
nslookup google.com
```

#### 3.2 ทำ reverse lookup IP `8.8.8.8`

```bash
host 8.8.8.8
dig -x 8.8.8.8
nslookup 8.8.8.8
```

#### 3.3 ดู MX record ของ `gmail.com`

```bash
host -t mx gmail.com
dig MX gmail.com
nslookup -query=mx gmail.com
```

#### 3.4 ดู NS record ของ `google.com` ด้วย DNS server 8.8.8.8

```bash
host -t ns google.com
dig NS google.com
dig @8.8.8.8 google.com
nslookup google.com 8.8.8.8
```

#### 3.5 เล่น nslookup แบบ interactive

```bash
nslookup
> server 8.8.8.8
> set type=ns
> google.com
> exit
```

แคปทั้ง session ได้คะแนนสวย ๆ

---

### โจทย์ชุดที่ 4 : ทดสอบการเชื่อมต่อด้วย ping + traceroute

**4.1 ping แบบจำกัดจำนวน packet**

```bash
ping -c 3 google.com
```

**4.2 ดูเส้นทางวิ่งไปหา google.com**

```bash
traceroute google.com
```

---

### โจทย์ชุดที่ 5 : เช็ก network interface, route, port ด้วย netstat

**5.1 ดู interface ทั้งหมด**

```bash
netstat -i
```

**5.2 ดู routing table แบบเป็นตัวเลข**

```bash
netstat -rn
```

**5.3 ดู port TCP ที่กำลัง LISTEN อยู่ (พร้อม PID/program)**

```bash
sudo netstat -ntlp
```

**5.4 ดู port UDP ที่ LISTEN อยู่**

```bash
sudo netstat -nulp
```

ถ้าโจทย์บอกว่า “ให้แคปหน้าจอที่เห็น port 22 ของ sshd” ก็เน้นดูบรรทัดประมาณ:

```text
tcp 0 0 0.0.0.0:22 0.0.0.0:* LISTEN 943/sshd
```

---

### โจทย์ชุดที่ 6 : จับ packets ด้วย tcpdump

**6.1 จับ packet แบบพื้นฐาน**

```bash
sudo tcpdump
```

หยุดด้วย `Ctrl + C` แล้วแคปหน้าจอ

**6.2 จับแบบละเอียด + แสดง ASCII**

```bash
sudo tcpdump -Anvvv
```

รอให้มี packet ผ่าน (อาจเปิดเว็บเบราว์เซอร์ควบคู่) แล้ว `Ctrl + C`

---

### โจทย์ชุดที่ 7 : ทดสอบ service ด้วย telnet

**ตัวอย่างโจทย์**: ใช้ telnet เชื่อมต่อไปยังเว็บเซิร์ฟเวอร์ port 80

1. ต่อไปยัง port 80

   ```bash
   telnet google.com 80
   ```

2. พอขึ้นว่า `Connected to ...` ให้พิมพ์

   ```text
   GET /
   ```

   แล้วกด Enter สองที จะเริ่มเห็น header ประมาณ `HTTP/1.0 200 OK`

3. ออกจาก telnet

   * กด `Ctrl + ]` (Ctrl + ขึ้นปุ่มสี่เหลี่ยมปีกกา)
   * จะเข้า prompt:

     ```text
     telnet> quit
     ```

---


