import jwt from 'jsonwebtoken';
import express, { Request, Response, NextFunction } from 'express';
import Reader from '../models/Reader';
import Librarian from '../models/Librarian';

interface AuthRequest extends express.Request {
  userId?: string;
  userRole?: 'reader' | 'admin';
}

const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as { userId: string; userRole: 'reader' | 'admin' };
    req.userId = decoded.userId;
    req.userRole = decoded.userRole;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

const authorize = (roles: ('reader' | 'admin')[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    next();
  };
};

export { authenticate, authorize };
