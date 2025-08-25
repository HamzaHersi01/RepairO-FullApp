/**
 * Service Configuration for RepairO Orchestrator
 * Defines endpoints and configurations for all microservices
 */

export const services = {
  userManagement: {
    name: 'user-management',
    baseUrl: process.env.USER_MANAGEMENT_URL || 'http://localhost:3000',
    healthCheck: '/',
    routes: {
      auth: '/api/auth',
      users: '/api/users',
      serviceProviders: '/api/service-providers'
    },
    timeout: 10000,
    retries: 3
  },
  postingDiscovery: {
    name: 'posting-discovery',
    baseUrl: process.env.POSTING_DISCOVERY_URL || 'http://localhost:3001',
    healthCheck: '/health',
    routes: {
      jobs: '/api/jobs'
    },
    timeout: 10000,
    retries: 3
  },
  jobInteraction: {
    name: 'job-interaction',
    baseUrl: process.env.JOB_INTERACTION_URL || 'http://localhost:3002',
    healthCheck: '/healthz',
    routes: {
      interactions: '/api/v1/jobs'
    },
    timeout: 10000,
    retries: 3
  },
  feedbackService: {
    name: 'feedback-service',
    baseUrl: process.env.FEEDBACK_SERVICE_URL || 'http://localhost:3003',
    healthCheck: '/health',
    routes: {
      reviews: '/api/reviews'
    },
    timeout: 10000,
    retries: 3
  }
};

export const orchestratorConfig = {
  port: process.env.ORCHESTRATOR_PORT || 8080,
  cors: {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003'],
    credentials: true
  },
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production'
  }
};
