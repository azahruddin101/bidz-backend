const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Bidz API Documentation',
      version: '1.0.0',
      description: 'API documentation for Bidz platform with authentication, user management, and profile management',
      contact: {
        name: 'Bidz Support',
        url: 'https://bidz.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
      {
        url: 'https://api.bidz.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT Authorization header using the Bearer scheme',
        },
      },
      schemas: {
        SubscriptionPlan: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: {
              type: 'string',
              enum: ['go', 'plus', 'pro'],
            },
            displayName: { type: 'string' },
            description: { type: 'string' },
            price: { type: 'number' },
            currency: { type: 'string' },
            documentsAllowed: { type: 'integer' },
            durationDays: { type: 'integer' },
            features: {
              type: 'array',
              items: { type: 'string' },
            },
            isActive: { type: 'boolean' },
            createdAt: { type: 'string' },
            updatedAt: { type: 'string' },
          },
        },
        Subscription: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            userId: { type: 'string' },
            planId: {
              $ref: '#/components/schemas/SubscriptionPlan',
            },
            status: {
              type: 'string',
              enum: ['active', 'expired', 'cancelled'],
            },
            startDate: { type: 'string' },
            endDate: { type: 'string' },
            paymentId: { type: 'string' },
            autoRenew: { type: 'boolean' },
            cancellationDate: { type: 'string' },
            cancellationReason: { type: 'string' },
            createdAt: { type: 'string' },
            updatedAt: { type: 'string' },
          },
        },
        Payment: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            userId: { type: 'string' },
            planId: { type: 'string' },
            amount: { type: 'number' },
            currency: { type: 'string' },
            razorpayOrderId: { type: 'string' },
            razorpayPaymentId: { type: 'string' },
            razorpaySignature: { type: 'string' },
            status: {
              type: 'string',
              enum: ['pending', 'created', 'authorized', 'succeeded', 'failed', 'cancelled'],
            },
            paymentMethod: {
              type: 'string',
              enum: ['credit_card', 'debit_card', 'netbanking', 'wallet', 'upi', 'emi'],
            },
            receiptId: { type: 'string' },
            failureReason: { type: 'string' },
            createdAt: { type: 'string' },
            updatedAt: { type: 'string' },
          },
        },
      },
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication endpoints',
      },
      {
        name: 'Users',
        description: 'User management endpoints',
      },
      {
        name: 'PDF',
        description: 'PDF document generation endpoints',
      },
      {
        name: 'Subscriptions',
        description: 'Subscription management endpoints',
      },
      {
        name: 'Payments',
        description: 'Payment and Razorpay integration endpoints',
      },
      {
        name: 'Admin',
        description: 'Admin panel endpoints for managing plans and subscriptions',
      },
    ],
  },
  apis: ['./src/routes/*.js'],
};

const specs = swaggerJsdoc(options);

module.exports = (app) => {
  app.use('/api-docs', swaggerUi.serve);
  app.get('/api-docs', swaggerUi.setup(specs, { explorer: true }));
};
