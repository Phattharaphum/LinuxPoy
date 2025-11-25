
---

## 1) รวมคำสั่งทั้งหมดที่โผล่ในสไลด์ (แบบสั้นๆ)

### ดู IP / Interface

```bash
ip addr
ip a
ip address show
ip a s
ifconfig
```

### ตั้ง IP ชั่วคราว (ใช้ ip)

```bash
ip address add IP/NETMASK dev DEVICE
sudo ip addr add 10.11.12.13/255.255.255.0 dev enp2s0
sudo ip addr del 10.11.12.13/24 dev enp2s0
```

### ตั้ง IP ชั่วคราว (ใช้ ifconfig)

```bash
ifconfig DEVICE addr IP netmask SUBNETMASK
sudo ifconfig enp2s0 10.11.12.13
sudo ifconfig enp2s0 10.11.12.13 netmask 255.255.255.0
sudo ifconfig enp2s0 0.0.0.0        # ลบ IP
```

### ตั้ง Default Gateway ชั่วคราว (ip)

```bash
ip route add default via GATEWAY_IP
ip route del default
ip route show

sudo ip route add default via 10.11.12.13
sudo ip route del default
ip route show
```

### ตั้ง Default Gateway ชั่วคราว (route)

```bash
route add default gw GATEWAY_IP
route delete default gw GATEWAY_IP
route -n

sudo route add default gw 10.11.12.13
sudo route delete default gw 10.11.12.13
route -n
```

### ปิด/เปิด interface ชั่วคราว

```bash
ip link set DEVICE down
ip link set DEVICE up

sudo ip link set enp2s0 down
sudo ip link set enp2s0 up

ifconfig DEVICE down
ifconfig DEVICE up

sudo ifconfig enp2s0 down
sudo ifconfig enp2s0 up
```

### ตั้ง nameserver ชั่วคราว

ไฟล์:

```bash
/etc/resolv.conf
```

เนื้อหาตัวอย่างที่ต้องใส่ในไฟล์:

```text
nameserver 203.131.208.2
nameserver 8.8.8.8
```

### Netplan – ตั้ง Static IP (ถาวร) สำหรับสายแลน

ไฟล์ตัวอย่าง `/etc/netplan/01-xxx.yaml`:

```yaml
network:
  version: 2
  renderer: networkd
  ethernets:
    enp2s0:
      dhcp4: no
      addresses: [192.168.1.150/24]
      gateway4: 192.168.1.1
      nameservers:
        addresses: [203.131.208.2, 8.8.8.8]
```

คำสั่งที่ใช้:

```bash
sudo netplan apply
sudo systemctl restart NetworkManager
```

### Netplan – WiFi ใช้ DHCP (ถาวร)

ไฟล์ตัวอย่าง `/etc/netplan/01-xxx.yaml`:

```yaml
network:
  version: 2
  renderer: networkd
  wifis:
    wlp3s0:
      dhcp4: yes
      access-points:
        "MyWiFiNetwork":
          password: "MySecurePassword"
```

คำสั่ง:

```bash
sudo netplan apply
sudo systemctl restart NetworkManager
```

### เช็กเน็ต / แก้ปัญหา

```bash
sudo netplan try
ip addr             # หรือ ip a  ดู IP
ip route show       # ดู route
route -n            # ดู route แบบเก่า
ping 8.8.8.8        # (ใช้ ping test ได้)
sudo journalctl -u systemd-networkd
```

---

## 2) ไอเดียโจทย์ Lab + step-by-step (แบบกระชับ)

### Lab 1: เช็ก IP, netmask, gateway

1. ดู IP และ netmask ของทุก interface

   ```bash
   ip addr
   # หรือ
   ifconfig
   ```
2. ดู routing table / default gateway

   ```bash
   ip route show
   route -n
   ```

---

### Lab 2: ตั้ง IP ชั่วคราวด้วย `ip`

**โจทย์:** ให้ตั้ง IP `10.11.12.13/24` บน `enp2s0` แล้วเช็ก

1. เพิ่ม IP

   ```bash
   sudo ip addr add 10.11.12.13/24 dev enp2s0
   ```
2. เช็กว่าตั้งสำเร็จไหม

   ```bash
   ip addr
   ```
3. ลบ IP ออก

   ```bash
   sudo ip addr del 10.11.12.13/24 dev enp2s0
   ```

---

