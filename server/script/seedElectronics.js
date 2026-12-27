const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const Admin = require('../models/Admin');
const Category = require('../models/Category');
const Product = require('../models/Product');

const CATEGORIES = [
  {
    category: 'Single-Board Computers',
    description: 'Compact Linux-powered single-board computers like Raspberry Pi for AI, robotics, edge computing, and home automation.',
    picture: '1772083963790_Raspberry Pi 4 Model B .png',
    status: 'active',
  },
  {
    category: 'Arduino & Dev Boards',
    description: 'Open-source microcontroller development boards for rapid prototyping, STEM education, and embedded systems.',
    picture: 'uno-cat.png',
    status: 'active',
  },
  {
    category: 'IoT & Wi-Fi Modules',
    description: 'Wireless Wi-Fi and Bluetooth microcontrollers designed for smart home, telemetry, and connected IoT devices.',
    picture: 'esp32-cat.jpg',
    status: 'active',
  },
  {
    category: 'Sensors & Detectors',
    description: 'Precision analog and digital sensors for temperature, humidity, distance, gas, sound, motion, and light measurement.',
    picture: '1772125374747_MPU6050.png',
    status: 'active',
  },
  {
    category: 'Displays & Indicators',
    description: 'OLED screens, 7-segment LED modules, and visual readouts for crisp microcontroller interfaces.',
    picture: '1773724561610_7-Segment Displays  .png',
    status: 'active',
  },
  {
    category: 'Motors & Drivers',
    description: 'Servo motors, H-bridge motor drivers, and actuators for robotics, RC cars, and mechatronics builds.',
    picture: 'l298n-cat.jpg',
    status: 'active',
  },
  {
    category: 'Relays & Switching',
    description: 'Optocoupler relay boards and high-voltage switching modules for home automation and industrial control.',
    picture: 'relay-cat.jpg',
    status: 'active',
  },
];

