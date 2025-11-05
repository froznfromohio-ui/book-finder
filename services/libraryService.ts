import { Book as BookType, CheckoutRecord as CheckoutRecordType, Reader as ReaderType, Librarian as LibrarianType, PendingLibrarian } from '../types';
import Book from './models/Book';
import Reader from './models/Reader';
import Librarian from './models/Librarian';
import CheckoutRecord from './models/CheckoutRecord';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import logger from './logging';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

// Simulate API latency
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

interface TokenPayload {
  userId: string;
  userRole: 'reader' | 'admin';
}

interface GoogleUserInfo {
  sub: string;
  email: string;
  name: string;
  picture: string;
  email_verified: boolean;
}

const generateToken = (userId: string, userRole: 'reader' | 'admin'): string => {
  const secret = process.env.JWT_SECRET || 'secret';
  const payload = { userId, userRole };
  const token = jwt.sign(payload, secret, { expiresIn: '1h' });
  return token;
};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || "test@example.com",
    pass: process.env.EMAIL_PASS || "password",
  },
});

export const getInitialData = async () => {
  try {
    await delay(500);
    const books = await Book.find();
    const checkoutRecords = await CheckoutRecord.find();
    const readers = await Reader.find();
    const librarians = await Librarian.find();
    logger.info('Successfully retrieved initial data');
    return {
      books,
      checkoutRecords,
      readers,
      librarians,
      pendingLibrarians: [], // Pending librarians are not stored in the database
    };
  } catch (error) {
    logger.error('Error in getInitialData:', error);
    throw error;
  }
};

export const authenticateUser = async (role: 'reader' | 'admin', credentials: { user: string; pass: string }) => {
  try {
    await delay(300);
    const userIdentifier = credentials.user.toLowerCase();

    if (role === 'reader') {
      const user = await Reader.findOne({
        email: { $regex: new RegExp(`^${userIdentifier}$`, 'i') }
      });
      if (user) {
        const passwordMatch = await bcrypt.compare(credentials.pass, user.passwordHash);
        if (!passwordMatch) return { success: false, user: null };
        const token = generateToken(user._id.toString(), 'reader');
        logger.info(`User ${user.email} authenticated as reader`);
        return { success: true, user, token };
      }
      return { success: false, user: null };
    } else {
      const user = await Librarian.findOne({
         email: { $regex: new RegExp(`^${userIdentifier}$`, 'i') }
      });
      if (user) {
        const passwordMatch = await bcrypt.compare(credentials.pass, user.passwordHash);
        if (!passwordMatch) return { success: false, user: null };
        const token = generateToken(user._id.toString(), 'admin');
        logger.info(`User ${user.email} authenticated as admin`);
        return { success: true, user, token };
      }
      return { success: false, user: null };
    }
  } catch (error) {
    logger.error('Error in authenticateUser:', error);
    throw error;
  }
};

export const createReaderAccount = async (credentials: { user: string; pass: string; email: string }) => {
  try {
    await delay(300);
    const existingUsername = await Reader.findOne({ username: { $regex: new RegExp(`^${credentials.user.toLowerCase()}$`, 'i') } });
    if (existingUsername) {
      return { success: false, message: 'Username is already taken.' };
    }
    const existingEmail = await Reader.findOne({ email: { $regex: new RegExp(`^${credentials.email.toLowerCase()}$`, 'i') } });
    if (existingEmail) {
      return { success: false, message: 'Email is already registered.' };
    }
    const hashedPassword = await bcrypt.hash(credentials.pass, 10);
    const newReader = new Reader({
      username: credentials.user,
      email: credentials.email,
      passwordHash: hashedPassword,
      provider: 'local',
      role: 'reader',
    });
    await newReader.save();
    const token = generateToken(newReader._id.toString(), 'reader');
    logger.info(`Reader account created for ${credentials.email}`);
    return { success: true, reader: newReader, token };
  } catch (error) {
    logger.error('Error in createReaderAccount:', error);
    throw error;
  }
};

export const findLibrarianByEmail = async (email: string) => {
  try {
    await delay(100);
    return Librarian.findOne({ email: { $regex: new RegExp(`^${email.toLowerCase()}$`, 'i') } });
  } catch (error) {
    console.error('Error in findLibrarianByEmail:', error);
    throw error;
  }
};

