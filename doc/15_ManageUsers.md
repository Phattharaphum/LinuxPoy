
---

## 1) รวมคำสั่งทั้งหมดในสไลด์ (แบบสั้นๆ)

### ดู / สลับกลุ่ม / สร้างไฟล์ทดสอบ (หน้า 9–10)

* `groups`
  ดูว่าตัวเองอยู่ในกลุ่มอะไรบ้าง
* `groups USERNAME`
  ดูกลุ่มของ user คนอื่น
* `newgrp GROUPNAME`
  เปิด shell ใหม่โดยใช้ group นั้นเป็น default
* `sg GROUPNAME -c "COMMAND"`
  รันคำสั่งชั่วคราวภายใต้ group ที่กำหนด แล้วจบเลย
* `touch FILENAME`
  สร้างไฟล์ว่าง
* `ls -l FILENAME`
  ดู owner / group / permission ของไฟล์
* `exit`
  ออกจาก shell ปัจจุบัน (เช่นออกจาก newgrp)

---

### จัดการ user (useradd / passwd / userdel / usermod) (หน้า 14–25)

**สร้าง user**

* `useradd [options] USERNAME`
* options ที่มีในสไลด์

  * `-c "COMMENT"`  ใส่ชื่อจริง / คำอธิบาย
  * `-m`  สร้าง home directory
  * `-s /path/to/shell`  ระบุ shell
  * `-g GROUP`  ตั้ง default group
  * `-G GROUP1,GROUP2`  ใส่เพิ่มเป็น member group อื่น
  * `-d /path/home`  ระบุ home directory เอง
  * `-r`  สร้าง system account
  * `-u UID`  ระบุ UID เอง

**ตัวอย่างคำสั่งในสไลด์**

* `useradd -c "Grant Stewart" -m -s /bin/bash grant`
* `passwd grant`
* `useradd -c "Eddie Harris" -m -s /bin/bash -g sales -G projectx eharris`
* `passwd eharris`
* `useradd -c "Apache WebServer User" -d /opt/apache -r -s /usr/sbin/nologin apache`
* `useradd -c "MySQL Server" -d /opt/mysql -u 97 -s /usr/sbin/nologin mysql`

**ตั้งรหัสผ่าน**

* `passwd USERNAME`

**ลบ user**

* `userdel USERNAME`
  ลบเฉพาะ account (home ยังอยู่)
* `userdel -r USERNAME`
  ลบ account + home directory

**แก้ไข user**

* `usermod [options] USERNAME`

  * `-c "COMMENT"`  เปลี่ยน comment
  * `-g GROUP`  เปลี่ยน default group
  * `-G GROUP1,GROUP2`  เปลี่ยนกลุ่มเสริม
  * `-s /path/to/shell`  เปลี่ยน shell
* ตัวอย่าง:

  * `usermod -c "MySQL User" mysql`

**ดูข้อมูล user จากไฟล์**

* `tail -1 /etc/passwd`
* `tail -1 /etc/shadow`
* `grep mysql /etc/passwd`
* `grep web /etc/group`
* `grep http /etc/group`

---

### จัดการ group (groupadd / groupdel / groupmod) (หน้า 26–31)

**ดู group ของ user**

* `groups`
* `groups root`

**สร้างกลุ่ม**

* `groupadd GROUPNAME`
* `groupadd -g GID GROUPNAME`

  * ตัวอย่าง:

    * `groupadd web`
    * `groupadd -g 2500 db`

**ลบกลุ่ม**

* `groupdel GROUPNAME`

  * ตัวอย่าง: `groupdel db`

**แก้ไขกลุ่ม**

* `groupmod [options] GROUPNAME`

  * `-g GID`  เปลี่ยน GID
  * `-n NEWGROUP`  เปลี่ยนชื่อกลุ่ม
* ตัวอย่าง:

  * `groupmod -g 1234 web`
  * `groupmod -n http web`

---

## 2) ท่าที่น่าออกสอบแลบ + step-by-step

### ท่า 1: สร้าง user ปกติ + ตั้งรหัส + เช็กในไฟล์

