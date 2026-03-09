import { Prisma, OrderStatus, OrderType, RegistrationStatus } from '@prisma/client';

import prisma from '../config/prisma';
import { HttpError } from '../utils/errors';

const generateOrderNumber = () => `ORD-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

const createOrder = async (
  userId: number,
  type: OrderType,
  totalAmount: Prisma.Decimal,
  contactPhone: string,
  data: Prisma.OrderItemCreateWithoutOrderInput[]
) => {
  return prisma.order.create({
    data: {
      userId,
      orderNumber: generateOrderNumber(),
      type,
      totalAmount,
      contactPhone,
      items: {
        create: data
      }
    },
    include: { items: true }
  });
};

export const createCourseOrder = async (payload: {
  userId: number;
  courseId: number;
  studentId: number;
  contactPhone: string;
}) => {
  return await prisma.$transaction(async (tx) => {
    const course = await tx.course.findUnique({
      where: { id: payload.courseId }
    });

    if (!course) throw new HttpError('Course not found', 404);

    const order = await tx.order.create({
      data: {
        userId: payload.userId,
        orderNumber: generateOrderNumber(),
        type: OrderType.COURSE,
        totalAmount: course.price,
        contactPhone: payload.contactPhone,
        items: {
          create: [
            {
              courseId: course.id,
              quantity: 1,
              unitPrice: course.price,
              subtotal: course.price
            }
          ]
        }
      },
      include: { items: true }
    });

    await tx.enrollment.upsert({
      where: { studentId_courseId: { studentId: payload.studentId, courseId: course.id } },
      update: {},
      create: {
        studentId: payload.studentId,
        courseId: course.id,
        enrolledAt: new Date(),
        status: 'ACTIVE'
      }
    });

    return order;
  });
};

export const createProductOrder = async (payload: {
  userId: number;
  items: { productId: number; quantity: number }[];
  contactPhone: string;
  shippingAddress?: string;
}) => {
  // Use transaction to ensure atomicity and prevent race conditions
  return await prisma.$transaction(async (tx) => {
    const productIds = payload.items.map((item) => item.productId);
    const products = await tx.product.findMany({
      where: { id: { in: productIds } },
      // Lock rows for update to prevent race conditions
      lock: { mode: 'ExclusiveRead' }
    });

    if (products.length !== payload.items.length) {
      throw new HttpError('Some products not found', 400);
    }

    const orderItems = payload.items.map((item) => {
      const product = products.find((p) => p.id === item.productId)!;
      if (product.stock < item.quantity) {
        throw new HttpError(`Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}`, 400);
      }
      const subtotal = new Prisma.Decimal(product.price).mul(item.quantity);
      return {
        productId: product.id,
        quantity: item.quantity,
        unitPrice: product.price,
        subtotal
      };
    });

    const totalAmount = orderItems.reduce(
      (sum, item) => sum.add(item.subtotal),
      new Prisma.Decimal(0)
    );

    const order = await tx.order.create({
      data: {
        userId: payload.userId,
        orderNumber: generateOrderNumber(),
        type: OrderType.PRODUCT,
        totalAmount,
        contactPhone: payload.contactPhone,
        shippingAddress: payload.shippingAddress,
        items: {
          create: orderItems
        }
      },
      include: { items: true }
    });

    // Update stock within the same transaction
    for (const item of payload.items) {
      const result = await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } }
      });

      // Double-check stock didn't go negative (shouldn't happen with lock, but safety check)
      if (result.stock < 0) {
        throw new HttpError(`Insufficient stock for product ${item.productId}`, 400);
      }
    }

    return order;
  });
};

export const createActivityOrder = async (payload: {
  userId: number;
  activityId: number;
  contactPhone: string;
}) => {
  return await prisma.$transaction(async (tx) => {
    const activity = await tx.activity.findUnique({
      where: { id: payload.activityId }
    });

    if (!activity) throw new HttpError('Activity not found', 404);

    const order = await tx.order.create({
      data: {
        userId: payload.userId,
        orderNumber: generateOrderNumber(),
        type: OrderType.ACTIVITY,
        totalAmount: activity.fee,
        contactPhone: payload.contactPhone,
        items: {
          create: [
            {
              quantity: 1,
              unitPrice: activity.fee,
              subtotal: activity.fee
            }
          ]
        }
      },
      include: { items: true }
    });

    await tx.activityRegistration.upsert({
      where: { activityId_userId: { activityId: activity.id, userId: payload.userId } },
      update: { status: RegistrationStatus.CONFIRMED },
      create: {
        activityId: activity.id,
        userId: payload.userId,
        status: RegistrationStatus.REGISTERED,
        registeredAt: new Date()
      }
    });

    return order;
  });
};

export const createCompetitionOrder = async (payload: {
  userId: number;
  competitionId: number;
  studentId: number;
  contactPhone: string;
}) => {
  return await prisma.$transaction(async (tx) => {
    const competition = await tx.competition.findUnique({
      where: { id: payload.competitionId }
    });

    if (!competition) throw new HttpError('Competition not found', 404);

    const order = await tx.order.create({
      data: {
        userId: payload.userId,
        orderNumber: generateOrderNumber(),
        type: OrderType.COMPETITION,
        totalAmount: competition.registrationFee,
        contactPhone: payload.contactPhone,
        items: {
          create: [
            {
              quantity: 1,
              unitPrice: competition.registrationFee,
              subtotal: competition.registrationFee
            }
          ]
        }
      },
      include: { items: true }
    });

    await tx.competitionRegistration.upsert({
      where: {
        competitionId_studentId: { competitionId: competition.id, studentId: payload.studentId }
      },
      update: { status: RegistrationStatus.CONFIRMED },
      create: {
        competitionId: competition.id,
        studentId: payload.studentId,
        userId: payload.userId,
        status: RegistrationStatus.REGISTERED,
        registeredAt: new Date()
      }
    });

    return order;
  });
};

export const getOrders = async (userId: number, type?: OrderType) => {
  return prisma.order.findMany({
    where: { userId, ...(type ? { type } : {}) },
    include: { items: true, payment: true },
    orderBy: { createdAt: 'desc' }
  });
};

export const getOrderById = async (userId: number, orderId: number) => {
  return prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { items: true, payment: true }
  });
};

export const cancelOrder = async (userId: number, orderId: number) => {
  const order = await prisma.order.findFirst({ where: { id: orderId, userId } });
  if (!order) throw new HttpError('Order not found', 404);
  if (order.status !== OrderStatus.PENDING) {
    throw new HttpError('Order cannot be cancelled', 400);
  }

  return prisma.order.update({ where: { id: orderId }, data: { status: OrderStatus.CANCELLED } });
};
