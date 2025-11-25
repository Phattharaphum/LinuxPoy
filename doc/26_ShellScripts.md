
---

## 1. รวมคำสั่ง / syntax ที่มีในสไลด์ (แบบสั้นๆ)

### 1.1 โครงสคริปต์ + รันสคริปต์

```bash
#!/bin/bash          # หรือ #!/bin/csh, #!/bin/ksh, #!/bin/zsh, #!/usr/bin/python

echo "Scripting is fun!"

chmod 755 script.sh   # ให้สิทธิ์รันสคริปต์
./script.sh           # รันสคริปต์
./sleepy.sh &         # รันเบื้องหลัง (background job)
/tmp/sleepy.sh &      # รันสคริปต์จาก path อื่นแบบ background
```

### 1.2 คำสั่งเกี่ยวกับ process

```bash
sleep 90

ps -fp 16796          # ดู process ตาม PID แบบ full format
ps -fp 16804

ps -ef | grep 16804 | grep -v grep   # หาด้วย PID ตัด grep เองออก

pstree -p 16804       # ดูต้นไม้ process ตาม PID
```

### 1.3 ตัวแปร + การใช้ตัวแปร

```bash
MY_SHELL="bash"                # ประกาศตัวแปร

echo "I like the $MY_SHELL shell."
echo "I like the ${MY_SHELL} shell."
echo "I am ${MY_SHELL}ing on my keyboard."
echo "I am $MY_SHELLing on my keyboard."   # (อันนี้พังตามสไลด์)
```

### 1.4 เอา output ของคำสั่งมาเก็บในตัวแปร (command substitution)

```bash
SERVER_NAME=$(hostname)
echo "You are running this script on ${SERVER_NAME}"

PICTURES=$(ls *jpg)
DATE=$(date +%F)          # วันที่แบบ YYYY-MM-DD
```

### 1.5 test / เงื่อนไข `[ ]`

#### file test operators

```bash
[ -d FILE ]   # เป็น directory
[ -e FILE ]   # มีไฟล์อยู่
[ -f FILE ]   # เป็น regular file
[ -r FILE ]   # อ่านได้
[ -s FILE ]   # ขนาด > 0
[ -w FILE ]   # เขียนได้
[ -x FILE ]   # รันได้ (executable)
```

#### string test operators

```bash
[ -z "$STRING" ]           # string ว่าง
[ -n "$STRING" ]           # string ไม่ว่าง
[ "$STRING1" = "$STRING2" ]
[ "$STRING1" != "$STRING2" ]
```

#### arithmetic test operators

```bash
[ "$arg1" -eq "$arg2" ]
[ "$arg1" -ne "$arg2" ]
[ "$arg1" -lt "$arg2" ]
[ "$arg1" -le "$arg2" ]
[ "$arg1" -gt "$arg2" ]
[ "$arg1" -ge "$arg2" ]
```

### 1.6 if / elif / else (โครงจากสไลด์ทั้งหมด)

```bash
if [ condition ]; then
    command...
fi

if [ condition ]; then
    command...
else
    command...
fi

if [ condition1 ]; then
    command...
elif [ condition2 ]; then
    command...
else
    command...
fi
```

ตัวอย่างในสไลด์:

```bash
MY_SHELL="bash"
if [ "$MY_SHELL" = "bash" ]; then
    echo "You seem to like the bash shell."
fi
```

```bash
MY_SHELL="csh"
if [ "$MY_SHELL" = "bash" ]; then
    echo "You seem to like the bash shell."
elif [ "$MY_SHELL" = "csh" ]; then
    echo "You seem to like the csh shell."
else
    echo "You don't seem to like the bash or csh shells."
fi
```

### 1.7 for loop

syntax ตามสไลด์:

```bash
for VARIABLE_NAME in ITEM_1 ITEM_N
do
    command...
done
```

ตัวอย่าง:

```bash
for COLOR in red green blue; do
    echo "COLOR: $COLOR"
done
```

```bash
COLORS="red green blue"
for COLOR in $COLORS; do
    echo "COLOR: $COLOR"
done
```

rename รูป:

```bash
PICTURES=$(ls *jpg)
DATE=$(date +%F)

for PICTURE in $PICTURES; do
    echo "Renaming ${PICTURE} to ${DATE}-${PICTURE}"
    mv ${PICTURE} ${DATE}-${PICTURE}
done
```

