/**
 * Proxy Routes for RepairO Orchestrator
 * Forwards requests to appropriate microservices
 */

import express from 'express';
import { userAPI, jobAPI, feedbackAPI } from '../services/apiService.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// ===== USER MANAGEMENT PROXY ROUTES =====

// User registration
router.post('/auth/register', async (req, res) => {
  try {
    const response = await userAPI.register(req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Registration error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Registration failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// User login
router.post('/auth/login', async (req, res) => {
  try {
    const response = await userAPI.login(req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Login failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Service provider registration
router.post('/auth/register-provider', async (req, res) => {
  try {
    const response = await userAPI.registerProvider(req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Provider registration error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Provider registration failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Forgot password
router.post('/auth/forgot-password', async (req, res) => {
  try {
    const response = await userAPI.forgotPassword(req.body.email);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Forgot password error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to send password reset email',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Reset password
router.post('/auth/reset-password', async (req, res) => {
  try {
    const response = await userAPI.resetPassword(req.body);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Reset password error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to reset password',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get expertise categories
router.get('/auth/expertise-categories', async (req, res) => {
  try {
    const response = await userAPI.getExpertiseCategories();
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get expertise categories error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get expertise categories',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get user profile
router.get('/users/profile', authenticateToken, async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const response = await userAPI.getProfile(token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get profile error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Update user profile
router.put('/users/profile', authenticateToken, async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const response = await userAPI.updateProfile(req.body, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Update profile error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to update profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Delete user profile
router.delete('/users/profile', authenticateToken, async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const response = await userAPI.deleteProfile(token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Delete profile error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to delete profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get user by ID
router.get('/users/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    const response = await userAPI.getUser(userId, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get user error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get user',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get all users (admin)
router.get('/users', authenticateToken, async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const response = await userAPI.getAllUsers(token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get all users error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get all users',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ===== JOB MANAGEMENT PROXY ROUTES =====

// Get all jobs
router.get('/jobs', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const response = await jobAPI.getAllJobs(token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get jobs error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get jobs',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Search jobs (must come before /jobs/:jobId)
router.get('/jobs/search', async (req, res) => {
  try {
    const searchParams = req.query;
    const token = req.headers.authorization?.split(' ')[1];
    const response = await jobAPI.searchJobs(searchParams, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Search jobs error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to search jobs',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Create job
router.post('/jobs', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const response = await jobAPI.createJob(req.body, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Create job error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to create job',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get job by ID
router.get('/jobs/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    const response = await jobAPI.getJob(jobId, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get job error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get job',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Update job
router.put('/jobs/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    const response = await jobAPI.updateJob(jobId, req.body, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Update job error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to update job',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Delete job
router.delete('/jobs/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    const response = await jobAPI.deleteJob(jobId, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Delete job error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to delete job',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get user jobs
router.get('/jobs/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    const response = await jobAPI.getUserJobs(userId, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get user jobs error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get user jobs',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get tradesman jobs
router.get('/jobs/tradesman/:tradesmanId', async (req, res) => {
  try {
    const { tradesmanId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    const response = await jobAPI.getTradesmanJobs(tradesmanId, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get tradesman jobs error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get tradesman jobs',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ===== SERVICE PROVIDER PROXY ROUTES =====

// Get service provider profile
router.get('/service-providers/profile', authenticateToken, async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const response = await userAPI.getServiceProviderProfile(token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get service provider profile error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get service provider profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Update service provider profile
router.put('/service-providers/profile', authenticateToken, async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const response = await userAPI.updateServiceProviderProfile(req.body, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Update service provider profile error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to update service provider profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Delete service provider profile
router.delete('/service-providers/profile', authenticateToken, async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const response = await userAPI.deleteServiceProviderProfile(token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Delete service provider profile error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to delete service provider profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get service provider by ID
router.get('/service-providers/:providerId', authenticateToken, async (req, res) => {
  try {
    const { providerId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    const response = await userAPI.getServiceProvider(providerId, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get service provider error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get service provider',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get all service providers
router.get('/service-providers', authenticateToken, async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const response = await userAPI.getAllServiceProviders(token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get all service providers error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get all service providers',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get service providers by expertise
router.get('/service-providers/expertise/:expertise', async (req, res) => {
  try {
    const { expertise } = req.params;
    const response = await userAPI.getServiceProvidersByExpertise(expertise);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get service providers by expertise error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get service providers by expertise',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get service provider expertise categories
router.get('/service-providers/expertise/categories', async (req, res) => {
  try {
    const response = await userAPI.getServiceProviderExpertiseCategories();
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get service provider expertise categories error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get service provider expertise categories',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ===== FEEDBACK SERVICE PROXY ROUTES =====

// Submit a review
router.post('/reviews', authenticateToken, async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const response = await feedbackAPI.submitReview(req.body, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Submit review error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to submit review',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get reviews for a service provider
router.get('/reviews/:providerId', async (req, res) => {
  try {
    const { providerId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    const response = await feedbackAPI.getProviderReviews(providerId, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get provider reviews error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get provider reviews',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get average rating for a service provider
router.get('/reviews/:providerId/average', async (req, res) => {
  try {
    const { providerId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    const response = await feedbackAPI.getProviderAverageRating(providerId, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Get provider average rating error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to get provider average rating',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Delete a review
router.delete('/reviews/:reviewId', authenticateToken, async (req, res) => {
  try {
    const { reviewId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    const response = await feedbackAPI.deleteReview(reviewId, token);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Delete review error:', error.message);
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.message || 'Failed to delete review',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
