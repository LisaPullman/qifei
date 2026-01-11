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
  const course = await prisma.course.findUnique({ where: { id: payload.courseId } });
  if (!course) throw new HttpError('Course not found', 404);

  const order = await createOrder(
    payload.userId,
    OrderType.COURSE,
    course.price,
    payload.contactPhone,
    [
      {
        courseId: course.id,
        quantity: 1,
        unitPrice: course.price,
        subtotal: course.price
      }
    ]
  );

  await prisma.enrollment.upsert({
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
};

export const createProductOrder = async (payload: {
  userId: number;
  items: { productId: number; quantity: number }[];
  contactPhone: string;
  shippingAddress?: string;
}) => {
  const productIds = payload.items.map((item) => item.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

  if (products.length !== payload.items.length) {
    throw new HttpError('Some products not found', 400);
  }

  const orderItems = payload.items.map((item) => {
    const product = products.find((p) => p.id === item.productId)!;
    if (product.stock < item.quantity) {
      throw new HttpError(`Insufficient stock for ${product.name}`, 400);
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

  const order = await prisma.order.create({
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

  for (const item of payload.items) {
    await prisma.product.update({
      where: { id: item.productId },
      data: { stock: { decrement: item.quantity } }
    });
  }

  return order;
};

export const createActivityOrder = async (payload: {
  userId: number;
  activityId: number;
  contactPhone: string;
}) => {
  const activity = await prisma.activity.findUnique({ where: { id: payload.activityId } });
  if (!activity) throw new HttpError('Activity not found', 404);

  const order = await createOrder(
    payload.userId,
    OrderType.ACTIVITY,
    activity.fee,
    payload.contactPhone,
    [
      {
        quantity: 1,
        unitPrice: activity.fee,
        subtotal: activity.fee
      }
    ]
  );

  await prisma.activityRegistration.upsert({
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
};

export const createCompetitionOrder = async (payload: {
  userId: number;
  competitionId: number;
  studentId: number;
  contactPhone: string;
}) => {
  const competition = await prisma.competition.findUnique({ where: { id: payload.competitionId } });
  if (!competition) throw new HttpError('Competition not found', 404);

  const order = await createOrder(
    payload.userId,
    OrderType.COMPETITION,
    competition.registrationFee,
    payload.contactPhone,
    [
      {
        quantity: 1,
        unitPrice: competition.registrationFee,
        subtotal: competition.registrationFee
      }
    ]
  );

  await prisma.competitionRegistration.upsert({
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
