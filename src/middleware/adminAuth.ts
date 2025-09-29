import { Request, Response, NextFunction } from 'express';

// Simple admin check middleware (in real app, use JWT tokens)
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    // In a real application, you'd verify JWT token here
    // For simplicity, we'll check if admin credentials are in headers
    const adminUserId = req.headers['admin-user-id'];
    const adminUsername = req.headers['admin-username'];
    
    if (!adminUserId || !adminUsername) {
        return res.status(403).json({ 
            error: 'Admin access required. Please login as admin first.' 
        });
    }

    // You could add more validation here
    next();
};

// Alternative: Check admin status from request body
export const requireAdminFromBody = (req: Request, res: Response, next: NextFunction) => {
    const { adminUserId, isAdmin } = req.body;
    
    if (!adminUserId || !isAdmin) {
        return res.status(403).json({ 
            error: 'Only admins can perform this action' 
        });
    }
    
    next();
};