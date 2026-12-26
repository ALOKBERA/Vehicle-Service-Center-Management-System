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

    // 5. Create Vehicle-Specific Service Types (7 common packages per vehicle type, priced by size)
    const serviceTypesData = [
      // Bike Services (Two-Wheeler)
      { vehicleType: 'Bike', name: 'General Bike Service', description: 'Complete two-wheeler inspection, carb/FI cleaning, and cable lubrication.', basePrice: 999 },
      { vehicleType: 'Bike', name: 'Bike Oil Change', description: '4T engine oil replacement and oil strainer cleaning.', basePrice: 549 },
      { vehicleType: 'Bike', name: 'Bike Brake & Shoe Service', description: 'Disc pad / drum shoe inspection, adjustment, and fluid check.', basePrice: 499 },
      { vehicleType: 'Bike', name: 'Chain & Sprocket Service', description: 'Chain cleaning, tension adjustment, and heavy-duty lubrication.', basePrice: 349 },
      { vehicleType: 'Bike', name: 'Bike Tyre Replacement', description: 'Front/rear tyre replacement, tube/valve check, and balancing.', basePrice: 1650 },
      { vehicleType: 'Bike', name: 'Bike Battery Check', description: 'Battery voltage test, terminal cleaning, and charging check.', basePrice: 299 },
      { vehicleType: 'Bike', name: 'Spark Plug & Air Filter Tune-Up', description: 'Spark plug replacement, air filter cleaning, and idling calibration.', basePrice: 649 },

      // Rickshaw Services (Three-Wheeler)
      { vehicleType: 'Rickshaw', name: 'General Rickshaw Service', description: 'Full three-wheeler checkup, chassis greasing, and engine tune-up.', basePrice: 1499 },
      { vehicleType: 'Rickshaw', name: 'Rickshaw Oil & Filter Change', description: 'Engine & transmission oil replacement with filter cleaning.', basePrice: 849 },
      { vehicleType: 'Rickshaw', name: 'Rickshaw Brake Drum Overhaul', description: 'All-wheel brake shoe inspection, drum cleaning, and cable adjustment.', basePrice: 799 },
      { vehicleType: 'Rickshaw', name: 'Clutch & Gear Cable Service', description: 'Clutch plate inspection, gear linkage lubrication, and cable replacement.', basePrice: 699 },
      { vehicleType: 'Rickshaw', name: 'Rickshaw Tyre Replacement', description: 'Three-wheel tyre mounting, tube check, and pressure calibration.', basePrice: 2200 },
      { vehicleType: 'Rickshaw', name: 'Rickshaw Battery & Wiring Check', description: 'Battery health check, starter motor test, and wiring inspection.', basePrice: 449 },
      { vehicleType: 'Rickshaw', name: 'CNG / Fuel System Inspection', description: 'CNG regulator check, hose leak test, and fuel line cleaning.', basePrice: 899 },

      // Car Services (Four-Wheeler)
      { vehicleType: 'Car', name: 'General Car Service', description: 'Comprehensive 40-point checkup, oil top-up, filter cleaning, and tune-up.', basePrice: 2999 },
      { vehicleType: 'Car', name: 'Engine Oil & Filter Change', description: 'Synthetic engine oil replacement with OEM oil filter change.', basePrice: 1499 },
      { vehicleType: 'Car', name: 'Car Brake Repair', description: 'Front & rear brake pad inspection, disc cleaning, and brake fluid top-up.', basePrice: 1899 },
      { vehicleType: 'Car', name: 'Car Tyre Replacement', description: 'Tyre removal, new tubeless tyre mounting, and pressure calibration.', basePrice: 3800 },
      { vehicleType: 'Car', name: 'Car Battery Check', description: 'Battery load testing, terminal cleanup, and charging system check.', basePrice: 499 },
      { vehicleType: 'Car', name: 'AC Service & Gas Refill', description: 'Cooling coil cleanup, refrigerant pressure check, and cabin filter service.', basePrice: 1999 },
      { vehicleType: 'Car', name: 'Wheel Alignment & Balancing', description: 'Computerized 4-wheel alignment and dynamic wheel balancing.', basePrice: 899 },

      // Bus Services (Heavy Commercial Vehicle)
      { vehicleType: 'Bus', name: 'General Bus Service & Safety Check', description: 'Heavy-duty multi-point chassis, engine, and safety inspection.', basePrice: 7999 },
      { vehicleType: 'Bus', name: 'Heavy-Duty Oil & Filter Change', description: 'High-capacity diesel engine oil replacement with dual filter service.', basePrice: 4499 },
      { vehicleType: 'Bus', name: 'Air Brake & Drum Overhaul', description: 'Pneumatic air brake line check, slack adjuster, and drum shoe service.', basePrice: 5499 },
      { vehicleType: 'Bus', name: 'Bus Tyre Replacement & Rotation', description: 'Heavy commercial tyre mounting, wheel nut torquing, and rotation.', basePrice: 9500 },
      { vehicleType: 'Bus', name: 'Dual Battery & Electrical Check', description: '24V dual-battery load test, alternator check, and harness inspection.', basePrice: 1299 },
      { vehicleType: 'Bus', name: 'Bus AC & HVAC System Service', description: 'Roof-mounted HVAC compressor check, duct cleaning, and refrigerant refill.', basePrice: 4999 },
      { vehicleType: 'Bus', name: 'Suspension & Wheel Alignment', description: 'Leaf spring / air suspension inspection and heavy-axle wheel alignment.', basePrice: 3499 },
    ];

    const serviceTypes = await ServiceType.insertMany(serviceTypesData);
    console.log(`Created ${serviceTypes.length} Vehicle-Specific Service Types.`);

    const carGeneral = serviceTypes.find((s) => s.vehicleType === 'Car' && s.name === 'General Car Service');
    const carAc = serviceTypes.find((s) => s.vehicleType === 'Car' && s.name === 'AC Service & Gas Refill');
    const carBrake = serviceTypes.find((s) => s.vehicleType === 'Car' && s.name === 'Car Brake Repair');
    const bikeOil = serviceTypes.find((s) => s.vehicleType === 'Bike' && s.name === 'Bike Oil Change');
    const bikeChain = serviceTypes.find((s) => s.vehicleType === 'Bike' && s.name === 'Chain & Sprocket Service');

    // 6. Create 3 Bookings in different statuses
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const past2Days = new Date(now);
    past2Days.setDate(past2Days.getDate() - 2);

    const past5Days = new Date(now);
    past5Days.setDate(past5Days.getDate() - 5);

    // Booking 1: Pending (Future date, Car with multiple services)
    const booking1 = await Booking.create({
      customer: customer._id,
      vehicle: vehicle1._id,
      serviceTypes: [carGeneral._id, carAc._id],
      preferredDate: tomorrow,
      notes: 'Slight squeaking sound from rear wheels and weak AC cooling.',
      status: 'Pending',
      statusHistory: [
        { status: 'Pending', at: now },
      ],
    });

    // Booking 2: In Progress (Assigned to mech1, Bike with multiple services)
    const booking2 = await Booking.create({
      customer: customer._id,
      vehicle: vehicle2._id,
      serviceTypes: [bikeOil._id, bikeChain._id],
      preferredDate: past2Days,
      notes: 'Regular engine oil service and chain slack adjustment needed.',
      status: 'In Progress',
      mechanic: mech1._id,
      mechanicNote: 'Engine oil drained, replacing oil filter and tightening chain now.',
      statusHistory: [
        { status: 'Pending', at: past2Days },
        { status: 'Assigned', at: past2Days },
        { status: 'In Progress', at: past2Days },
      ],
    });

    // Booking 3: Completed (Assigned to mech2, Car)
    const booking3 = await Booking.create({
      customer: customer._id,
      vehicle: vehicle1._id,
      serviceTypes: [carBrake._id],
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
    const subtotal3 = carBrake.basePrice + 650; // Base service + Front brake pads
    const taxAmount3 = Math.round((subtotal3 * 0.18) * 100) / 100;
    const total3 = Math.round((subtotal3 + taxAmount3) * 100) / 100;

    await Invoice.create({
      booking: booking3._id,
      customer: customer._id,
      items: [
        { description: `${carBrake.name} (Base Service)`, amount: carBrake.basePrice },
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
