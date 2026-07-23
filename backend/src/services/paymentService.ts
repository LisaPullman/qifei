import { PaymentMethod, PaymentStatus, OrderStatus } from '@prisma/client';

import prisma from '../config/prisma';
import { HttpError } from '../utils/errors';

const generateTransactionId = () => `TX-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

export const createPayment = async (orderId: number, method: PaymentMethod, userId: number) => {
  // 仅允许订单所属用户发起支付，防止跨用户越权支付
  const order = await prisma.order.findFirst({ where: { id: orderId, userId } });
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

export const getPaymentStatus = async (orderId: number, userId: number) => {
  // 通过 order.userId 校验归属，避免越权查询他人订单的支付状态
  const payment = await prisma.payment.findFirst({ where: { orderId, order: { userId } } });
  if (!payment) throw new HttpError('Payment not found', 404);
  return payment;
};
