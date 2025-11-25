
---

## 1) รวมคำสั่ง Linux จากสไลด์นี้ (แบบรวบรัด)

### Monitoring (top)

```bash
top          # เปิด real-time monitoring
```

ในหน้า `top` เอง

* `k`          → kill process (จะถาม PID แล้วส่ง SIGTERM)
* `r`          → renice / เปลี่ยน nice value ของ process
* `q`          → ออกจาก top (อันนี้ใช้จริงเวลาปิด)

---

### Disk Usage

```bash
du           # รายงานการใช้พื้นที่ของ directory / file
df           # รายงานพื้นที่ดิสก์ทั้งหมด + เหลือเท่าไร
```

(เวลาใช้จริงมักเป็น)

```bash
du -sh <dir>     # ดูขนาด dir แบบสรุป
df -h            # ดูพื้นที่ดิสก์แบบอ่านง่าย (human-readable)
```

---

### Log files (path สำคัญ)

```bash
cd /var/log      # เข้าไปดู log
ls /var/log      # รายชื่อไฟล์ log ทั้งหมด
```

---

### Tar – Full / Incremental / Differential Backup

โครงหลักจากสไลด์:

```bash
tar [option] <filename> <stuff-to-backup>
# options สำคัญ: c / x / v / f / z
# c = create, x = extract, v = verbose, f = file, z = gzip
```

#### Full backup ด้วย tar

```bash
tar -cvf full.tar testdir
```

---

#### Incremental backup ด้วย tar (`-g` + snapshot file)

**สร้าง full backup ครั้งแรก**

```bash
tar -g snap.file -cvf full.tar testdir
```

**Incremental #1**

```bash
tar -g snap.file -cvf inc1.tar testdir
```

**Incremental #2**

```bash
tar -g snap.file -cvf inc2.tar testdir
```

**Restore จาก incremental #2**

```bash
tar -xvf full.tar    # restore full
tar -xvf inc1.tar    # restore inc1
tar -xvf inc2.tar    # restore inc2
```

---

#### Differential backup ด้วย tar

ใช้ `cp` ทำ snapshot diff ตามสไลด์

```bash
cp <full-snapshot> <diff-snapshot>
tar -g <diff-snapshot> -cvf <target-diff> <stuff>
```

**ตัวอย่าง backup `testdir`**

```bash
# Full
tar -g fullsnap.file -cvf full.tar testdir

# Differential #1
cp fullsnap.file diffsnap.file
tar -g diffsnap.file -cvf diff1.tar testdir

# Differential #2
cp fullsnap.file diffsnap.file
tar -g diffsnap.file -cvf diff2.tar testdir
```

**Restore จาก differential #2**

```bash
tar -xvf full.tar    # restore full
tar -xvf diff2.tar   # restore diff2
```

---

## 2) สิ่งที่น่าออกสอบ lab + Step-by-step (สั้น ๆ)

### Lab 1 – ใช้ `top` monitor / kill / renice

**เป้า:** แคปหน้าจอแสดง process / ฆ่าโปรเซส / เปลี่ยน priority

1. เปิด terminal

   ```bash
   top
   ```
2. เพื่อ kill โปรเซส

   * กด `k`
   * ใส่ `PID` ของโปรเซสที่อยาก kill
   * กด Enter
3. เพื่อเปลี่ยน nice value (priority)

   * กด `r`
   * ใส่ `PID`
   * ใส่ค่า nice ใหม่ (เช่น 10 หรือ -5)
4. กด `q` เพื่อออกจาก `top`

---

### Lab 2 – เช็กพื้นที่ดิสก์ด้วย `df` และ `du`

**เป้า:** แคปหน้าจอรายงานการใช้ดิสก์ / ขนาดโฟลเดอร์

1. ดูภาพรวมดิสก์

   ```bash
   df -h
   ```
2. เข้าไปที่ directory เป้าหมาย (เช่น `/home/user`)

   ```bash
   cd /home/user
   ```
3. ดูขนาดรวมของทุกโฟลเดอร์ย่อย

   ```bash
   du -sh *
   ```