### Lab 3: ตั้ง IP ชั่วคราวด้วย `ifconfig`

**โจทย์:** ตั้ง IP `10.11.12.13` netmask `255.255.255.0`

1. ตั้ง IP

   ```bash
   sudo ifconfig enp2s0 10.11.12.13 netmask 255.255.255.0
   ```
2. ตรวจสอบ

   ```bash
   ifconfig enp2s0
   ```
3. ลบ IP

   ```bash
   sudo ifconfig enp2s0 0.0.0.0
   ```

---

### Lab 4: ตั้ง Default Gateway ชั่วคราว

**โจทย์:** ตั้ง default gateway = `10.11.12.1`

วิธีใช้ `ip`

1. เพิ่ม gateway

   ```bash
   sudo ip route add default via 10.11.12.1
   ```
2. เช็ก

   ```bash
   ip route show
   ```
3. ลบ gateway

   ```bash
   sudo ip route del default
   ```

หรือวิธีใช้ `route`

```bash
sudo route add default gw 10.11.12.1
route -n
sudo route delete default gw 10.11.12.1
```

---

### Lab 5: ปิด/เปิดการ์ดเน็ต

**โจทย์:** ปิด/เปิด `enp2s0`

ใช้ `ip`

```bash
sudo ip link set enp2s0 down
ip addr       # ดูว่าหายไหม
sudo ip link set enp2s0 up
ip addr
```

หรือใช้ `ifconfig`

```bash
sudo ifconfig enp2s0 down
ifconfig
sudo ifconfig enp2s0 up
ifconfig
```

---

### Lab 6: ตั้ง DNS ชั่วคราว

**โจทย์:** เปลี่ยน DNS เป็น `203.131.208.2` กับ `8.8.8.8`

1. แก้ไฟล์

   ```bash
   sudo nano /etc/resolv.conf
   ```
2. ใส่เนื้อหาในไฟล์:

   ```text
   nameserver 203.131.208.2
   nameserver 8.8.8.8
   ```
3. เซฟแล้วลอง ping domain

   ```bash
   ping google.com
   ```

---

### Lab 7: ตั้ง Static IP แบบถาวรด้วย Netplan (สาย LAN)

**โจทย์:** ตั้งค่าให้ `enp2s0` เป็น `192.168.1.150/24`, gateway `192.168.1.1`

1. แก้ไฟล์ netplan (ชื่อไฟล์อาจต่างกัน)

   ```bash
   sudo nano /etc/netplan/01-xxx.yaml
   ```
2. ใส่ config ประมาณนี้:

   ```yaml
   network:
     version: 2
     renderer: networkd
     ethernets:
       enp2s0:
         dhcp4: no
         addresses: [192.168.1.150/24]
         gateway4: 192.168.1.1
         nameservers:
           addresses: [203.131.208.2, 8.8.8.8]
   ```
3. ทดสอบ config

   ```bash
   sudo netplan try
   ```
4. ใช้งานจริง + รีสตาร์ท network

   ```bash
   sudo netplan apply
   sudo systemctl restart NetworkManager
   ```
5. เช็ก IP

   ```bash
   ip addr
   ip route show
   ```

---

### Lab 8: ตั้ง WiFi ให้รับ IP ด้วย DHCP

**โจทย์:** ให้ `wlp3s0` ต่อ WiFi ชื่อ `"MyWiFiNetwork"` แบบ DHCP

1. แก้ไฟล์ netplan

   ```bash
   sudo nano /etc/netplan/01-xxx.yaml
   ```
2. ใส่ config:

   ```yaml
   network:
     version: 2
     renderer: networkd
     wifis:
       wlp3s0:
         dhcp4: yes
         access-points:
           "MyWiFiNetwork":
             password: "MySecurePassword"
   ```
3. ทดสอบแล้ว apply

   ```bash
   sudo netplan try
   sudo netplan apply
   sudo systemctl restart NetworkManager
   ```
4. เช็ก IP

   ```bash
   ip addr
   ```

---

### Lab 9: ตรวจสอบปัญหา network

1. เช็ก config netplan

   ```bash
   sudo netplan try
   ```
2. เช็ก IP / route

   ```bash
   ip addr
   ip route show
   route -n
   ```
3. ping ทดสอบ

   ```bash
   ping 8.8.8.8
   ```
4. ดู log network

   ```bash
   sudo journalctl -u systemd-networkd
   ```

---