1. สร้าง user พร้อม home และ shell

   ```bash
   sudo useradd -c "Student One" -m -s /bin/bash student1
   ```
2. ตั้งรหัสผ่าน

   ```bash
   sudo passwd student1
   ```
3. เช็กบรรทัดสุดท้ายใน `/etc/passwd` และ `/etc/shadow`

   ```bash
   sudo tail -1 /etc/passwd
   sudo tail -1 /etc/shadow
   ```

---

### ท่า 2: สร้าง user พร้อม default group + เสริม group เพิ่ม

1. สร้างกลุ่มที่ต้องใช้ก่อน (ถ้ายังไม่มี)

   ```bash
   sudo groupadd sales
   sudo groupadd projectx
   ```
2. สร้าง user ผูกกับกลุ่ม

   ```bash
   sudo useradd -c "Eddie Harris" -m -s /bin/bash -g sales -G projectx eharris
   sudo passwd eharris
   ```
3. เข้าไปเช็กว่ามีกลุ่มตามนี้ไหม

   ```bash
   groups eharris
   ```

---

### ท่า 3: สร้าง system / service account (ไม่มีสิทธิ์ login)

1. สร้าง user แบบ system + nologin

   ```bash
   sudo useradd -c "Apache WebServer User" -d /opt/apache -r -s /usr/sbin/nologin apache
   ```
2. เช็กใน `/etc/passwd`

   ```bash
   grep apache /etc/passwd
   ```
3. สร้างอีกตัวแบบกำหนด UID เอง

   ```bash
   sudo useradd -c "MySQL Server" -d /opt/mysql -u 97 -s /usr/sbin/nologin mysql
   grep mysql /etc/passwd
   ```

---

### ท่า 4: ลบ user พร้อม/ไม่พร้อม home directory

1. ดูว่ามี home อะไรบ้าง

   ```bash
   ls /home
   ```
2. ลบ user แต่ไม่ลบ home

   ```bash
   sudo userdel eharris
   ls /home
   ```
3. ลบ user พร้อม home

   ```bash
   sudo userdel -r grant
   ls /home
   ```

---

### ท่า 5: แก้ไขข้อมูล user ด้วย usermod

1. ดูข้อมูลเดิมใน `/etc/passwd`

   ```bash
   grep mysql /etc/passwd
   ```
2. แก้ comment ของ user

   ```bash
   sudo usermod -c "MySQL User" mysql
   grep mysql /etc/passwd
   ```
3. ตัวอย่างเพิ่ม: เปลี่ยน shell (ถ้าโจทย์ให้)

   ```bash
   sudo usermod -s /bin/bash mysql
   ```

---

### ท่า 6: เล่นกับกลุ่ม – ดู, สลับ, รันคำสั่งด้วย group อื่น

1. ดูกลุ่มตัวเอง

   ```bash
   groups
   ```
2. สลับไปใช้ group developers (ต้องมีชื่อใน group ก่อน)

   ```bash
   newgrp developers
   touch project.log
   ls -l project.log   # ดูว่า group เป็น developers
   exit                # กลับ shell เดิม
   ```
3. ใช้ `sg` รันคำสั่งเดียวจบ

   ```bash
   sg developers -c "touch devfile.txt"
   ls -l devfile.txt
   ```

---

### ท่า 7: จัดการ group – สร้าง / ลบ / เปลี่ยน GID / เปลี่ยนชื่อ

1. สร้าง group และดูใน `/etc/group`

   ```bash
   sudo groupadd web
   sudo tail -1 /etc/group
   ```
2. สร้าง group พร้อมกำหนด GID

   ```bash
   sudo groupadd -g 2500 db
   sudo tail -1 /etc/group
   ```
3. ลบ group

   ```bash
   sudo groupdel db
   ```
4. เปลี่ยน GID + เปลี่ยนชื่อ group

   ```bash
   grep web /etc/group
   sudo groupmod -g 1234 web
   grep web /etc/group
   sudo groupmod -n http web
   grep http /etc/group
   ```

---


