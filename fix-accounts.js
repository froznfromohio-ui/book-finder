// Fix authentication by recreating test accounts with correct passwords
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Define schemas inline for this script
const ReaderSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true },
  passwordHash: { type: String, required: true },
  provider: { type: String, default: 'local' },
  role: { type: String, default: 'reader' },
  passwordResetToken: { type: String, default: null },
  passwordResetExpires: { type: Number, default: null }
});

const LibrarianSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, default: 'Librarian' },
  provider: { type: String, default: 'local' },
  passwordResetToken: { type: String, default: null },
  passwordResetExpires: { type: Number, default: null }
});

const Reader = mongoose.model('Reader', ReaderSchema);
const Librarian = mongoose.model('Librarian', LibrarianSchema);

async function fixAccounts() {
  console.log('🔧 Fixing Authentication Accounts...\n');
  
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    // Clear existing test accounts
    console.log('\n1️⃣ Cleaning up existing test accounts...');
    await Reader.deleteMany({ email: { $in: ['reader@test.com', 'test_reader@test.com'] } });
    await Librarian.deleteMany({ email: { $in: ['librarian@test.com', 'test_librarian@test.com', 'admin@test.com'] } });
    console.log('✅ Cleaned up old accounts');
    
    // Create test reader with correct password
    console.log('\n2️⃣ Creating test reader...');
    const readerPasswordHash = await bcrypt.hash('password123', 10);
    const testReader = new Reader({
      username: 'test_reader',
      email: 'reader@test.com',
      passwordHash: readerPasswordHash,
      provider: 'local',
      role: 'reader'
    });
    await testReader.save();
    console.log('✅ Test reader created:', testReader.email);
    
    // Create test librarian with correct password
    console.log('\n3️⃣ Creating test librarian...');
    const librarianPasswordHash = await bcrypt.hash('admin123', 10);
    const testLibrarian = new Librarian({
      username: 'test_librarian',
      email: 'librarian@test.com',
      passwordHash: librarianPasswordHash,
      role: 'Librarian',
      provider: 'local'
    });
    await testLibrarian.save();
    console.log('✅ Test librarian created:', testLibrarian.email);
    
    // Create admin librarian
    console.log('\n4️⃣ Creating admin librarian...');
    const adminPasswordHash = await bcrypt.hash('superadmin123', 10);
    const adminLibrarian = new Librarian({
      username: 'admin_librarian',
      email: 'admin@test.com',
      passwordHash: adminPasswordHash,
      role: 'Super Admin',
      provider: 'local'
    });
    await adminLibrarian.save();
    console.log('✅ Admin librarian created:', adminLibrarian.email);
    
    // Test the accounts by checking if they can be found
    console.log('\n5️⃣ Verifying accounts...');
    const foundReader = await Reader.findOne({ email: 'reader@test.com' });
    const foundLibrarian = await Librarian.findOne({ email: 'librarian@test.com' });
    const foundAdmin = await Librarian.findOne({ email: 'admin@test.com' });
    
    console.log('✅ Reader found:', !!foundReader);
    console.log('✅ Librarian found:', !!foundLibrarian);
    console.log('✅ Admin found:', !!foundAdmin);
    
    // Test password verification
    console.log('\n6️⃣ Testing password verification...');
    const readerMatch = await bcrypt.compare('password123', foundReader.passwordHash);
    const librarianMatch = await bcrypt.compare('admin123', foundLibrarian.passwordHash);
    console.log('✅ Reader password correct:', readerMatch);
    console.log('✅ Librarian password correct:', librarianMatch);
    
    if (readerMatch && librarianMatch) {
      console.log('\n🎉 All accounts fixed successfully!');
      console.log('\n📝 Working Credentials:');
      console.log('Reader: test_reader / password123');
      console.log('Librarian: test_librarian / admin123');
      console.log('Admin: admin_librarian / superadmin123');
    } else {
      console.log('\n❌ Password verification failed');
    }
    
  } catch (error) {
    console.log('❌ Error fixing accounts:', error.message);
    console.log('Stack:', error.stack);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔚 MongoDB connection closed');
  }
}

fixAccounts().catch(console.error);