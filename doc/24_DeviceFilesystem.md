
---

## 1) รวม **คำสั่งทั้งหมดในสไลด์** (แบบสั้น ๆ)

### fdisk / จัดการพาร์ทิชัน

```bash
sudo fdisk [options] <device>
sudo fdisk -l /dev/sda
sudo fdisk -l          # ดูดิสก์ทั้งหมด
sudo fdisk /dev/sdb    # เข้าโหมด interactive
```

คีย์ในโหมด `fdisk` interactive

```text
m  # help
p  # ดู partition table
n  # สร้าง partition ใหม่
d  # ลบ partition
t  # เปลี่ยนชนิด partition
w  # บันทึกแล้วออก
q  # ออกโดยไม่เซฟ
```

ตัวอย่างสร้าง partition ใหม่บน `/dev/sdb`

```text
o        # ล้าง partition table (แบบใหม่)
n        # new partition
p        # เลือก primary
<Enter>  # ใช้ค่า default start
<Enter>  # ใช้ค่า default end (ใช้ทั้งลูก)
w        # เขียนค่าลงดิสก์
```

---

### สร้าง filesystem + mount (ext4)

```bash
sudo fdisk -l /dev/sdb
sudo mkfs -t ext4 /dev/sdb1
sudo mkdir /mnt/newdisk
sudo mount /dev/sdb1 /mnt/newdisk
df -Th
```

Unmount:

```bash
sudo umount /dev/sdb1
# หรือ
sudo umount /mnt/newdisk
```

---

### สร้าง filesystem แบบ VFAT

```bash
sudo mkfs -t vfat /dev/sdb1
sudo mount /dev/sdb1 /mnt/newdisk
df -Th
```

---

### NFS – ติดตั้งแพ็กเกจ

**ฝั่ง Server**

```bash
sudo apt install nfs-kernel-server
```

**ฝั่ง Client**

```bash
sudo apt install nfs-common
```

---

### NFS – ตั้งค่า Server

```bash
sudo mkdir /var/nfs
sudo chown nobody:nogroup /var/nfs
sudo chmod 777 /var/nfs
sudo nano /etc/exports
# เพิ่มบรรทัด:
/var/nfs 192.168.1.100(rw,sync,no_subtree_check)

sudo exportfs -a
sudo service nfs-kernel-server start
```

---

### NFS – ตั้งค่า Client

```bash
sudo mkdir -p /mnt/nfspoint
sudo mount 192.168.1.1:/var/nfs /mnt/nfspoint
df -h
sudo umount /mnt/nfspoint
```

---

## 2) สรุปเป็น **ขั้นตอนแบบที่น่าจะออก Lab** (command ล้วน ๆ)

### Lab 1: สร้างพาร์ทิชันใหม่บนแฟลชไดรฟ์, ฟอร์แมต ext4, mount แล้วเช็ค

1. เสียบแฟลชไดรฟ์แล้วหาว่าเป็นดิสก์ไหน

   ```bash
   sudo fdisk -l
   ```
2. สมมติได้ ` /dev/sdb` ให้เข้า fdisk

   ```bash
   sudo fdisk /dev/sdb
   ```
3. ใน fdisk ทำตามนี้

   ```text
   o    # ล้าง partition table (ถ้าต้องการ)
   n    # new partition
   p    # primary
   <Enter>  # ค่าเริ่มต้น
   <Enter>  # ใช้ทั้งดิสก์
   w    # เซฟ
   ```
4. ดูยืนยันว่ามี `/dev/sdb1`

   ```bash
   sudo fdisk -l /dev/sdb
   ```
5. ฟอร์แมตเป็น ext4

   ```bash
   sudo mkfs -t ext4 /dev/sdb1
   ```
6. สร้างโฟลเดอร์สำหรับ mount

   ```bash
   sudo mkdir /mnt/newdisk
   ```
7. mount พาร์ทิชัน

   ```bash
   sudo mount /dev/sdb1 /mnt/newdisk
   ```
8. เช็คว่ามีในตาราง mount

   ```bash
   df -Th
   ```
9. ถ้าข้อสอบให้ unmount

   ```bash
   sudo umount /mnt/newdisk
   # หรือ
   sudo umount /dev/sdb1
   ```

---

### Lab 2: ฟอร์แมตพาร์ทิชันเป็น VFAT แล้ว mount

(ต่อจากที่มี `/dev/sdb1` แล้ว)

1. ฟอร์แมตเป็น vfat

   ```bash
   sudo mkfs -t vfat /dev/sdb1
   ```
2. mount

   ```bash
   sudo mount /dev/sdb1 /mnt/newdisk
   ```
3. ตรวจสอบ

   ```bash
   df -Th
   ```
4. ถ้าให้ unmount

   ```bash
   sudo umount /mnt/newdisk
   ```

---

### Lab 3: ตั้งค่า NFS Server + Client ให้แชร์ `/var/nfs`

#### ฝั่ง Server (192.168.1.1)

1. ติดตั้งแพ็กเกจ

   ```bash
   sudo apt install nfs-kernel-server
   ```
2. สร้างโฟลเดอร์แชร์

   ```bash
   sudo mkdir /var/nfs
   sudo chown nobody:nogroup /var/nfs
   sudo chmod 777 /var/nfs
   ```
3. แก้ไฟล์ exports

   ```bash
   sudo nano /etc/exports
   ```

   เพิ่มบรรทัด

   ```text
   /var/nfs 192.168.1.100(rw,sync,no_subtree_check)
   ```
4. โหลด config เข้า NFS แล้ว start service

   ```bash
   sudo exportfs -a
   sudo service nfs-kernel-server start
   ```

#### ฝั่ง Client (192.168.1.100)

1. ติดตั้งแพ็กเกจ

   ```bash
   sudo apt install nfs-common
   ```
2. สร้างจุด mount

   ```bash
   sudo mkdir -p /mnt/nfspoint
   ```
3. mount share จาก server

   ```bash
   sudo mount 192.168.1.1:/var/nfs /mnt/nfspoint
   ```
4. ตรวจสอบ

   ```bash
   df -h
   ```
5. ถ้าโจทย์ให้ unmount

   ```bash
   sudo umount /mnt/nfspoint
   ```

---