### 1.8 Positional parameters / arguments

เวลารัน:

```bash
./script.sh parameter1 parameter2 parameter3
# ในสคริปต์ใช้:
$0   # ชื่อสคริปต์
$1   # arg ตัวที่ 1
$2   # arg ตัวที่ 2
$3   # arg ตัวที่ 3
$@   # arguments ทั้งหมด
```

ตัวอย่าง lock user 1 คน:

```bash
echo "Executing script: $0"
echo "Locking user: $1"
passwd -l $1
```

lock หลายคน:

```bash
echo "Executing script: $0"
for USER in "$@"; do
    echo "Locking user: $USER"
    passwd -l $USER
done
```

### 1.9 รับ input จากผู้ใช้ `read`

syntax:

```bash
read -p "PROMPT" VARIABLE
```

ตัวอย่าง:

```bash
read -p "Enter a user name: " USER
echo "Locking user: $USER"
passwd -l $USER
```

### 1.10 คำสั่งอื่นที่โผล่ในสไลด์

```bash
ls                 # list ไฟล์
mv old new         # เปลี่ยนชื่อ / ย้ายไฟล์
date +%F           # แสดงวันที่ YYYY-MM-DD
grep PATTERN       # หา text ใน output
grep -v PATTERN    # ตัดบรรทัดที่มี PATTERN ออก
```

---

## 2. สิ่งที่ “น่าออก lab” + ขั้นตอนทำแบบ step-by-step

ตรงนี้คือ pattern โจทย์ที่เจอบ่อย ให้จำ flow + คำสั่งไว้ ใช้ดัดแปลงได้เลย

---

### Lab 1: เขียนสคริปต์ง่ายๆ + chmod + รัน

**เป้าหมาย**: สร้าง `script.sh` แสดงข้อความ

1. สร้างไฟล์สคริปต์

   ```bash
   vi script.sh      # หรือ nano แล้วแต่เซิร์ฟเวอร์ให้ใช้ไร
   ```
2. ใส่เนื้อหา:

   ```bash
   #!/bin/bash
   echo "Scripting is fun!"
   ```
3. บันทึกไฟล์แล้วออกจาก editor
4. ให้สิทธิ์รัน:

   ```bash
   chmod 755 script.sh
   ```
5. รันสคริปต์:

   ```bash
   ./script.sh
   ```

---

### Lab 2: สคริปต์ sleep + ดู process / pstree

**เป้าหมาย**: เขียน `sleepy.sh` ให้ sleep 90 วิ แล้วดู process ด้วย `ps`, `pstree`

1. สร้างไฟล์:

   ```bash
   vi sleepy.sh
   ```
2. ใส่:

   ```bash
   #!/bin/bash
   sleep 90
   ```
3. ให้สิทธิ์รัน:

   ```bash
   chmod 755 sleepy.sh
   ```
4. รันแบบ background:

   ```bash
   ./sleepy.sh &
   ```
5. ดู PID ที่ได้ (เลขด้านหลัง [1] PID)
6. ใช้ `ps`:

   ```bash
   ps -fp <PID>
   ps -ef | grep <PID> | grep -v grep
   ```
7. ใช้ `pstree`:

   ```bash
   pstree -p <PID>
   ```

---

### Lab 3: ใช้ตัวแปร + command substitution (hostname)

**เป้าหมาย**: print ชื่อเครื่องจาก `hostname`

1. สร้าง `server_info.sh`
2. ใส่:

   ```bash
   #!/bin/bash
   SERVER_NAME=$(hostname)
   echo "You are running this script on ${SERVER_NAME}."
   ```
3. `chmod 755 server_info.sh`
4. รัน:

   ```bash
   ./server_info.sh
   ```

---

### Lab 4: ใช้ if ตรวจสอบ SHELL

**เป้าหมาย**: ถ้า `MY_SHELL` เป็น bash ให้ echo ตามเงื่อนไข

1. สร้างไฟล์ `check_shell.sh`
2. ใส่:

   ```bash
   #!/bin/bash
   MY_SHELL="bash"

   if [ "$MY_SHELL" = "bash" ]; then
       echo "You seem to like the bash shell."
   fi
   ```
3. `chmod 755 check_shell.sh`
4. รัน:

   ```bash
   ./check_shell.sh
   ```

**เวอร์ชัน if/elif/else:**

