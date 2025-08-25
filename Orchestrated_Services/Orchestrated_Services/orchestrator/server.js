/**
 * RepairO Orchestrator Server
 * Express server that coordinates between User Management and Posting Discovery microservices
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';

import { orchestratorConfig } from './config/services.js';
import { checkServiceHealth } from './services/apiService.js';
import proxyRoutes from './routes/proxy.js';
import orchestratedRoutes from './routes/orchestrated.js';

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false
}));

// CORS configuration
app.use(cors(orchestratorConfig.cors));

// Rate limiting
app.use(rateLimit(orchestratorConfig.rateLimit));

// Compression
app.use(compression());

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const healthChecks = await Promise.allSettled([
      checkServiceHealth('userManagement'),
      checkServiceHealth('postingDiscovery'),
      checkServiceHealth('jobInteraction'),
      checkServiceHealth('feedbackService')
    ]);
    
    const services = {
      userManagement: healthChecks[0].status === 'fulfilled' && healthChecks[0].value,
      postingDiscovery: healthChecks[1].status === 'fulfilled' && healthChecks[1].value,
      jobInteraction: healthChecks[2].status === 'fulfilled' && healthChecks[2].value,
      feedbackService: healthChecks[3].status === 'fulfilled' && healthChecks[3].value
    };
    
    const allHealthy = Object.values(services).every(healthy => healthy);
    
    res.status(allHealthy ? 200 : 503).json({
      status: allHealthy ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      orchestrator: 'healthy',
      services
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      orchestrator: 'unhealthy',
      error: error.message
    });
  }
});

// API Info endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'RepairO Orchestrator',
    version: '1.0.0',
    description: 'Express orchestrator for RepairO microservices',
    endpoints: {
      health: '/health',
      status: '/api/status',
      proxy: {
        auth: {
          register: '/api/auth/register',
          registerProvider: '/api/auth/register-provider',
          login: '/api/auth/login',
          forgotPassword: '/api/auth/forgot-password',
          resetPassword: '/api/auth/reset-password',
          expertiseCategories: '/api/auth/expertise-categories'
        },
        users: {
          profile: '/api/users/profile',
          deleteProfile: 'DELETE /api/users/profile',
          userById: '/api/users/:userId',
          allUsers: '/api/users'
        },
        serviceProviders: {
          profile: '/api/service-providers/profile',
          deleteProfile: 'DELETE /api/service-providers/profile',
          providerById: '/api/service-providers/:providerId',
          allProviders: '/api/service-providers',
          byExpertise: '/api/service-providers/expertise/:expertise',
          expertiseCategories: '/api/service-providers/expertise/categories'
        },
        jobs: {
          all: '/api/jobs',
          search: '/api/jobs/search',
          create: 'POST /api/jobs',
          byId: '/api/jobs/:jobId',
          update: 'PUT /api/jobs/:jobId',
          delete: 'DELETE /api/jobs/:jobId',
          userJobs: '/api/jobs/user/:userId',
          tradesmanJobs: '/api/jobs/tradesman/:tradesmanId'
        }
      },
      orchestrated: {
        userProfile: '/api/orchestrated/user-profile/:userId',
        providerProfile: '/api/orchestrated/service-provider-profile/:providerId',
        searchJobs: '/api/orchestrated/search-jobs',
        createJob: '/api/orchestrated/jobs',
        dashboard: '/api/orchestrated/dashboard',
        jobsWithProviders: '/api/orchestrated/jobs-with-providers'
      }
    },
    documentation: 'Orchestrates User Management and Posting Discovery microservices'
  });
});

// Service status endpoint
app.get('/api/status', async (req, res) => {
  try {
    const status = {};
    
    const services = ['userManagement', 'postingDiscovery'];
    for (const serviceName of services) {
      const isHealthy = await checkServiceHealth(serviceName);
      status[serviceName] = {
        healthy: isHealthy,
        lastChecked: new Date().toISOString()
      };
    }
    
    res.json(status);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to check service status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// API Routes
app.use('/api', proxyRoutes);                    // Proxy routes to microservices
app.use('/api/orchestrated', orchestratedRoutes); // Orchestrated routes

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    message: 'Route not found',
    path: req.originalUrl,
    method: req.method
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  
  res.status(500).json({
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    timestamp: new Date().toISOString()
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Start server
const PORT = orchestratorConfig.port;

app.listen(PORT, () => {
  console.log(`🚀 RepairO Orchestrator running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📋 API Status: http://localhost:${PORT}/api/status`);
  console.log(`🔗 API Documentation: http://localhost:${PORT}`);
  console.log(`🔗 Services:`);
  console.log(`   - User Management: http://localhost:3000`);
  console.log(`   - Posting Discovery: http://localhost:3001`);
});