4. เลือกจังหวะแคปหน้าจอส่งอาจารย์

---

### Lab 3 – ดู log files ที่ `/var/log`

**เป้า:** แสดงว่าเข้าถูกที่และเห็น log file

1. เข้าไปยังโฟลเดอร์ log

   ```bash
   cd /var/log
   ```
2. ดูรายการไฟล์ log

   ```bash
   ls
   ```
3. (ถ้าอยากโชว์การเปิด log file สักอัน)

   ```bash
   less syslog     # หรือ messages แล้วแต่ดิสโทร
   ```
4. แคปหน้าจอ `ls` และ/หรือหน้าจอ `less`

---

### Lab 4 – ทำ full backup ด้วย tar

**เป้า:** สร้างไฟล์ backup ของโฟลเดอร์ เช่น `testdir`

1. ไปยังโฟลเดอร์ที่มี `testdir`

   ```bash
   cd /path/ที่มี/testdir
   ```
2. สร้าง full backup

   ```bash
   tar -cvf full.tar testdir
   ```
3. ตรวจว่ามีไฟล์ `full.tar` จริง

   ```bash
   ls
   ```
4. แคปหน้าจอแสดงคำสั่ง + ไฟล์ `full.tar`

---

### Lab 5 – Incremental backup ด้วย `tar -g`

**เป้า:** ทำ full + incremental 2 ครั้ง ตามตัวอย่างสไลด์

1. สร้าง full backup + snapshot

   ```bash
   tar -g snap.file -cvf full.tar testdir
   ```
2. แก้ไขไฟล์ใน `testdir` (สร้าง/ลบ/แก้ไขไฟล์อะไรก็ได้)
3. ทำ Incremental #1

   ```bash
   tar -g snap.file -cvf inc1.tar testdir
   ```
4. แก้ไขไฟล์ใน `testdir` รอบ 2
5. ทำ Incremental #2

   ```bash
   tar -g snap.file -cvf inc2.tar testdir
   ```
6. ใช้ `ls` เช็กว่าได้ `full.tar`, `inc1.tar`, `inc2.tar` ครบ

   ```bash
   ls
   ```

---

### Lab 6 – Restore จาก incremental backup

**เป้า:** ลองลบโฟลเดอร์ แล้ว restore กลับจาก full + incremental

1. ลบ `testdir` ทิ้ง (ระวัง path)

   ```bash
   rm -rf testdir
   ```
2. Restore full ก่อน

   ```bash
   tar -xvf full.tar
   ```
3. Restore inc1

   ```bash
   tar -xvf inc1.tar
   ```
4. Restore inc2

   ```bash
   tar -xvf inc2.tar
   ```
5. ใช้ `ls` และ `ls testdir` เช็กว่าไฟล์กลับมาครบ

---

### Lab 7 – Differential backup ด้วย tar

**เป้า:** ทำ full + diff1 + diff2 ตามตัวอย่างในสไลด์

1. สร้าง full backup + snapshot

   ```bash
   tar -g fullsnap.file -cvf full.tar testdir
   ```
2. แก้ไฟล์ใน `testdir`
3. Differential #1

   ```bash
   cp fullsnap.file diffsnap.file
   tar -g diffsnap.file -cvf diff1.tar testdir
   ```
4. แก้ไฟล์ใน `testdir` อีกครั้ง
5. Differential #2

   ```bash
   cp fullsnap.file diffsnap.file
   tar -g diffsnap.file -cvf diff2.tar testdir
   ```
6. `ls` เช็กว่าได้ `full.tar diff1.tar diff2.tar`

---

### Lab 8 – Restore จาก differential backup

**เป้า:** ลบแล้ว restore แค่ full + diff2

1. ลบ `testdir`

   ```bash
   rm -rf testdir
   ```
2. Restore full

   ```bash
   tar -xvf full.tar
   ```
3. Restore diff2

   ```bash
   tar -xvf diff2.tar
   ```
4. เช็กไฟล์ใน `testdir`

   ```bash
   ls testdir
   ```

---