```bash
#!/bin/bash
MY_SHELL="csh"

if [ "$MY_SHELL" = "bash" ]; then
    echo "You seem to like the bash shell."
elif [ "$MY_SHELL" = "csh" ]; then
    echo "You seem to like the csh shell."
else
    echo "You don't seem to like the bash or csh shells."
fi
```

---

### Lab 5: if + file test (เช็คว่ามีไฟล์ /etc/passwd มั้ย)

**เป้าหมาย**: echo ต่างกันถ้ามี / ไม่มีไฟล์

1. สร้าง `check_file.sh`
2. ใส่:

   ```bash
   #!/bin/bash

   if [ -e /etc/passwd ]; then
       echo "/etc/passwd exists."
   else
       echo "/etc/passwd does NOT exist."
   fi
   ```
3. `chmod 755 check_file.sh`
4. รัน:

   ```bash
   ./check_file.sh
   ```

(ถ้าอยากใช้ flag อื่น เช่น `-f`, `-r` ก็เปลี่ยนใน `[ ]` เอา)

---

### Lab 6: for loop + rename รูปด้วยวันที่

**เป้าหมาย**: rename `*.jpg` เป็น `YYYY-MM-DD-name.jpg`

1. เตรียมไฟล์ทดลอง เช่น `bear.jpg`, `man.jpg`, `pig.jpg`
2. สร้าง `rename-pics.sh`
3. ใส่:

   ```bash
   #!/bin/bash

   PICTURES=$(ls *jpg)
   DATE=$(date +%F)

   for PICTURE in $PICTURES; do
       echo "Renaming ${PICTURE} to ${DATE}-${PICTURE}"
       mv ${PICTURE} ${DATE}-${PICTURE}
   done
   ```
4. `chmod 755 rename-pics.sh`
5. ดูไฟล์ก่อน:

   ```bash
   ls
   ```
6. รัน:

   ```bash
   ./rename-pics.sh
   ```
7. เช็คผล:

   ```bash
   ls
   ```

---

### Lab 7: ใช้ positional parameter ($1) เพื่อ lock user

**เป้าหมาย**: รัน `./archive_user.sh elvis` แล้วไปสั่ง `passwd -l elvis`

1. สร้าง `archive_user.sh`
2. ใส่:

   ```bash
   #!/bin/bash

   echo "Executing script: $0"
   echo "Locking user: $1"
   passwd -l $1
   ```
3. `chmod 755 archive_user.sh`
4. รัน:

   ```bash
   ./archive_user.sh elvis
   ```

---

### Lab 8: ใช้ `$@` + for loop lock users หลายคน

**เป้าหมาย**: รัน `./archive_user.sh chet joe` แล้ว lock ทั้งคู่

1. แก้ `archive_user.sh` (หรือสร้างอีกไฟล์):

   ```bash
   #!/bin/bash

   echo "Executing script: $0"

   for USER in "$@"; do
       echo "Locking user: $USER"
       passwd -l $USER
   done
   ```
2. `chmod 755 archive_user.sh` (ถ้ายังไม่ทำ)
3. รัน:

   ```bash
   ./archive_user.sh chet joe
   ```

---

### Lab 9: รับชื่อ user จาก read แล้ว lock

**เป้าหมาย**: ไม่ใช้ arguments แต่ถามชื่อจาก keyboard

1. สร้าง `archive_user_input.sh`
2. ใส่:

   ```bash
   #!/bin/bash

   read -p "Enter a user name: " USER
   echo "Locking user: $USER"
   passwd -l $USER
   ```
3. `chmod 755 archive_user_input.sh`
4. รัน:

   ```bash
   ./archive_user_input.sh
   # แล้วพิมพ์ชื่อ user ตอนมันถาม
   ```

---

### Lab 10: ใช้ test แบบตัวเลข (ตัวอย่าง pattern)

โจทย์สไตล์: ถ้าเลข > 10 ให้ echo อย่างหนึ่ง ถ้าไม่ใช่ echo อีกอย่าง

1. สร้าง `check_number.sh`
2. ใส่:

   ```bash
   #!/bin/bash

   NUM=15

   if [ "$NUM" -gt 10 ]; then
       echo "Number is greater than 10"
   else
       echo "Number is 10 or less"
   fi
   ```
3. `chmod 755 check_number.sh`
4. รัน:

   ```bash
   ./check_number.sh
   ```

---

