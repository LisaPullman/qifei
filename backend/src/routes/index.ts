import { Router } from 'express';

import authRoutes from './v1/auth';
import courseRoutes from './v1/courses';
import scienceRoutes from './v1/science';
import competitionRoutes from './v1/competitions';
import productRoutes from './v1/products';
import cartRoutes from './v1/cart';
import orderRoutes from './v1/orders';
import studentRoutes from './v1/students';
import awardRoutes from './v1/awards';
import notificationRoutes from './v1/notifications';
import newsRoutes from './v1/news';
import activityRoutes from './v1/activities';
import partnerRoutes from './v1/partners';
import searchRoutes from './v1/search';
import supportRoutes from './v1/support';
import examRoutes from './v1/exams';
import adminRoutes from './v1/admin';
import examStudentRoutes from './v1/examStudent';
import uploadRoutes from './v1/upload';
import eventRegistrationRoutes from './v1/eventRegistration';

const router = Router();

router.use('/auth', authRoutes);
router.use('/courses', courseRoutes);
router.use('/science', scienceRoutes);
router.use('/competitions', competitionRoutes);
router.use('/products', productRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/students', studentRoutes);
router.use('/awards', awardRoutes);
router.use('/notifications', notificationRoutes);
router.use('/news', newsRoutes);
router.use('/activities', activityRoutes);
router.use('/partners', partnerRoutes);
router.use('/search', searchRoutes);
router.use('/support', supportRoutes);
router.use('/exams', examRoutes);
router.use('/admin', adminRoutes);
router.use('/exam-student', examStudentRoutes);
router.use('/upload', uploadRoutes);
router.use('/event-registration', eventRegistrationRoutes);

export default router;
