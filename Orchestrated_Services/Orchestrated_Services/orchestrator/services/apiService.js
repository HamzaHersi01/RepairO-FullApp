/**
 * API Service for communicating with microservices
 */

import axios from 'axios';
import { services } from '../config/services.js';
import { convertId, objectIdToGuid, generateGuid } from '../utils/idConverter.js';

// Create axios instances for each service
const userService = axios.create({
  baseURL: services.userManagement.baseUrl,
  timeout: services.userManagement.timeout,
});

const jobService = axios.create({
  baseURL: services.postingDiscovery.baseUrl,
  timeout: services.postingDiscovery.timeout,
});

const jobInteractionService = axios.create({
  baseURL: services.jobInteraction.baseUrl,
  timeout: services.jobInteraction.timeout,
});

const feedbackService = axios.create({
  baseURL: services.feedbackService.baseUrl,
  timeout: services.feedbackService.timeout,
});

// Retry mechanism for failed requests
const retryRequest = async (fn, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      
      // Wait before retrying (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
    }
  }
};

// Health check function for services
export const checkServiceHealth = async (serviceName) => {
  const service = services[serviceName];
  
  try {
    const response = await axios.get(`${service.baseUrl}${service.healthCheck}`, {
      timeout: 5000
    });
    return response.status === 200;
  } catch (error) {
    console.error(`Health check failed for ${serviceName}:`, error.message);
    return false;
  }
};

