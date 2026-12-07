const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Color = require('../models/Color');
const Pattern = require('../models/Pattern');
const Project = require('../models/Project');
const ActivityLog = require('../models/ActivityLog');
const { initialColors, initialPatterns } = require('./seedData');

async function seedDatabase() {
  try {
    console.log('--- Checking & Seeding SmartWall Database ---');

    // 1. Seed Colors
    const colorCount = await Color.countDocuments();
    if (colorCount === 0) {
      console.log(`Seeding ${initialColors.length} designer paint colors...`);
      await Color.insertMany(initialColors);
      console.log('✓ Paint colors seeded successfully.');
    } else {
      console.log(`✓ Colors already exist (${colorCount} shades found).`);
    }

    // 2. Seed Patterns
    const patternCount = await Pattern.countDocuments();
    if (patternCount === 0) {
      console.log(`Seeding ${initialPatterns.length} design patterns...`);
      await Pattern.insertMany(initialPatterns);
      console.log('✓ Wall patterns seeded successfully.');
    } else {
      console.log(`✓ Patterns already exist (${patternCount} patterns found).`);
    }

    // 3. Seed Default Admin and Demo Users
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Seeding default Admin and Demo user accounts...');

      const adminSalt = await bcrypt.genSalt(10);
      const adminHash = await bcrypt.hash('Admin@123', adminSalt);

      const adminUser = await User.create({
        _id: '675000000000000000000001',
        name: 'Chief Admin',
        email: 'admin@smartwall.com',
        passwordHash: adminHash,
        role: 'Admin',
        privileges: {
          canManageColors: true,
          canManagePatterns: true,
          canManageUsers: true,
          canViewAnalytics: true
        }
      });

      const demoSalt = await bcrypt.genSalt(10);
      const demoHash = await bcrypt.hash('Demo@123', demoSalt);

      const demoUser = await User.create({
        _id: '675000000000000000000002',
        name: 'Alex Johnson',
        email: 'demo@smartwall.com',
        passwordHash: demoHash,
        role: 'User'
      });

      // Seed a starter sample project for the demo user
      const sampleColor = await Color.findOne({ hex: '#1E3A5F' }) || await Color.findOne();

      const sampleProject = await Project.create({
        userId: demoUser._id,
        title: 'Modern Living Room Accent',
        roomType: 'living-room',
        originalImage: '/samples/sample-living-room.jpg',
        thumbnailImage: '/samples/sample-living-room.jpg',
        imageDimensions: { width: 1280, height: 720 },
        wallSelection: {
          regions: [
            {
              id: 'reg-living-main',
              name: 'Main Accent Wall',
              type: 'polygon',
              points: [
                { x: 0.18, y: 0.12 },
                { x: 0.82, y: 0.12 },
                { x: 0.82, y: 0.82 },
                { x: 0.18, y: 0.82 }
              ],
              color: '#1E3A5F',
              area: 3200
            }
          ]
        },
        trials: [
          {
            id: 'trial-1',
            name: 'Oceanic Hale Navy (Matte)',
            layers: [
              {
                regionId: 'reg-living-main',
                colorId: sampleColor?._id,
                customColor: {
                  name: sampleColor ? sampleColor.name : 'Oceanic Hale Navy',
                  hex: sampleColor ? sampleColor.hex : '#1E3A5F',
                  finish: 'matte',
                  opacity: 0.85,
                  brightness: 1.0
                },
                blendMode: 'multiply'
              }
            ],
            previewImage: '/samples/sample-living-room.jpg'
          },
          {
            id: 'trial-2',
            name: 'Sage Heritage (Organic)',
            layers: [
              {
                regionId: 'reg-living-main',
                customColor: {
                  name: 'Sage Heritage',
                  hex: '#879782',
                  finish: 'matte',
                  opacity: 0.88,
                  brightness: 1.05
                },
                blendMode: 'multiply'
              }
            ],
            previewImage: '/samples/sample-living-room.jpg'
          }
        ],
        activeTrialId: 'trial-1'
      });

      demoUser.savedProjects.push(sampleProject._id);
      if (sampleColor) {
        demoUser.favouriteColors.push({
          colorId: sampleColor._id,
          name: sampleColor.name,
          hex: sampleColor.hex,
          finish: sampleColor.finish
        });
      }
      await demoUser.save();

      await ActivityLog.create({
        userId: adminUser._id,
        userEmail: adminUser.email,
        action: 'USER_REGISTER',
        details: { role: 'Admin', note: 'System initial seed' }
      });

      await ActivityLog.create({
        userId: demoUser._id,
        userEmail: demoUser.email,
        action: 'PROJECT_SAVED',
        details: { projectId: sampleProject._id, title: sampleProject.title }
      });

      console.log('✓ Accounts seeded:');
      console.log('   Admin: admin@smartwall.com / Admin@123');
      console.log('   User : demo@smartwall.com  / Demo@123');
    }

    console.log('--- Database seeding ready ---');
  } catch (err) {
    console.error('Seed error:', err);
  }
}

module.exports = { seedDatabase };
