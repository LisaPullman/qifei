import { swaggerUi, specs } from './swagger';

export const setupSwagger = (app: any) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
};

export const setupSwaggerDocs = () => {
  return {
    openapi: '3.0.0',
    info: {
      title: 'Aerospace Education Platform API',
      version: '1.0.0',
      description: `
Aerospace Education Platform API Documentation

## Authentication
Most endpoints require authentication using a Bearer token. Include the token in the Authorization header:

\`\`\`
Authorization: Bearer <your-token>
\`\`\`

## Rate Limiting
- Auth endpoints: 5 requests per 15 minutes
- General endpoints: 100 requests per minute

## Error Responses
All errors follow this format:
\`\`\`json
{
  "success": false,
  "error": {
    "message": "Error description",
    "status": 400
  }
}
\`\`\`
      `,
      contact: {
        name: 'API Support',
        email: 'support@aerospace.edu'
      }
    },
    servers: [
      {
        url: '/api/v1',
        description: 'API v1'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            phone: { type: 'string', example: '13800138000' },
            email: { type: 'string', format: 'email', nullable: true },
            name: { type: 'string' },
            role: { type: 'string', enum: ['PARENT', 'ADMIN'] },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                message: { type: 'string' },
                status: { type: 'integer' }
              }
            }
          }
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'object' },
            message: { type: 'string' }
          }
        }
      }
    },
    paths: {},
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Courses', description: 'Course management' },
      { name: 'Products', description: 'Product catalog' },
      { name: 'News', description: 'News and updates' },
      { name: 'Activities', description: 'Activities and events' },
      { name: 'Competitions', description: 'Competitions' },
      { name: 'Students', description: 'Student management' },
      { name: 'Orders', description: 'Order management' }
    ]
  };
};
