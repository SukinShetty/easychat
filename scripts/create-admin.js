const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function createAdmin() {
  // Check for MongoDB URI
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/easychat';
  
  console.log('=== EasyChat Admin User Creation ===\n');
  
  // Get admin email
  const email = await new Promise((resolve) => {
    rl.question('Enter admin email (default: admin@easychat.com): ', (answer) => {
      resolve(answer.trim() || 'admin@easychat.com');
    });
  });
  
  // Get admin password
  const password = await new Promise((resolve) => {
    rl.question('Enter admin password: ', (answer) => {
      resolve(answer);
    });
  });
  
  if (!password) {
    console.error('Password is required!');
    process.exit(1);
  }
  
  // Get admin name
  const name = await new Promise((resolve) => {
    rl.question('Enter admin name (default: Admin User): ', (answer) => {
      resolve(answer.trim() || 'Admin User');
    });
  });
  
  rl.close();
  
  try {
    // Connect to MongoDB
    console.log('\nConnecting to MongoDB...');
    const client = new MongoClient(mongoUri);
    await client.connect();
    
    const db = client.db();
    const users = db.collection('users');
    
    // Check if admin already exists
    const existingAdmin = await users.findOne({ email, role: 'admin' });
    if (existingAdmin) {
      console.log('\nAdmin user already exists with this email!');
      const update = await new Promise((resolve) => {
        const rl2 = readline.createInterface({
          input: process.stdin,
          output: process.stdout
        });
        rl2.question('Do you want to update the password? (y/n): ', (answer) => {
          rl2.close();
          resolve(answer.toLowerCase() === 'y');
        });
      });
      
      if (update) {
        const hashedPassword = await bcrypt.hash(password, 10);
        await users.updateOne(
          { email, role: 'admin' },
          { $set: { password: hashedPassword, name } }
        );
        console.log('\nAdmin password updated successfully!');
      }
    } else {
      // Create new admin user
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const adminUser = {
        email,
        password: hashedPassword,
        name,
        role: 'admin',
        createdAt: new Date(),
        emailVerified: new Date(),
        plan: 'unlimited',
        features: ['all']
      };
      
      await users.insertOne(adminUser);
      console.log('\nAdmin user created successfully!');
    }
    
    await client.close();
    
    console.log('\n=== Setup Complete ===');
    console.log(`Email: ${email}`);
    console.log(`Name: ${name}`);
    console.log('Role: admin');
    console.log('\nYou can now login at: /admin/login');
    
  } catch (error) {
    console.error('\nError creating admin user:', error);
    process.exit(1);
  }
}

// Run the script
createAdmin();