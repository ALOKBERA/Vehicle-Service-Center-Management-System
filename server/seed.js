require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Vehicle = require('./models/Vehicle');
const ServiceType = require('./models/ServiceType');
const Booking = require('./models/Booking');
const Invoice = require('./models/Invoice');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/vscms';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing collections
    await Invoice.deleteMany({});
    await Booking.deleteMany({});
    await Vehicle.deleteMany({});
    await ServiceType.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing database data.');

    // Passwords
    const adminPassword = await bcrypt.hash('Admin@123', 10);
    const mechPassword = await bcrypt.hash('Mech@123', 10);
    const custPassword = await bcrypt.hash('Cust@123', 10);

    // 1. Create Admin
    const admin = await User.create({
      name: 'Ramesh Sharma (Admin)',
      email: 'admin@vscms.com',
      phone: '9876543210',
      password: adminPassword,
      role: 'admin',
    });

    // 2. Create 3 Mechanics
    const mech1 = await User.create({
      name: 'Suresh Kumar',
      email: 'mech1@vscms.com',
      phone: '9876543211',
      password: mechPassword,
      role: 'mechanic',
    });

    const mech2 = await User.create({
      name: 'Amit Patel',
      email: 'mech2@vscms.com',
      phone: '9876543212',
      password: mechPassword,
      role: 'mechanic',
    });

    const mech3 = await User.create({
      name: 'Vikram Singh',
      email: 'mech3@vscms.com',
      phone: '9876543213',
      password: mechPassword,
      role: 'mechanic',
    });

    // 3. Create 1 Customer
    const customer = await User.create({
      name: 'Rahul Verma',
      email: 'customer@vscms.com',
      phone: '9876543214',
      password: custPassword,
      role: 'customer',
    });

    console.log('Created Users (Admin, 3 Mechanics, 1 Customer).');

    // 4. Create 2 Vehicles for Customer
    const vehicle1 = await Vehicle.create({
      owner: customer._id,
      registrationNumber: 'MH02AB1234',
      type: 'Car',
      make: 'Hyundai',
      model: 'i20 Asta',
      year: 2021,
      fuelType: 'Petrol',
    });

    const vehicle2 = await Vehicle.create({
      owner: customer._id,
      registrationNumber: 'MH02CD5678',
      type: 'Bike',
      make: 'Royal Enfield',
      model: 'Classic 350',
      year: 2022,
      fuelType: 'Petrol',
    });

    console.log('Created 2 Vehicles for Customer.');

    // 5. Create 7 Service Types
    const serviceTypesData = [
      { name: 'General Service', description: 'Comprehensive checkup, oil top-up, filter cleaning and tune-up.', basePrice: 2499 },
      { name: 'Oil Change', description: 'Engine oil replacement with genuine grade oil and filter change.', basePrice: 999 },
      { name: 'Brake Repair', description: 'Brake pad inspection, disc cleaning, and brake fluid check.', basePrice: 1499 },
      { name: 'Tyre Replacement', description: 'Tyre removal, new tyre mounting, and pressure calibration.', basePrice: 3200 },
      { name: 'Battery Check', description: 'Battery voltage testing, terminal cleanup, and health report.', basePrice: 499 },
      { name: 'AC Service', description: 'Cooling coil cleanup, gas check, and cabin filter servicing.', basePrice: 1899 },
      { name: 'Wheel Alignment', description: 'Computerized wheel alignment and balancing.', basePrice: 799 },
    ];

    const serviceTypes = await ServiceType.insertMany(serviceTypesData);
    console.log('Created 7 Service Types.');

    // 6. Create 3 Bookings in different statuses
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const past2Days = new Date(now);
    past2Days.setDate(past2Days.getDate() - 2);

    const past5Days = new Date(now);
    past5Days.setDate(past5Days.getDate() - 5);

    // Booking 1: Pending (Future date)
    const booking1 = await Booking.create({
      customer: customer._id,
      vehicle: vehicle1._id,
      serviceType: serviceTypes[0]._id, // General Service
      preferredDate: tomorrow,
      notes: 'Slight squeaking sound from rear wheels on high speed.',
      status: 'Pending',
      statusHistory: [
        { status: 'Pending', at: now },
      ],
    });

    // Booking 2: In Progress (Assigned to mech1)
    const booking2 = await Booking.create({
      customer: customer._id,
      vehicle: vehicle2._id,
      serviceType: serviceTypes[1]._id, // Oil Change
      preferredDate: past2Days,
      notes: 'Regular engine oil service needed.',
      status: 'In Progress',
      mechanic: mech1._id,
      mechanicNote: 'Engine oil drained, replacing oil filter now.',
      statusHistory: [
        { status: 'Pending', at: past2Days },
        { status: 'Assigned', at: past2Days },
        { status: 'In Progress', at: past2Days },
      ],
    });

    // Booking 3: Completed (Assigned to mech2)
    const booking3 = await Booking.create({
      customer: customer._id,
      vehicle: vehicle1._id,
      serviceType: serviceTypes[2]._id, // Brake Repair
      preferredDate: past5Days,
      notes: 'Front brake lever feeling loose.',
      status: 'Completed',
      mechanic: mech2._id,
      mechanicNote: 'Replaced front brake pads and bled the brake fluid line. Tested OK.',
      statusHistory: [
        { status: 'Pending', at: past5Days },
        { status: 'Assigned', at: past5Days },
        { status: 'In Progress', at: past5Days },
        { status: 'Completed', at: past5Days },
      ],
    });

    console.log('Created 3 Sample Bookings (Pending, In Progress, Completed).');

    // 7. Create Invoice for the Completed Booking
    const subtotal3 = 1499 + 650; // Base service + Front brake pads
    const taxAmount3 = Math.round((subtotal3 * 0.18) * 100) / 100;
    const total3 = Math.round((subtotal3 + taxAmount3) * 100) / 100;

    await Invoice.create({
      booking: booking3._id,
      customer: customer._id,
      items: [
        { description: 'Brake Repair (Base Service)', amount: 1499 },
        { description: 'Front Brake Pads OEM Set', amount: 650 },
      ],
      subtotal: subtotal3,
      taxPercent: 18,
      taxAmount: taxAmount3,
      total: total3,
      paymentStatus: 'Paid',
      paymentMethod: 'UPI',
      paidAt: now,
    });

    console.log('Created Sample Invoice for Completed Booking.');
    console.log('\nSeeding completed successfully!');
    console.log('----------------------------------------------------');
    console.log('Admin login:    admin@vscms.com    / Admin@123');
    console.log('Mechanic login: mech1@vscms.com    / Mech@123');
    console.log('Mechanic login: mech2@vscms.com    / Mech@123');
    console.log('Mechanic login: mech3@vscms.com    / Mech@123');
    console.log('Customer login: customer@vscms.com / Cust@123');
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
