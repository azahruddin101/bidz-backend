const mongoose = require('mongoose');
require('dotenv').config();

const SubscriptionPlan = require('../models/SubscriptionPlan');

const seedSubscriptionPlans = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing plans
    await SubscriptionPlan.deleteMany({});
    console.log('Cleared existing subscription plans');

    // Define subscription plans
    const plans = [
      {
        name: 'go',
        displayName: 'Go Plan',
        description: 'Perfect for getting started with document generation',
        price: 99,
        currency: 'INR',
        documentsAllowed: 1,
        durationDays: 30,
        features: [
          'Download 1 unique document',
          'Download same document multiple times',
          'Email support',
        ],
        isActive: true,
      },
      {
        name: 'plus',
        displayName: 'Plus Plan',
        description: 'Great for growing businesses',
        price: 299,
        currency: 'INR',
        documentsAllowed: 5,
        durationDays: 30,
        features: [
          'Download up to 5 unique documents',
          'Download same documents multiple times',
          'Email support',
          'Monthly reports',
        ],
        isActive: true,
      },
      {
        name: 'pro',
        displayName: 'Pro Plan',
        description: 'Unlimited access for enterprises',
        price: 999,
        currency: 'INR',
        documentsAllowed: -1, // -1 means unlimited
        durationDays: 30,
        features: [
          'Unlimited document downloads',
          'Priority support',
          'Custom reports',
          'Team management',
          'API access',
        ],
        isActive: true,
      },
    ];

    // Insert plans
    const createdPlans = await SubscriptionPlan.insertMany(plans);

    console.log('\n✅ Subscription plans seeded successfully!');
    console.log('\nCreated Plans:');
    createdPlans.forEach((plan) => {
      console.log(
        `\n📋 ${plan.displayName} (${plan.name})`
      );
      console.log(`   Price: ₹${plan.price}/${plan.durationDays} days`);
      console.log(`   Documents Allowed: ${plan.documentsAllowed === -1 ? 'Unlimited' : plan.documentsAllowed}`);
      console.log(`   Features:`, plan.features.join(', '));
    });

    console.log('\n✨ Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding subscription plans:', error.message);
    process.exit(1);
  }
};

seedSubscriptionPlans();
