import { OrderType, PaymentMethod } from '@prisma/client';
import { Router } from 'express';

import logger from '../../utils/logger';
import { requireAuth } from '../../middlewares/auth';
import {
  cancelOrder,
  createActivityOrder,
  createCompetitionOrder,
  createCourseOrder,
  createProductOrder,
  getOrderById,
  getOrders
} from '../../services/orderService';
import {
  createPayment,
  getPaymentStatus,
  markPaymentFailed,
  markPaymentSuccess
} from '../../services/paymentService';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';
import { verifyWebhookSignature } from '../../utils/paymentWebhook';

const router = Router();

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { type } = req.body as { type?: OrderType };
    if (!type) throw new HttpError('Order type required', 400);

    if (type === OrderType.COURSE) {
      const { courseId, studentId, contactPhone } = req.body;
      const order = await createCourseOrder({
        userId: req.user!.id,
        courseId,
        studentId,
        contactPhone
      });
      return res.json(order);
    }

    if (type === OrderType.PRODUCT) {
      const { items, contactPhone, shippingAddress } = req.body;
      const order = await createProductOrder({
        userId: req.user!.id,
        items,
        contactPhone,
        shippingAddress
      });
      return res.json(order);
    }

    if (type === OrderType.ACTIVITY) {
      const { activityId, contactPhone } = req.body;
      const order = await createActivityOrder({
        userId: req.user!.id,
        activityId,
        contactPhone
      });
      return res.json(order);
    }

    if (type === OrderType.COMPETITION) {
      const { competitionId, studentId, contactPhone } = req.body;
      const order = await createCompetitionOrder({
        userId: req.user!.id,
        competitionId,
        studentId,
        contactPhone
      });
      return res.json(order);
    }

    throw new HttpError('Unsupported order type', 400);
  })
);

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const type = req.query.type as OrderType | undefined;
    const orders = await getOrders(req.user!.id, type);
    res.json(orders);
  })
);

router.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const order = await getOrderById(req.user!.id, Number(req.params.id));
    if (!order) throw new HttpError('Order not found', 404);
    res.json(order);
  })
);

router.put(
  '/:id/cancel',
  requireAuth,
  asyncHandler(async (req, res) => {
    const order = await cancelOrder(req.user!.id, Number(req.params.id));
    res.json(order);
  })
);

router.post(
  '/:id/pay',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { method } = req.body as { method?: PaymentMethod };
    if (!method) throw new HttpError('Payment method required', 400);
    const payment = await createPayment(Number(req.params.id), method, req.user!.id);
    res.json(payment);
  })
);

router.get(
  '/:id/status',
  requireAuth,
  asyncHandler(async (req, res) => {
    const payment = await getPaymentStatus(Number(req.params.id), req.user!.id);
    res.json(payment);
  })
);

router.post(
  '/webhook',
  asyncHandler(async (req, res) => {
    // 1. Extract signature from headers
    const signature = req.headers['x-payment-signature'] as string || req.headers['wechatpay-signature'] as string || req.headers['alipay-signature'] as string;
    const timestamp = req.headers['wechatpay-timestamp'] as string;

    if (!signature) {
      logger.warn('Webhook received without signature');
      throw new HttpError('Missing signature', 401);
    }

    // 2. Verify signature
    const isValid = verifyWebhookSignature(req.body, signature, timestamp);
    if (!isValid) {
      logger.error('Invalid webhook signature received', {
        ip: req.ip,
        signature: signature.substring(0, 20) + '...'
      });
      throw new HttpError('Invalid signature', 401);
    }

    // 3. Process webhook payload
    const { transactionId, status } = req.body as {
      transactionId?: string;
      status?: 'success' | 'failed';
    };

    if (!transactionId || !status) {
      throw new HttpError('Invalid payload', 400);
    }

    logger.info('Processing payment webhook', { transactionId, status });

    if (status === 'success') {
      await markPaymentSuccess(transactionId);
    } else {
      await markPaymentFailed(transactionId);
    }

    res.json({ received: true });
  })
);

export default router;
