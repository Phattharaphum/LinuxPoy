
---

### 1. รวม Repository & Key สำหรับ Linux (Ubuntu/Debian)
ตารางสรุปที่อยู่ Repository และ Public Key สำหรับโปรแกรมยอดนิยม

| ชื่อแอพ (App) | Repository (deb) | Public Key URL |
| :--- | :--- | :--- |
| **Google Chrome** | `deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main` | [Link](https://dl.google.com/linux/linux_signing_key.pub) |
| **MS Edge** | `deb [arch=amd64] https://packages.microsoft.com/repos/edge stable main` | [Link](https://packages.microsoft.com/keys/microsoft.asc) |
| **VS Code** | `deb [arch=amd64] https://packages.microsoft.com/repos/code stable main` | [Link](https://packages.microsoft.com/keys/microsoft.asc) |
| **Spotify** | `deb http://repository.spotify.com/ stable non-free` | [Link](https://download.spotify.com/debian/pubkey.gpg) |
| **Docker CE** | `deb [arch=amd64] https://download.docker.com/linux/ubuntu stable` | [Link](https://download.docker.com/linux/ubuntu/gpg) |
| **Brave** | `deb [arch=amd64] https://brave-browser-apt-release.s3.brave.com/ stable main` | [Link](https://brave-browser-apt-release.s3.brave.com/brave-browser-archive-keyring.gpg) |
| **Opera** | `deb https://deb.opera.com/opera-stable/ stable non-free` | [Link](https://deb.opera.com/archive.key) |
| **VirtualBox** | `deb [arch=amd64] https://download.virtualbox.org/virtualbox/debian stable contrib` | [Link](https://www.virtualbox.org/download/oracle_vbox_2016.asc) |

---

### 2. คู่มือการตรวจสอบเงื่อนไขใน Bash Script (Bash Test Cheat Sheet)
สรุปคำสั่งตรวจสอบเงื่อนไข `if [ ... ]; then` สำหรับไฟล์, ข้อความ, และตัวเลข

#### 2.1 File Tests (ตรวจสอบเกี่ยวกับไฟล์)

| Flag | ความหมาย | ตัวอย่างโค้ด |
| :--- | :--- | :--- |
| **-e** | **Exists:** ตรวจว่ามีไฟล์/โฟลเดอร์นี้อยู่จริงหรือไม่ | `if [ -e /etc/passwd ]; then echo "File exists"; fi` |
| **-f** | **File:** ตรวจว่าเป็นไฟล์ปกติ (ไม่ใช่โฟลเดอร์) | `if [ -f "/etc/passwd" ]; then echo "Is regular file"; fi` |
| **-d** | **Directory:** ตรวจว่าเป็นโฟลเดอร์ | `if [ -d "/var/log" ]; then echo "Is directory"; fi` |
| **-r** | **Readable:** ตรวจว่าอ่านไฟล์ได้หรือไม่ | `if [ -r /etc/passwd ]; then echo "Readable"; fi` |
| **-w** | **Writable:** ตรวจว่าเขียน/แก้ไขไฟล์ได้หรือไม่ | `if [ -w /etc/passwd ]; then echo "Writable"; fi` |
| **-x** | **Executable:** ตรวจว่ารันไฟล์ได้หรือไม่ | `if [ -x /usr/bin/bash ]; then echo "Executable"; fi` |

#### 2.2 String Tests (ตรวจสอบข้อความ)

| Flag | ความหมาย | ตัวอย่างโค้ด |
| :--- | :--- | :--- |
| **-z** | **Zero length:** ข้อความว่างเปล่า ("") | `if [ -z "$STR" ]; then echo "Empty"; fi` |
| **-n** | **Non-zero:** ข้อความ **ไม่** ว่างเปล่า | `if [ -n "$NAME" ]; then echo "Not empty"; fi` |
| **=** | **Equal:** ข้อความเหมือนกันเป๊ะ | `if [ "$SHELL" = "bash" ]; then echo "Is bash"; fi` |
| **!=** | **Not Equal:** ข้อความไม่เหมือนกัน | `if [ "$SHELL" != "zsh" ]; then echo "Not zsh"; fi` |

#### 2.3 Arithmetic Tests (เปรียบเทียบตัวเลข)

| Flag | ความหมาย | สัญลักษณ์ทางคณิตศาสตร์ | ตัวอย่างโค้ด |
| :--- | :--- | :--- | :--- |
| **-eq** | **Equal** (เท่ากับ) | $A = B$ | `if [ $NUM -eq 10 ]; then ... fi` |
| **-ne** | **Not Equal** (ไม่เท่ากับ) | $A \neq B$ | `if [ $AGE -ne 20 ]; then ... fi` |
| **-lt** | **Less Than** (น้อยกว่า) | $A < B$ | `if [ $A -lt 10 ]; then ... fi` |
| **-gt** | **Greater Than** (มากกว่า) | $A > B$ | `if [ $B -gt 20 ]; then ... fi` |
| **-le** | **Less or Equal** (น้อยกว่าหรือเท่ากับ) | $A \le B$ | `if [ $X -le 10 ]; then ... fi` |
| **-ge** | **Greater or Equal** (มากกว่าหรือเท่ากับ) | $A \ge B$ | `if [ $Y -ge 90 ]; then ... fi` |

---