export const isPendingLibrarian = async (email: string) => {
  try {
    await delay(100);
    logger.info(`Checking if librarian is pending with email ${email}`);
    return false; // Pending librarians are not stored in the database
  } catch (error) {
    console.error('Error in isPendingLibrarian:', error);
    throw error;
  }
};

export const addPendingLibrarian = async (request: PendingLibrarian) => {
  try {
    await delay(200);
    logger.info(`Adding pending librarian with email ${request.email}`);
    return request; // Pending librarians are not stored in the database
  } catch (error) {
    console.error('Error in addPendingLibrarian:', error);
    throw error;
  }
};

export const findReaderByEmail = async (email: string) => {
  try {
    await delay(100);
    return Reader.findOne({ email: { $regex: new RegExp(`^${email.toLowerCase()}$`, 'i') } });
  } catch (error) {
    console.error('Error in findReaderByEmail:', error);
    throw error;
  }
};

export const createSocialReader = async (data: { email: string; name: string; provider: 'google' | 'apple'; username: string; password: string }) => {
  try {
    await delay(300);
    const existingUsername = await Reader.findOne({ username: { $regex: new RegExp(`^${data.username.toLowerCase()}$`, 'i') } });
    if (existingUsername) {
      return { success: false, message: 'Username is already taken.' };
    }
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const newReader = new Reader({
      username: data.username,
      email: data.email,
      passwordHash: hashedPassword,
      provider: data.provider,
      role: 'reader',
    });
    await newReader.save();
    const token = generateToken(newReader._id.toString(), 'reader');
    logger.info(`Social reader account created for ${data.email}`);
    return { success: true, reader: newReader, token };
  } catch (error) {
    console.error('Error in createSocialReader:', error);
    throw error;
  }
};

export const approveLibrarianRequest = async (email: string) => {
  try {
    await delay(300);
    logger.info(`Approving librarian request for ${email}`);
    return { success: false, message: 'Librarian approval is not implemented.' };
  } catch (error) {
    console.error('Error in approveLibrarianRequest:', error);
    throw error;
  }
};

export const denyLibrarianRequest = async (email: string) => {
  try {
    await delay(200);
    logger.info(`Denying librarian request for ${email}`);
    return { success: false };
  } catch (error) {
    console.error('Error in denyLibrarianRequest:', error);
    throw error;
  }
};

export const initiatePasswordRecovery = async (email: string) => {
  try {
    await delay(300);
    const reader = await Reader.findOne({ email: { $regex: new RegExp(`^${email.toLowerCase()}$`, 'i') } });
    const librarian = await Librarian.findOne({ email: { $regex: new RegExp(`^${email.toLowerCase()}$`, 'i') } });

    if (!reader && !librarian) {
      return { success: false, message: 'No account found with that email address.' };
    }

    const user = reader || librarian;
    let message = '';

    // For social login accounts, create a password reset token so they can set a return password
    if (user.provider !== 'local') {
      const token = `token-${Date.now()}`;
      user.passwordResetToken = token;
      user.passwordResetExpires = Date.now() + 3600000; // 1 hour
      await user.save();

      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Password Reset Request',
        text: `You are receiving this because you (or someone else) have requested the reset of the password for your account.\n\n
          You registered using ${user.provider.charAt(0).toUpperCase() + user.provider.slice(1)} social login, but you set a password during sign-up for returning books.\n\n
          Please click on the following link, or paste this into your browser to reset your password:\n\n
          http://localhost:3000/reset-password/${token}\n\n
          If you did not request this email, please ignore it.\n`,
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.log(error);
          logger.error('Error sending password reset email:', error);
          return { success: false, message: 'Failed to send password reset email.' };
        } else {
          console.log('Email sent: ' + info.response);
          logger.info(`Password reset email sent to ${email} (${user.provider} login)`);
        }
      });

      message = `A password reset link has been sent to ${email}. You can use this to reset the password you provided specifically for book checkout.`;
    } else {
      // Local account password reset (existing functionality)
      const token = `token-${Date.now()}`;
      user.passwordResetToken = token;
      user.passwordResetExpires = Date.now() + 3600000; // 1 hour
      await user.save();

      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Password Reset Request',
        text: `You are receiving this because you (or someone else) have requested the reset of the password for your account.\n\n
          Please click on the following link, or paste this into your browser to complete the process:\n\n
          http://localhost:3000/reset-password/${token}\n\n
          If you did not request this email.\n`,
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.log(error);
          logger.error('Error sending password reset email:', error);
          return { success: false, message: 'Failed to send password reset email.' };
        } else {
          console.log('Email sent: ' + info.response);
          logger.info(`Password reset email sent to ${email}`);
        }
      });

      message = `A password reset link has been sent to ${email}.`;
    }

    logger.info(`Password recovery initiated for ${email}`);
    return { success: true, message, user };
  } catch (error) {
    console.error('Error in initiatePasswordRecovery:', error);
    throw error;
  }
};

