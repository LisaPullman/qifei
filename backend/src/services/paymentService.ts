import { PaymentMethod, PaymentStatus, OrderStatus } from '@prisma/client';

import prisma from '../config/prisma';
import { HttpError } from '../utils/errors';

const generateTransactionId = () => `TX-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

export const createPayment = async (orderId: number, method: PaymentMethod) => {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new HttpError('Order not found', 404);

  return prisma.payment.create({
    data: {
      orderId: order.id,
      transactionId: generateTransactionId(),
      paymentMethod: method,
      amount: order.totalAmount,
      status: PaymentStatus.PENDING
    }
  });
};

export const markPaymentSuccess = async (transactionId: string) => {
  const payment = await prisma.payment.findUnique({ where: { transactionId } });
  if (!payment) throw new HttpError('Payment not found', 404);

  await prisma.payment.update({
    where: { id: payment.id },
    data: { status: PaymentStatus.SUCCESS, paidAt: new Date() }
  });

  return prisma.order.update({ where: { id: payment.orderId }, data: { status: OrderStatus.PAID } });
};

export const markPaymentFailed = async (transactionId: string) => {
  const payment = await prisma.payment.findUnique({ where: { transactionId } });
  if (!payment) throw new HttpError('Payment not found', 404);

  return prisma.payment.update({
    where: { id: payment.id },
    data: { status: PaymentStatus.FAILED }
  });
};

export const getPaymentStatus = async (orderId: number) => {
  const payment = await prisma.payment.findUnique({ where: { orderId } });
  if (!payment) throw new HttpError('Payment not found', 404);
  return payment;
};
