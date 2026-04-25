import { Router } from 'express';

import authRoutes from '../modules/auth/auth.routes.js';
import categoriesRoutes from '../modules/categories/categories.routes.js';
import customersRoutes from '../modules/customers/customers.routes.js';
import inventoryTransactionsRoutes from '../modules/inventory-transactions/inventory-transactions.routes.js';
import notificationsRoutes from '../modules/notifications/notifications.routes.js';
import orderItemsRoutes from '../modules/order-items/order-items.routes.js';
import ordersRoutes from '../modules/orders/orders.routes.js';
import productsRoutes from '../modules/products/products.routes.js';
import rolesRoutes from '../modules/roles/roles.routes.js';
import usersRoutes from '../modules/users/users.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/categories', categoriesRoutes);
router.use('/customers', customersRoutes);
router.use('/inventory-transactions', inventoryTransactionsRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/order-items', orderItemsRoutes);
router.use('/orders', ordersRoutes);
router.use('/products', productsRoutes);
router.use('/roles', rolesRoutes);
router.use('/users', usersRoutes);

export default router;