export const resetPassword = async (token: string, newPass: string) => {
  try {
    await delay(300);
    // Check both readers and librarians for the token
    let user = await Reader.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) {
      user = await Librarian.findOne({
        passwordResetToken: token,
        passwordResetExpires: { $gt: Date.now() },
      });
    }

    if (!user) {
      return { success: false, message: 'Password reset token is invalid or has expired.' };
    }

    const hashedPassword = await bcrypt.hash(newPass, 10);
    user.passwordHash = hashedPassword;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    await user.save();
    logger.info('Password reset successfully');
    return { success: true, message: 'Your password has been successfully reset. Please log in.', user };
  } catch (error) {
    console.error('Error in resetPassword:', error);
    throw error;
  }
};

export const forgotUsername = async (email: string) => {
  try {
    await delay(200);
    const reader = await Reader.findOne({ email: { $regex: new RegExp(`^${email.toLowerCase()}$`, 'i') } });
    if (!reader) {
      return { success: false, message: 'No account found with that email address.' };
    }
    logger.info(`Forgot username requested for ${email}`);
    return { success: true, message: `Your username is: ${reader.username}. A reminder has been sent to your email.`, username: reader.username };
  } catch (error) {
    console.error('Error in forgotUsername:', error);
    throw error;
  }
};

export const addBook = async (newBook: BookType) => {
  try {
    await delay(200);
    const existingBook = await Book.findOne({ serialNumber: { $regex: new RegExp(`^${newBook.serialNumber.toLowerCase()}$`, 'i') } });
    if (existingBook) {
      return { success: false, message: `A book with serial number ${newBook.serialNumber} already exists.` };
    }
    const book = new Book(newBook);
    await book.save();
    logger.info(`Book added with serial number ${newBook.serialNumber}`);
    return { success: true, book };
  } catch (error) {
    console.error('Error in addBook:', error);
    throw error;
  }
};

export const inviteLibrarian = async (data: { user: string; pass: string; email: string }) => {
  try {
    await delay(300);
    const existingLibrarian = await Librarian.findOne({
      $or: [
        { username: { $regex: new RegExp(`^${data.user.toLowerCase()}$`, 'i') } },
        { email: { $regex: new RegExp(`^${data.email.toLowerCase()}$`, 'i') } },
      ],
    });
    if (existingLibrarian) {
      return { success: false, message: 'A librarian with that username or email already exists.' };
    }
    const hashedPassword = await bcrypt.hash(data.pass, 10);
    const newLibrarian = new Librarian({
      username: data.user,
      email: data.email,
      passwordHash: hashedPassword,
      role: 'Librarian',
      provider: 'local',
    });
    await newLibrarian.save();
    logger.info(`Librarian invited with email ${data.email}`);
    return { success: true, librarian: newLibrarian };
  } catch (error) {
    console.error('Error in inviteLibrarian:', error);
    throw error;
  }
};

export const importBooks = async (importedBooks: BookType[]) => {
  try {
    await delay(500);
    const newBooks: BookType[] = [];
    let duplicateCount = 0;
    for (const book of importedBooks) {
      const existingBook = await Book.findOne({ serialNumber: { $regex: new RegExp(`^${book.serialNumber.toLowerCase()}$`, 'i') } });
      if (!existingBook) {
        const newBook = new Book(book);
        await newBook.save();
        newBooks.push(newBook);
      } else {
        duplicateCount++;
      }
    }
    logger.info(`Imported ${newBooks.length} books, ${duplicateCount} duplicates`);
    return { newBooks, duplicateCount };
  } catch (error) {
    console.error('Error in importBooks:', error);
    throw error;
  }
};

export const checkoutBook = async (bookSerialNumber: string, readerId: string) => {
  try {
    await delay(200);
    const newRecord = new CheckoutRecord({
      bookSerialNumber,
      readerId,
      checkoutDate: new Date().toISOString().split('T')[0],
      returnDate: null,
    });
    await newRecord.save();
    logger.info(`Book ${bookSerialNumber} checked out by reader ${readerId}`);
    return newRecord;
  } catch (error) {
    console.error('Error in checkoutBook:', error);
    throw error;
  }
};