// User Management API calls
export const userAPI = {
  // ===== AUTHENTICATION ROUTES =====
  register: async (userData) => {
    return retryRequest(async () => {
      return userService.post('/api/auth/register', userData);
    });
  },
  
  registerProvider: async (providerData) => {
    return retryRequest(async () => {
      return userService.post('/api/auth/register-provider', providerData);
    });
  },
  
  login: async (credentials) => {
    return retryRequest(async () => {
      return userService.post('/api/auth/login', credentials);
    });
  },
  
  forgotPassword: async (email) => {
    return retryRequest(async () => {
      return userService.post('/api/auth/forgot-password', { email });
    });
  },
  
  resetPassword: async (resetData) => {
    return retryRequest(async () => {
      return userService.post('/api/auth/reset-password', resetData);
    });
  },
  
  getExpertiseCategories: async () => {
    return retryRequest(async () => {
      return userService.get('/api/auth/expertise-categories');
    });
  },
  
  // ===== USER PROFILE ROUTES =====
  getProfile: async (token) => {
    return retryRequest(async () => {
      return userService.get('/api/users/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  },
  
  updateProfile: async (profileData, token) => {
    return retryRequest(async () => {
      return userService.put('/api/users/profile', profileData, {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  },
  
  deleteProfile: async (token) => {
    return retryRequest(async () => {
      return userService.delete('/api/users/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  },
  
  getUser: async (userId, token) => {
    return retryRequest(async () => {
      return userService.get(`/api/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  },
  
  getAllUsers: async (token) => {
    return retryRequest(async () => {
      return userService.get('/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  },
  
  // ===== SERVICE PROVIDER ROUTES =====
  getServiceProviderProfile: async (token) => {
    return retryRequest(async () => {
      return userService.get('/api/service-providers/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  },
  
  updateServiceProviderProfile: async (profileData, token) => {
    return retryRequest(async () => {
      return userService.put('/api/service-providers/profile', profileData, {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  },
  
  deleteServiceProviderProfile: async (token) => {
    return retryRequest(async () => {
      return userService.delete('/api/service-providers/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  },
  
  getServiceProvider: async (providerId, token) => {
    return retryRequest(async () => {
      return userService.get(`/api/service-providers/${providerId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  },
  
  getAllServiceProviders: async (token) => {
    return retryRequest(async () => {
      return userService.get('/api/service-providers', {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  },
  
  getServiceProvidersByExpertise: async (expertise) => {
    return retryRequest(async () => {
      return userService.get(`/api/service-providers/expertise/${expertise}`);
    });
  },
  
  getServiceProviderExpertiseCategories: async () => {
    return retryRequest(async () => {
      return userService.get('/api/service-providers/expertise/categories');
    });
  }
};

// Job Management API calls
export const jobAPI = {
  getAllJobs: async (token) => {
    return retryRequest(async () => {
      return jobService.get('/api/jobs/getJobs', {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    });
  },
  
  getJob: async (jobId, token) => {
    return retryRequest(async () => {
      return jobService.get(`/api/jobs/${jobId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    });
  },
  
  createJob: async (jobData, token) => {
    return retryRequest(async () => {
      return jobService.post('/api/jobs/postJobs', jobData, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    });
  },
  
  updateJob: async (jobId, jobData, token) => {
    return retryRequest(async () => {
      return jobService.put(`/api/jobs/updateJobs/${jobId}`, jobData, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    });
  },
  
  deleteJob: async (jobId, token) => {
    return retryRequest(async () => {
      return jobService.delete(`/api/jobs/deleteJobs/${jobId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    });
  },
  
  searchJobs: async (params, token) => {
    return retryRequest(async () => {
      return jobService.get('/api/jobs/getJobs', {
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    });
  },
  
  getUserJobs: async (userId, token) => {
    return retryRequest(async () => {
      return jobService.get(`/api/jobs/customer/${userId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    });
  },
  
  getTradesmanJobs: async (tradesmanId, token) => {
    return retryRequest(async () => {
      return jobService.get(`/api/jobs/tradesman/${tradesmanId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    });
  }
};

// Job Interaction API calls
export const jobInteractionAPI = {
  getJobInteraction: async (jobId, token) => {
    return retryRequest(async () => {
      return jobInteractionService.get(`/api/v1/jobs/${jobId}/interaction`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    });
  },
  
  acceptJob: async (jobId, token) => {
    return retryRequest(async () => {
      return jobInteractionService.post(`/api/v1/jobs/${jobId}/accept`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  },
  
  cancelJob: async (jobId, token) => {
    return retryRequest(async () => {
      return jobInteractionService.post(`/api/v1/jobs/${jobId}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  },
  
  completeJob: async (jobId, token) => {
    return retryRequest(async () => {
      return jobInteractionService.post(`/api/v1/jobs/${jobId}/complete`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  }
};

// Feedback Service API calls
export const feedbackAPI = {
  // Submit a review
  submitReview: async (reviewData, token) => {
    return retryRequest(async () => {
      // Convert ObjectIds to GUIDs for Feedback Service
      const convertedReviewData = {
        ...reviewData,
        jobId: reviewData.jobId ? convertId(reviewData.jobId, 'guid') : generateGuid(),
        reviewerId: reviewData.reviewerId ? convertId(reviewData.reviewerId, 'guid') : null,
        providerId: reviewData.providerId ? convertId(reviewData.providerId, 'guid') : null,
        rating: reviewData.rating,
        comment: reviewData.comment
      };
      
      console.log('Feedback API - Converted review data:', JSON.stringify(convertedReviewData, null, 2));
      
      return feedbackService.post('/api/reviews', convertedReviewData, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    });
  },
  
  // Get reviews for a service provider
  getProviderReviews: async (providerId, token) => {
    return retryRequest(async () => {
      // Convert ObjectId to GUID for API call
      const guidProviderId = convertId(providerId, 'guid');
      console.log(`Feedback API - Getting reviews for provider: ${providerId} -> ${guidProviderId}`);
      
      return feedbackService.get(`/api/reviews/${guidProviderId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    });
  },
  
  // Get average rating for a service provider
  getProviderAverageRating: async (providerId, token) => {
    return retryRequest(async () => {
      // Convert ObjectId to GUID for API call
      const guidProviderId = convertId(providerId, 'guid');
      console.log(`Feedback API - Getting average rating for provider: ${providerId} -> ${guidProviderId}`);
      
      return feedbackService.get(`/api/reviews/${guidProviderId}/average`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    });
  },
  
  // Delete a review
  deleteReview: async (reviewId, token) => {
    return retryRequest(async () => {
      // Convert review ID to GUID if needed
      const guidReviewId = convertId(reviewId, 'guid');
      
      return feedbackService.delete(`/api/reviews/${guidReviewId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
    });
  }
};

export default {
  user: userAPI,
  job: jobAPI,
  jobInteraction: jobInteractionAPI,
  feedback: feedbackAPI,
  health: checkServiceHealth
};
