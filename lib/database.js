import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  updateDoc,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';

// ==================== PRODUCTS ====================
/**
 * Add a new product to the database
 * @param {Object} productData - { name, brand, price, imageUrl, description, category }
 * @returns {Promise<string>} - Product ID
 */
export const addProduct = async (productData) => {
  try {
    const docRef = await addDoc(collection(db, 'products'), {
      ...productData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    console.log('Product added with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
};

/**
 * Get all products from database
 * @returns {Promise<Array>} - Array of product objects with IDs
 */
export const getProducts = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'products'));
    const products = [];
    querySnapshot.forEach((doc) => {
      products.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    console.log('Retrieved products:', products);
    return products;
  } catch (error) {
    console.error('Error getting products:', error);
    throw error;
  }
};

/**
 * Delete a product from database
 * @param {string} productId - Product ID to delete
 * @returns {Promise<void>}
 */
export const deleteProduct = async (productId) => {
  try {
    await deleteDoc(doc(db, 'products', productId));
    console.log('Product deleted:', productId);
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
};

/**
 * Update a product in database
 * @param {string} productId - Product ID to update
 * @param {Object} updateData - Fields to update
 * @returns {Promise<void>}
 */
export const updateProduct = async (productId, updateData) => {
  try {
    await updateDoc(doc(db, 'products', productId), {
      ...updateData,
      updatedAt: Timestamp.now(),
    });
    console.log('Product updated:', productId);
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
};

// ==================== AUDIT LOGS ====================
/**
 * Log an admin action
 * @param {string} adminId - Admin user ID
 * @param {string} action - Action performed (CREATE, UPDATE, DELETE)
 * @param {string} targetType - Type of entity (PRODUCT, USER)
 * @param {Object} details - Additional details
 * @returns {Promise<string>} - Log entry ID
 */
export const createAuditLog = async (adminId, action, targetType, details) => {
  try {
    const docRef = await addDoc(collection(db, 'auditLogs'), {
      adminId,
      action,
      targetType,
      details,
      timestamp: Timestamp.now(),
      ipAddress: null, // You can add IP tracking later
    });
    console.log('Audit log created:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating audit log:', error);
    throw error;
  }
};

/**
 * Get all audit logs (admin only)
 * @returns {Promise<Array>} - Array of audit log objects
 */
export const getAuditLogs = async () => {
  try {
    const q = query(
      collection(db, 'auditLogs'),
      orderBy('timestamp', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const logs = [];
    querySnapshot.forEach((doc) => {
      logs.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    console.log('Retrieved audit logs:', logs);
    return logs;
  } catch (error) {
    console.error('Error getting audit logs:', error);
    throw error;
  }
};

/**
 * Get audit logs for a specific admin
 * @param {string} adminId - Admin user ID
 * @returns {Promise<Array>} - Array of audit log objects
 */
export const getAdminAuditLogs = async (adminId) => {
  try {
    const q = query(
      collection(db, 'auditLogs'),
      where('adminId', '==', adminId),
      orderBy('timestamp', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const logs = [];
    querySnapshot.forEach((doc) => {
      logs.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    return logs;
  } catch (error) {
    console.error('Error getting admin audit logs:', error);
    throw error;
  }
};

// ==================== USERS ====================
/**
 * Create user document in Firestore after auth signup
 * @param {string} uid - User's Firebase UID
 * @param {Object} userData - { email, name, role }
 * @returns {Promise<void>}
 */
export const createUserDocument = async (uid, userData) => {
  try {
    // Use the UID as the document ID so security rules can reference it easily
    const userRef = doc(db, 'users', uid);
    await setDoc(userRef, {
      uid,
      email: userData.email,
      name: userData.name,
      role: userData.role || 'customer', // 'customer' or 'admin'
      createdAt: Timestamp.now(),
      active: true,
    });
    console.log('User document created with UID as ID:', uid);
  } catch (error) {
    console.error('Error creating user document:', error);
    throw error;
  }
};

/**
 * Get user by UID
 * @param {string} uid - User's Firebase UID
 * @returns {Promise<Object>} - User data object
 */
export const getUserByUID = async (uid) => {
  try {
    // Try direct document read first (we store users with doc ID = uid)
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      return {
        id: userSnap.id,
        ...userSnap.data(),
      };
    }

    // Fallback: query by uid field (for older entries)
    const q = query(collection(db, 'users'), where('uid', '==', uid));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
      console.log('No user found with UID:', uid);
      return null;
    }
    const userDoc = querySnapshot.docs[0];
    return {
      id: userDoc.id,
      ...userDoc.data(),
    };
  } catch (error) {
    console.error('Error getting user:', error);
    throw error;
  }
};

/**
 * Update user role
 * @param {string} uid - User's Firebase UID
 * @param {string} role - New role ('customer' or 'admin')
 * @returns {Promise<void>}
 */
export const updateUserRole = async (uid, role) => {
  try {
    const q = query(collection(db, 'users'), where('uid', '==', uid));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const userDocId = querySnapshot.docs[0].id;
      await updateDoc(doc(db, 'users', userDocId), { role });
      console.log('User role updated:', uid);
    }
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
};

// ==================== ORDERS ====================
/**
 * Create a new order
 * @param {string} userId - User's Firebase UID
 * @param {Object} orderData - { items: [{productId, name, price, quantity, image}], total, shippingAddress, status }
 * @returns {Promise<string>} - Order ID
 */
export const createOrder = async (userId, orderData) => {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      userId,
      ...orderData,
      orderNumber: Math.random().toString(36).substr(2, 9).toUpperCase(),
      status: 'processing', // processing, shipped, delivered, cancelled
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    console.log('Order created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

/**
 * Get all orders for a user
 * @param {string} userId - User's Firebase UID
 * @returns {Promise<Array>} - Array of order objects
 */
export const getUserOrders = async (userId) => {
  try {
    // Query only by userId (no orderBy to avoid needing composite index)
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', userId)
    );
    const querySnapshot = await getDocs(q);
    const orders = [];
    querySnapshot.forEach((doc) => {
      orders.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    // Sort by createdAt descending in JavaScript instead
    orders.sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() || 0;
      const bTime = b.createdAt?.toMillis?.() || 0;
      return bTime - aTime;
    });
    console.log('Retrieved user orders:', orders);
    return orders;
  } catch (error) {
    console.error('Error getting user orders:', error);
    throw error;
  }
};

/**
 * Get a single order by ID
 * @param {string} orderId - Order ID
 * @returns {Promise<Object>} - Order data object
 */
export const getOrderById = async (orderId) => {
  try {
    const docSnap = await getDoc(doc(db, 'orders', orderId));
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
      };
    }
    console.log('Order not found:', orderId);
    return null;
  } catch (error) {
    console.error('Error getting order:', error);
    throw error;
  }
};

/**
 * Update order status
 * @param {string} orderId - Order ID
 * @param {string} status - New status (processing, shipped, delivered, cancelled)
 * @returns {Promise<void>}
 */
export const updateOrderStatus = async (orderId, status) => {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: Timestamp.now(),
    });
    console.log('Order status updated:', orderId);
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
};

/**
 * Add a review to an order
 * @param {string} orderId - Order ID
 * @param {Object} reviewData - { rating, comment, productId }
 * @returns {Promise<void>}
 */
export const addOrderReview = async (orderId, reviewData) => {
  try {
    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, {
      review: reviewData,
      reviewedAt: Timestamp.now(),
    });
    console.log('Review added to order:', orderId);
  } catch (error) {
    console.error('Error adding review:', error);
    throw error;
  }
};

// ==================== INITIALIZATION ====================
/**
 * Initialize database collections (run once during setup)
 * Creates empty collections if they don't exist
 */
export const initializeDatabase = async () => {
  try {
    // Check if collections exist by trying to get documents
    await getDocs(collection(db, 'products'));
    await getDocs(collection(db, 'auditLogs'));
    await getDocs(collection(db, 'users'));
    console.log('Database collections verified');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};