export const getBooksWithPagination = async ({ query, sort, page, limit }: {
  query: any;
  sort: any;
  page: number;
  limit: number;
}) => {
  try {
    await delay(200);
    const skip = (page - 1) * limit;
    const books = await Book.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit);
    
    const total = await Book.countDocuments(query);
    const totalPages = Math.ceil(total / limit);
    
    return {
      books,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    };
  } catch (error) {
    console.error('Error in getBooksWithPagination:', error);
    throw error;
  }
};

export const getBookBySerialNumber = async (serialNumber: string) => {
  try {
    await delay(100);
    return Book.findOne({
      serialNumber: { $regex: new RegExp(`^${serialNumber}$`, 'i') }
    });
  } catch (error) {
    console.error('Error in getBookBySerialNumber:', error);
    throw error;
  }
};

export const updateBook = async (serialNumber: string, updatedBook: Partial<BookType>) => {
  try {
    await delay(200);
    const existingBook = await Book.findOne({
      serialNumber: { $regex: new RegExp(`^${serialNumber}$`, 'i') }
    });
    if (!existingBook) {
      return { success: false, message: 'Book not found' };
    }

    Object.assign(existingBook, updatedBook);
    await existingBook.save();
    
    logger.info(`Book ${serialNumber} updated`);
    return { success: true, book: existingBook };
  } catch (error) {
    console.error('Error in updateBook:', error);
    throw error;
  }
};

export const deleteBook = async (serialNumber: string) => {
  try {
    await delay(200);
    const existingBook = await Book.findOne({
      serialNumber: { $regex: new RegExp(`^${serialNumber}$`, 'i') }
    });
    if (!existingBook) {
      return { success: false, message: 'Book not found' };
    }

    // Check if book has active checkouts
    const activeCheckout = await CheckoutRecord.findOne({
      bookSerialNumber: serialNumber,
      returnDate: null
    });
    
    if (activeCheckout) {
      return { success: false, message: 'Cannot delete book with active checkouts' };
    }

    await Book.deleteOne({ _id: existingBook._id });
    
    logger.info(`Book ${serialNumber} deleted`);
    return { success: true, message: 'Book deleted successfully' };
  } catch (error) {
    console.error('Error in deleteBook:', error);
    throw error;
  }
};