const PRODUCTS = [
  {
    name: 'Raspberry Pi 4 Model B (4GB RAM)',
    categoryName: 'Single-Board Computers',
    brandName: 'Raspberry Pi Foundation',
    actualPrice: '5499',
    discount: '12',
    stock: '24',
    stockStatus: 'inStock',
    tag: 'Bestseller',
    images: '1772000839005_Raspberry Pi 4 Model B .png',
    height: '16 mm',
    width: '56 mm',
    description: 'High-performance quad-core single-board computer featuring dual 4K micro-HDMI outputs, Gigabit Ethernet, dual-band Wi-Fi, Bluetooth 5.0, and 4GB LPDDR4 RAM. Ideal for AI vision, servers, and desktop replacement projects.',
    attributes: 'Processor: Broadcom BCM2711 Quad-Core Cortex-A72 @ 1.5GHz | RAM: 4GB LPDDR4-3200 | Wireless: Dual-band 2.4/5GHz Wi-Fi + BT 5.0 | Video: 2x Micro-HDMI (up to 4K@60fps) | Ports: 2x USB 3.0, 2x USB 2.0, Gigabit Ethernet | Power: 5V / 3A USB-C | GPIO: 40-pin Header',
    freeDelivery: 'true',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '1-Year Warranty',
    refundPolicy: 'Full refund if returned sealed within 7 days of delivery.',
  },
  {
    name: 'Raspberry Pi 3 Model B+ (1GB RAM)',
    categoryName: 'Single-Board Computers',
    brandName: 'Raspberry Pi Foundation',
    actualPrice: '3699',
    discount: '10',
    stock: '18',
    stockStatus: 'inStock',
    tag: 'Popular',
    images: '1772001094340_Raspberry Pi 3 Model B .png',
    height: '17 mm',
    width: '56 mm',
    description: 'Reliable single-board computer with improved thermal management, dual-band wireless LAN, Bluetooth 4.2, and faster Ethernet over USB 2.0. Perfect for RetroPie, smart mirrors, and IoT gateways.',
    attributes: 'Processor: Broadcom BCM2837B0 Quad-Core @ 1.4GHz | RAM: 1GB LPDDR2 SDRAM | Wireless: 2.4/5GHz Wi-Fi + BT 4.2/BLE | Video: Full-size HDMI | Ports: 4x USB 2.0, 300Mbps Ethernet | Power: 5V / 2.5A Micro-USB | GPIO: 40-pin Header',
    freeDelivery: 'true',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '6-Month Warranty',
    refundPolicy: 'Full refund for unused units returned within 7 days.',
  },
  {
    name: 'Arduino UNO R3 SMD Board + USB Cable',
    categoryName: 'Arduino & Dev Boards',
    brandName: 'Arduino Compatible',
    actualPrice: '499',
    discount: '18',
    stock: '85',
    stockStatus: 'inStock',
    tag: 'Starter Pick',
    images: '1773724383366_UNO R3 SMD Board .png',
    height: '15 mm',
    width: '53.4 mm',
    description: 'Classic ATmega328P SMD microcontroller development board bundled with a USB Type-A to B programming cable. Plug-and-play compatibility with Arduino IDE, shields, and thousands of beginner tutorials.',
    attributes: 'MCU: ATmega328P (SMD) | Operating Voltage: 5V | Recommended Input: 7V – 12V DC | Digital I/O Pins: 14 (6 PWM) | Analog Input Pins: 6 | Flash Memory: 32KB | USB Chip: CH340G | Included: USB Programming Cable',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: 'Replacement or refund on manufacturing defects within 7 days.',
  },
  {
    name: 'ESP32 DevKit V1 Wi-Fi + Bluetooth Board',
    categoryName: 'IoT & Wi-Fi Modules',
    brandName: 'Espressif ESP-WROOM-32',
    actualPrice: '399',
    discount: '15',
    stock: '64',
    stockStatus: 'inStock',
    tag: 'Trending',
    images: 'esp32-devkit.jpg',
    height: '13 mm',
    width: '28 mm',
    description: 'Dual-core 32-bit Wi-Fi and Bluetooth BLE development board with CP2102 USB-UART bridge. Built for smart home automation, MQTT dashboards, OTA updates, and low-power sensor nodes.',
    attributes: 'MCU: Dual-Core Xtensa LX6 @ 240MHz | Wireless: 2.4GHz Wi-Fi (802.11 b/g/n) + BT 4.2/BLE | Logic Voltage: 3.3V | Flash: 4MB | SRAM: 520KB | GPIO Pins: 30 (ADC, DAC, SPI, I2C, UART, PWM) | USB Interface: Micro-USB (CP2102)',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: 'Easy replacement if DOA reported within 7 days.',
  },
  {
    name: 'DHT22 Digital Temperature & Humidity Sensor',
    categoryName: 'Sensors & Detectors',
    brandName: 'Aosong (AM2302)',
    actualPrice: '249',
    discount: '16',
    stock: '92',
    stockStatus: 'inStock',
    tag: 'Precision',
    images: '1773033873400_DHT22.png',
    height: '15 mm',
    width: '20 mm',
    description: 'Calibrated digital temperature and relative humidity sensor breakout board with pre-soldered pull-up resistor. More accurate and wider range than DHT11 for weather stations and greenhouse monitors.',
    attributes: 'Operating Voltage: 3.3V – 5.5V DC | Temp Range: -40°C to +80°C (±0.5°C) | Humidity Range: 0% – 100% RH (±2%) | Interface: Single-Wire Digital | Sampling Rate: 0.5 Hz (every 2s) | Pins: VCC, OUT, GND',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: 'Replacement available for defective sensor readings.',
  },
  {
    name: 'HC-SR04 Ultrasonic Distance Sensor Module',
    categoryName: 'Sensors & Detectors',
    brandName: 'Generic Robotics',
    actualPrice: '99',
    discount: '20',
    stock: '150',
    stockStatus: 'inStock',
    tag: 'Value Deal',
    images: 'hcsr04-ultrasonic.jpg',
    height: '20 mm',
    width: '45 mm',
    description: 'Popular non-contact ultrasonic ranging module providing stable 2cm to 400cm obstacle detection. Essential for autonomous robot cars, water-level indicators, and parking assistants.',
    attributes: 'Operating Voltage: 5V DC | Working Current: 15mA | Measuring Range: 2 cm – 400 cm | Accuracy: ±3 mm | Measuring Angle: 15° | Frequency: 40 kHz | Interface: Trigger / Echo (4-Pin)',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: 'Replaced free if defective on arrival.',
  },
  {
    name: 'MQ-2 Gas & Smoke Detector Sensor Module',
    categoryName: 'Sensors & Detectors',
    brandName: 'Flying-Fish',
    actualPrice: '149',
    discount: '13',
    stock: '76',
    stockStatus: 'inStock',
    tag: 'Safety',
    images: '1773294041676_MQ-2 .png',
    height: '22 mm',
    width: '32 mm',
    description: 'High-sensitivity SnO2 gas sensor module capable of detecting LPG, smoke, propane, methane, alcohol, and hydrogen. Features both analog output for ppm estimation and adjustable digital comparator trigger.',
    attributes: 'Operating Voltage: 5V DC | Detectable Gases: LPG, Smoke, Methane, Alcohol, H2 | Range: 300 – 10,000 ppm | Output: Analog (AO) & Digital (DO) | Potentiometer: Onboard Threshold Adjust | Heater Power: ~800mW',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: 'Refund/replacement on transit damage or DOA.',
  },
  {
    name: 'DS18B20 Waterproof Temperature Sensor Probe',
    categoryName: 'Sensors & Detectors',
    brandName: 'Maxim / Dallas Compatible',
    actualPrice: '169',
    discount: '15',
    stock: '54',
    stockStatus: 'inStock',
    tag: 'Waterproof',
    images: '1773640445067_DS18B20 .png',
    height: '6 mm',
    width: '50 mm',
    description: 'Stainless-steel encapsulated digital 1-Wire temperature probe with 1-meter waterproof cable. Ideal for aquariums, soil monitoring, liquid tanks, and outdoor weather enclosures.',
    attributes: 'Operating Voltage: 3.0V – 5.5V | Temp Range: -55°C to +125°C | Accuracy: ±0.5°C (-10°C to +85°C) | Resolution: 9 to 12-bit selectable | Interface: Dallas 1-Wire | Cable Length: 1 Meter | Sheath: Stainless Steel',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: 'Full refund if unopened within 7 days.',
  },
  {
    name: 'KY-038 High Sensitivity Sound Sensor Module',
    categoryName: 'Sensors & Detectors',
    brandName: 'Keyes / MakerLab',
    actualPrice: '89',
    discount: '12',
    stock: '110',
    stockStatus: 'inStock',
    tag: 'Budget',
    images: '1773036715546_KY-038 .png',
    height: '12 mm',
    width: '35 mm',
    description: 'Electret microphone sound detection module with LM393 comparator and blue trimpot for sensitivity tuning. Great for clap switches, voice-triggered LEDs, and ambient noise alarms.',
    attributes: 'Operating Voltage: 3.3V – 5V DC | Comparator IC: LM393 | Output: Analog (AO) & Digital (DO) | Microphone: High-sensitivity Electret | Indicators: Power & Trigger LEDs | Mounting Hole: 3mm',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: '7-day replacement for defective boards.',
  },
  {
    name: 'MPU6050 6-Axis Gyroscope & Accelerometer',
    categoryName: 'Sensors & Detectors',
    brandName: 'InvenSense / GY-521',
    actualPrice: '179',
    discount: '14',
    stock: '68',
    stockStatus: 'inStock',
    tag: 'Robotics',
    images: 'mpu6050-gyro.png',
    height: '3 mm',
    width: '21 mm',
    description: 'Integrated 3-axis MEMS accelerometer and 3-axis gyroscope breakout board (GY-521) with onboard Digital Motion Processor (DMP) and included header pins. Built for drones, gimbals, and self-balancing bots.',
    attributes: 'Supply Voltage: 3.3V – 5V (onboard LDO) | Axes: 3-Axis Gyro + 3-Axis Accel | Interface: I2C (0x68 / 0x69) | Gyro Range: ±250 to ±2000°/s | Accel Range: ±2g to ±16g | ADC: 16-bit per channel | Pins: 8-pin included',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: 'Replacement within 7 days for non-working chips.',
  },
  {
    name: 'LDR 5mm Light Dependent Resistor (Pack of 10)',
    categoryName: 'Sensors & Detectors',
    brandName: 'MakerPack India',
    actualPrice: '59',
    discount: '15',
    stock: '240',
    stockStatus: 'inStock',
    tag: 'Pack of 10',
    images: 'ldr-sensor.png',
    height: '5 mm',
    width: '5 mm',
    description: 'GL5528 cadmium-sulfide photoresistor pack ideal for automatic street lights, line-follower robots, solar trackers, and ambient brightness dimming circuits.',
    attributes: 'Type: GL5528 Photoresistor | Pack Quantity: 10 Pieces | Max Voltage: 150V DC | Max Power: 100mW | Light Resistance: 10 – 20 kΩ | Dark Resistance: 1 MΩ | Peak Wavelength: 540 nm',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: 'Easy refund on damaged or missing pack items.',
  },
  {
    name: '0.96" I2C OLED Display Module (128x64)',
    categoryName: 'Displays & Indicators',
    brandName: 'SSD1306 Driver',
    actualPrice: '249',
    discount: '20',
    stock: '72',
    stockStatus: 'inStock',
    tag: 'Hot Pick',
    images: 'oled-display.jpg',
    height: '27 mm',
    width: '27 mm',
    description: 'Ultra-sharp self-emitting OLED display requiring zero backlight and only two I2C data wires. Perfect for compact sensor dashboards, battery meters, and wearable Arduino/ESP32 gadgets.',
    attributes: 'Size: 0.96 inch | Resolution: 128 × 64 pixels | Driver IC: SSD1306 | Interface: I2C (VCC, GND, SCL, SDA) | Supply Voltage: 3.3V – 5V DC | Viewing Angle: >160° | Power Consumption: ~0.04W normal',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: 'Free replacement if screen shows dead pixels on arrival.',
  },
  {
    name: '4-Digit 7-Segment LED Display (TM1637)',
    categoryName: 'Displays & Indicators',
    brandName: 'HW Robotics',
    actualPrice: '119',
    discount: '16',
    stock: '95',
    stockStatus: 'inStock',
    tag: 'Classic',
    images: '7segment-display.png',
    height: '24 mm',
    width: '42 mm',
    description: 'Bright 0.36-inch 4-digit red/white 7-segment display with integrated TM1637 driver chip and colon indicator. Controlled with just CLK and DIO pins — ideal for digital clocks, timers, and counters.',
    attributes: 'Digits: 4-Digit with Clock Colon | Driver IC: TM1637 | Operating Voltage: 3.3V – 5V DC | Interface: 2-Wire (CLK, DIO) | Brightness: 8 Adjustable Levels | Mounting: 4x M2 Corner Holes',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: 'Refund/replacement available within 7 days.',
  },
  {
    name: 'L298N Dual H-Bridge Motor Driver Module',
    categoryName: 'Motors & Drivers',
    brandName: 'ST L298N Chipset',
    actualPrice: '199',
    discount: '15',
    stock: '60',
    stockStatus: 'inStock',
    tag: 'Robotics',
    images: 'l298n-driver.jpg',
    height: '27 mm',
    width: '43 mm',
    description: 'Heavy-duty dual H-bridge motor driver board with integrated aluminum heatsink and onboard 5V regulator. Independently controls speed and direction of 2 DC motors or 1 bipolar stepper motor.',
    attributes: 'Driver IC: L298N Dual H-Bridge | Motor Supply: 5V – 35V DC | Peak Current: 2A per channel | Logic Voltage: 5V | Channels: 2 DC Motors / 1 Stepper | Protection: Flyback Diodes | Onboard 5V Regulator: Yes (78M05)',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: 'Full replacement if module fails on initial bench test.',
  },
  {
    name: 'SG90 9g Micro Servo Motor (180°)',
    categoryName: 'Motors & Drivers',
    brandName: 'TowerPro Compatible',
    actualPrice: '129',
    discount: '14',
    stock: '130',
    stockStatus: 'inStock',
    tag: 'Bestseller',
    images: 'sg90-servo.jpg',
    height: '29 mm',
    width: '12 mm',
    description: 'Lightweight translucent-blue 9g micro servo motor delivering smooth 180-degree positional control via standard PWM signals. Comes with servo horns and mounting screws for robotic arms, pan-tilt rigs, and RC planes.',
    attributes: 'Operating Voltage: 4.8V – 6.0V DC | Stall Torque: 1.8 kg·cm (at 4.8V) | Rotation Angle: 180° | Speed: 0.1 s/60° | Weight: 9 g | Gear Type: Nylon/POM | Connector: 3-Pin JR/Futaba (25cm cable)',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: '7-day easy replacement for defective gears or motor.',
  },
  {
    name: '5V 4-Channel Optocoupler Relay Module',
    categoryName: 'Relays & Switching',
    brandName: 'Songle / SRD-05VDC',
    actualPrice: '229',
    discount: '13',
    stock: '55',
    stockStatus: 'inStock',
    tag: 'Automation',
    images: 'relay-4ch.jpg',
    height: '19 mm',
    width: '56 mm',
    description: 'Isolated 4-channel 5V relay switching board equipped with Songle relays, optocouplers, indicator LEDs, and screw terminals. Safely control AC bulbs, fans, solenoids, and pumps from Arduino, Raspberry Pi, or ESP32.',
    attributes: 'Channels: 4 Independent SPDT Relays | Coil Voltage: 5V DC | Trigger Mode: Active Low (Opto-Isolated) | Contact Rating: 10A @ 250V AC / 30V DC | Indicators: Power + 4 Channel LEDs | Terminals: Green Screw Blocks',
    freeDelivery: 'false',
    isCod: 'true',
    returnPolicy: '7-Day Return',
    replacementPolicy: '7-Day Replacement',
    refundPolicy: 'Replacement within 7 days for defective relay channels.',
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB:', process.env.MONGO_URI);

  // 1. Ensure Admin exists
  const adminEmail = 'admin@gmail.com';
  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('admin1234', 10);
    await Admin.create({
      name: 'Satyam Shukla',
      email: adminEmail,
      password: hashedPassword,
    });
    console.log('✓ Admin account created:', adminEmail);
  } else {
    console.log('• Admin account already exists:', adminEmail);
  }

  // 2. Seed Categories idempotently
  const categoryMap = {};
  for (const cat of CATEGORIES) {
    let doc = await Category.findOne({ category: cat.category });
    if (!doc) {
      doc = await Category.create(cat);
      console.log('✓ Added category:', cat.category);
    } else {
      doc.description = cat.description;
      doc.picture = cat.picture;
      doc.status = 'active';
      await doc.save();
      console.log('• Updated category:', cat.category);
    }
    categoryMap[cat.category] = doc._id;
  }

  // 3. Seed Products idempotently
  for (const item of PRODUCTS) {
    const { categoryName, ...rest } = item;
    const payload = {
      ...rest,
      category: categoryMap[categoryName],
      status: 'active',
    };
    const existing = await Product.findOne({ name: item.name });
    if (!existing) {
      await Product.create(payload);
      console.log('✓ Added product:', item.name);
    } else {
      await Product.findByIdAndUpdate(existing._id, payload);
      console.log('• Updated product:', item.name);
    }
  }

  const catCount = await Category.countDocuments({ status: 'active' });
  const prodCount = await Product.countDocuments({ status: 'active' });
  console.log(`\nDone! Active Categories: ${catCount}, Active Products: ${prodCount}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