export const getReadersWithPagination = async ({ page, limit, search }: {
  page: number;
  limit: number;
  search?: string;
}) => {
  try {
    await delay(200);
    const skip = (page - 1) * limit;
    const query = search ? {
      $or: [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    } : {};
    
    const readers = await Reader.find(query)
      .sort({ username: 1 })
      .skip(skip)
      .limit(limit)
      .select('-passwordHash');
    
    const total = await Reader.countDocuments(query);
    const totalPages = Math.ceil(total / limit);
    
    return {
      readers,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    };
  } catch (error) {
    console.error('Error in getReadersWithPagination:', error);
    throw error;
  }
};

export const getLibrariansWithPagination = async ({ page, limit, search }: {
  page: number;
  limit: number;
  search?: string;
}) => {
  try {
    await delay(200);
    const skip = (page - 1) * limit;
    const query = search ? {
      $or: [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    } : {};
    
    const librarians = await Librarian.find(query)
      .sort({ username: 1 })
      .skip(skip)
      .limit(limit)
      .select('-passwordHash');
    
    const total = await Librarian.countDocuments(query);
    const totalPages = Math.ceil(total / limit);
    
    return {
      librarians,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    };
  } catch (error) {
    console.error('Error in getLibrariansWithPagination:', error);
    throw error;
  }
};

export const updateUser = async (userId: string, updatedUser: any) => {
  try {
    await delay(200);
    let user = await Reader.findById(userId);
    let userType = 'reader';
    
    if (!user) {
      user = await Librarian.findById(userId);
      userType = 'librarian';
    }
    
    if (!user) {
      return { success: false, message: 'User not found' };
    }

    // Don't allow changing passwordHash directly through this endpoint
    delete updatedUser.passwordHash;
    
    Object.assign(user, updatedUser);
    await user.save();
    
    logger.info(`${userType} ${userId} updated`);
    return { success: true, user: userType === 'reader' ? user.toObject() : user.toObject() };
  } catch (error) {
    console.error('Error in updateUser:', error);
    throw error;
  }
};

export const deleteUser = async (userId: string) => {
  try {
    await delay(200);
    let user = await Reader.findById(userId);
    let userType = 'reader';
    
    if (!user) {
      user = await Librarian.findById(userId);
      userType = 'librarian';
    }
    
    if (!user) {
      return { success: false, message: 'User not found' };
    }

    // Check for active checkouts for readers
    if (userType === 'reader') {
      const activeCheckouts = await CheckoutRecord.find({
        readerId: userId,
        returnDate: null
      });
      
      if (activeCheckouts.length > 0) {
        return { success: false, message: 'Cannot delete user with active checkouts' };
      }
    }

    const UserModel = userType === 'reader' ? Reader : Librarian;
    await UserModel.deleteOne({ _id: userId });
    
    logger.info(`${userType} ${userId} deleted`);
    return { success: true, message: 'User deleted successfully' };
  } catch (error) {
    console.error('Error in deleteUser:', error);
    throw error;
  }
};

export const getCheckoutRecords = async ({ page, limit, readerId, bookSerialNumber, status }: {
  page: number;
  limit: number;
  readerId?: string;
  bookSerialNumber?: string;
  status?: string;
}) => {
  try {
    await delay(200);
    const skip = (page - 1) * limit;
    const query: any = {};

    if (readerId) query.readerId = readerId;
    if (bookSerialNumber) query.bookSerialNumber = { $regex: bookSerialNumber, $options: 'i' };

    if (status === 'active') {
      query.returnDate = null;
    } else if (status === 'returned') {
      query.returnDate = { $ne: null };
    }

    const records = await CheckoutRecord.find(query)
      .sort({ checkoutDate: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await CheckoutRecord.countDocuments(query);
    const totalPages = Math.ceil(total / limit);
    
    return {
      records,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    };
  } catch (error) {
    console.error('Error in getCheckoutRecords:', error);
    throw error;
  }
};

export const deleteCheckoutRecord = async (recordId: string) => {
  try {
    await delay(200);
    const record = await CheckoutRecord.findById(recordId);
    if (!record) {
      return { success: false, message: 'Checkout record not found' };
    }

    // Don't allow deletion of active checkouts
    if (!record.returnDate) {
      return { success: false, message: 'Cannot delete active checkout record' };
    }

    await CheckoutRecord.deleteOne({ _id: recordId });
    
    logger.info(`Checkout record ${recordId} deleted`);
    return { success: true, message: 'Checkout record deleted successfully' };
  } catch (error) {
    console.error('Error in deleteCheckoutRecord:', error);
    throw error;
  }
};

export const getStatistics = async () => {
  try {
    await delay(300);
    const totalBooks = await Book.countDocuments();
    const availableBooks = await Book.countDocuments({ available: true });
    const checkedOutBooks = totalBooks - availableBooks;
    
    const totalReaders = await Reader.countDocuments();
    const totalLibrarians = await Librarian.countDocuments();
    
    const activeCheckouts = await CheckoutRecord.countDocuments({ returnDate: null });
    const totalCheckouts = await CheckoutRecord.countDocuments();
    
    // Get popular books
    const popularBooks = await CheckoutRecord.aggregate([
      { $group: { _id: '$bookSerialNumber', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    return {
      books: {
        total: totalBooks,
        available: availableBooks,
        checkedOut: checkedOutBooks
      },
      users: {
        readers: totalReaders,
        librarians: totalLibrarians,
        total: totalReaders + totalLibrarians
      },
      checkouts: {
        active: activeCheckouts,
        total: totalCheckouts
      },
      popularBooks: popularBooks
    };
  } catch (error) {
    console.error('Error in getStatistics:', error);
    throw error;
  }
};

export const returnBook = async (bookSerialNumber: string, readerId: string, password: string) => {
  try {
    await delay(300);
    const reader = await Reader.findById(readerId);
    if (!reader) {
      return { success: false, message: 'Invalid password.' };
    }
    const passwordMatch = await bcrypt.compare(password, reader.passwordHash);
    if (!passwordMatch) {
      return { success: false, message: 'Invalid password.' };
    }

    const record = await CheckoutRecord.findOne({
      bookSerialNumber,
      readerId,
      returnDate: null,
    });
    if (!record) {
      return { success: false, message: 'Could not find an active checkout record for this book.' };
    }
    record.returnDate = new Date().toISOString().split('T')[0];
    await record.save();
    logger.info(`Book ${bookSerialNumber} returned by reader ${readerId}`);
    return { success: true, record };
  } catch (error) {
    console.error('Error in returnBook:', error);
    throw error;
  }
};

// Google OAuth functions
export const authenticateWithGoogle = async (tokenId: string) => {
  try {
    await delay(500);
    
    // In a real implementation, you would verify the token with Google
    // For now, we'll simulate this process
    const userInfo = await verifyGoogleToken(tokenId);
    
    if (!userInfo) {
      return { success: false, message: 'Invalid Google token' };
    }

    // Check if user exists as reader
    let user = await Reader.findOne({ email: userInfo.email });
    let userType = 'reader';

    if (!user) {
      // Check if user exists as librarian
      user = await Librarian.findOne({ email: userInfo.email });
      userType = 'librarian';
    }

    if (!user) {
      return { 
        success: false, 
        message: 'Account not found. Please sign up first.',
        needsSignup: true,
        userInfo
      };
    }

    const token = generateToken(user._id.toString(), userType === 'librarian' ? 'admin' : 'reader');
    logger.info(`Google user ${user.email} authenticated as ${userType}`);
    
    return { 
      success: true, 
      user: userType === 'reader' ? user.toObject() : user.toObject(), 
      token,
      userType 
    };
  } catch (error) {
    console.error('Error in authenticateWithGoogle:', error);
    throw error;
  }
};

export const handleGoogleCallback = async (credential: string) => {
  try {
    await delay(500);
    
    const userInfo = await verifyGoogleCredential(credential);
    
    if (!userInfo) {
      return { success: false, message: 'Invalid Google credential' };
    }

    // Check if user exists
    let user = await Reader.findOne({ email: userInfo.email });
    let userType = 'reader';

    if (!user) {
      user = await Librarian.findOne({ email: userInfo.email });
      userType = 'librarian';
    }

    if (!user) {
      return { 
        success: false, 
        message: 'Account not found',
        needsSignup: true,
        userInfo
      };
    }

    const token = generateToken(user._id.toString(), userType === 'librarian' ? 'admin' : 'reader');
    
    return { 
      success: true, 
      user: userType === 'reader' ? user.toObject() : user.toObject(), 
      token,
      userType 
    };
  } catch (error) {
    console.error('Error in handleGoogleCallback:', error);
    throw error;
  }
};

export const authenticateGoogleLibrarian = async (tokenId: string) => {
  try {
    await delay(500);
    
    const userInfo = await verifyGoogleToken(tokenId);
    
    if (!userInfo) {
      return { success: false, message: 'Invalid Google token' };
    }

    // Check if user exists as librarian
    const librarian = await Librarian.findOne({ email: userInfo.email });
    
    if (!librarian) {
      return { 
        success: false, 
        message: 'Librarian account not found',
        needsSignup: true,
        userInfo
      };
    }

    const token = generateToken(librarian._id.toString(), 'admin');
    logger.info(`Google librarian ${librarian.email} authenticated`);
    
    return { 
      success: true, 
      user: librarian.toObject(), 
      token,
      userType: 'librarian' 
    };
  } catch (error) {
    console.error('Error in authenticateGoogleLibrarian:', error);
    throw error;
  }
};

// Helper functions for Google OAuth
const verifyGoogleToken = async (tokenId: string): Promise<GoogleUserInfo | null> => {
  try {
    // In a real implementation, you would use Google's OAuth2 API
    // For demonstration, we'll simulate token verification
    
    // Simulate Google token structure
    const mockUserInfo: GoogleUserInfo = {
      sub: 'google-user-id-123',
      email: 'test@gmail.com',
      name: 'Test User',
      picture: 'https://example.com/avatar.jpg',
      email_verified: true
    };
    
    // In production, you would decode and verify the JWT token
    // and call Google's userinfo endpoint
    return mockUserInfo;
  } catch (error) {
    console.error('Error verifying Google token:', error);
    return null;
  }
};

const verifyGoogleCredential = async (credential: string): Promise<GoogleUserInfo | null> => {
  try {
    // Similar to verifyGoogleToken, but for the newer credential format
    const mockUserInfo: GoogleUserInfo = {
      sub: 'google-user-id-456',
      email: 'test2@gmail.com',
      name: 'Test User 2',
      picture: 'https://example.com/avatar2.jpg',
      email_verified: true
    };
    
    return mockUserInfo;
  } catch (error) {
    console.error('Error verifying Google credential:', error);
    return null;
  }
};
