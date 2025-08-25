/**
 * Orchestrated Routes for RepairO
 * Combines data from multiple microservices for complex operations
 */

import express from 'express';
import { userAPI, jobAPI, jobInteractionAPI, feedbackAPI } from '../services/apiService.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';
import { convertId } from '../utils/idConverter.js';

const router = express.Router();

// Get user profile with their job postings
router.get('/user-profile/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    
    // Get user data from user management service
    const userResponse = await userAPI.getUser(userId, token);
    
    // Get user's job postings from posting discovery service
    const jobsResponse = await jobAPI.getUserJobs(userId, token);
    
    // Combine the responses
    const userProfile = {
      ...userResponse.data,
      jobPostings: jobsResponse.data.jobs || []
    };
    
    res.json(userProfile);
  } catch (error) {
    console.error('Error fetching user profile:', error.message);
    res.status(500).json({
      message: 'Failed to fetch user profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get service provider profile with their job postings
router.get('/service-provider-profile/:providerId', authenticateToken, async (req, res) => {
  try {
    const { providerId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    
    // Get service provider data
    const providerResponse = await userAPI.getUser(providerId, token);
    
    // Get provider's job postings
    const jobsResponse = await jobAPI.getUserJobs(providerId, token);
    
    const providerProfile = {
      ...providerResponse.data,
      jobPostings: jobsResponse.data.jobs || []
    };
    
    res.json(providerProfile);
  } catch (error) {
    console.error('Error fetching service provider profile:', error.message);
    res.status(500).json({
      message: 'Failed to fetch service provider profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Search jobs with user context
router.get('/search-jobs', optionalAuth, async (req, res) => {
  try {
    const searchParams = req.query;
    const token = req.headers.authorization?.split(' ')[1];
    
    // Get jobs from posting discovery service
    const jobsResponse = await jobAPI.searchJobs(searchParams, token);
    
    const jobs = jobsResponse.data.jobs || [];
    
    // If user is authenticated, enrich job data with user context
    if (req.user) {
      const enrichedJobs = await Promise.all(
        jobs.map(async (job) => {
          try {
            // Get provider details for each job
            const providerResponse = await userAPI.getUser(job.userId, token);
            
            return {
              ...job,
              provider: providerResponse.data
            };
          } catch (error) {
            console.warn(`Failed to fetch provider details for job ${job._id}:`, error.message);
            return job;
          }
        })
      );
      
      res.json({ jobs: enrichedJobs, total: enrichedJobs.length });
    } else {
      res.json(jobsResponse.data);
    }
  } catch (error) {
    console.error('Error searching jobs:', error.message);
    res.status(500).json({
      message: 'Failed to search jobs',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Create job posting with user validation
router.post('/jobs', authenticateToken, async (req, res) => {
  try {
    const jobData = req.body;
    const token = req.headers.authorization?.split(' ')[1];
    
    // Verify user exists and has permission
    const userResponse = await userAPI.getProfile(token);
    
    // Add user context to job data
    jobData.userId = req.user.userId;
    jobData.userEmail = req.user.email;
    
    // Create job posting
    const jobResponse = await jobAPI.createJob(jobData, token);
    
    res.status(201).json(jobResponse.data);
  } catch (error) {
    console.error('Error creating job posting:', error.message);
    res.status(500).json({
      message: 'Failed to create job posting',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get dashboard data for authenticated user
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const token = req.headers.authorization?.split(' ')[1];
    
    // Get user data
    const userResponse = await userAPI.getProfile(token);
    
    // Get user's job postings
    const jobsResponse = await jobAPI.getUserJobs(userId, token);
    
    const dashboard = {
      user: userResponse.data,
      jobPostings: jobsResponse.data.jobs || [],
      stats: {
        totalJobs: jobsResponse.data.jobs?.length || 0,
        activeJobs: jobsResponse.data.jobs?.filter(job => job.status === 'active').length || 0
      }
    };
    
    res.json(dashboard);
  } catch (error) {
    console.error('Error fetching dashboard:', error.message);
    res.status(500).json({
      message: 'Failed to fetch dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get all jobs with provider information
router.get('/jobs-with-providers', optionalAuth, async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    // Get all jobs
    const jobsResponse = await jobAPI.getAllJobs(token);
    const jobs = jobsResponse.data.jobs || [];
    
    // Enrich jobs with provider information
    const enrichedJobs = await Promise.all(
      jobs.map(async (job) => {
        try {
          if (job.userId) {
            const providerResponse = await userAPI.getUser(job.userId, token);
            return {
              ...job,
              provider: providerResponse.data
            };
          }
          return job;
        } catch (error) {
          console.warn(`Failed to fetch provider details for job ${job._id}:`, error.message);
          return job;
        }
      })
    );
    
    res.json({ jobs: enrichedJobs, total: enrichedJobs.length });
  } catch (error) {
    console.error('Error fetching jobs with providers:', error.message);
    res.status(500).json({
      message: 'Failed to fetch jobs with providers',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// === JOB INTERACTION ORCHESTRATED ROUTES ===

// Get job with interaction details
router.get('/jobs/:jobId/with-interaction', optionalAuth, async (req, res) => {
  try {
    const { jobId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    
    // Get job details from posting service
    const jobResponse = await jobAPI.getJob(jobId, token);
    
    // Get interaction details from job interaction service
    let interactionData = null;
    try {
      const interactionResponse = await jobInteractionAPI.getJobInteraction(jobId, token);
      interactionData = interactionResponse.data;
    } catch (error) {
      console.warn(`No interaction data found for job ${jobId}:`, error.message);
    }
    
    // Combine the data
    const enrichedJob = {
      ...jobResponse.data,
      interaction: interactionData
    };
    
    res.json(enrichedJob);
  } catch (error) {
    console.error('Error fetching job with interaction:', error.message);
    res.status(500).json({
      message: 'Failed to fetch job with interaction',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Accept job - now using shared database (no sync needed)
router.post('/jobs/:jobId/accept', authenticateToken, async (req, res) => {
  try {
    const { jobId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    
    // Accept the job through interaction service (updates main jobs collection)
    const interactionResponse = await jobInteractionAPI.acceptJob(jobId, token);
    
    res.json(interactionResponse.data);
  } catch (error) {
    console.error('Error accepting job:', error.message);
    res.status(error.response?.status || 500).json({
      message: 'Failed to accept job',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Cancel job - sets tradesmanId to null and status back to open
router.post('/jobs/:jobId/cancel', authenticateToken, async (req, res) => {
  try {
    const { jobId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    
    // Cancel the job through interaction service (updates main jobs collection)
    // This sets tradesmanId to null and status back to open
    const interactionResponse = await jobInteractionAPI.cancelJob(jobId, token);
    
    res.json(interactionResponse.data);
  } catch (error) {
    console.error('Error cancelling job:', error.message);
    res.status(error.response?.status || 500).json({
      message: 'Failed to cancel job',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Complete job - now using shared database (no sync needed)
router.post('/jobs/:jobId/complete', authenticateToken, async (req, res) => {
  try {
    const { jobId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    
    // Complete the job through interaction service (updates main jobs collection)
    const interactionResponse = await jobInteractionAPI.completeJob(jobId, token);
    
    res.json(interactionResponse.data);
  } catch (error) {
    console.error('Error completing job:', error.message);
    res.status(error.response?.status || 500).json({
      message: 'Failed to complete job',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get jobs with interaction status for a user (enhanced dashboard)
router.get('/jobs-with-interactions', authenticateToken, async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const userRole = req.user.role;
    const userId = req.user.userId;
    
    let jobs = [];
    
    // Get jobs based on user role
    if (userRole === 'service_provider') {
      // Get jobs accepted by this tradesman
      const tradesmanJobsResponse = await jobAPI.getTradesmanJobs(userId, token);
      jobs = tradesmanJobsResponse.data;
    } else {
      // Get jobs posted by this customer
      const customerJobsResponse = await jobAPI.getUserJobs(userId, token);
      jobs = customerJobsResponse.data;
    }
    
    // Enrich each job with interaction data
    const enrichedJobs = await Promise.all(
      jobs.map(async (job) => {
        try {
          const interactionResponse = await jobInteractionAPI.getJobInteraction(job.id || job._id, token);
          return {
            ...job,
            interaction: interactionResponse.data
          };
        } catch (error) {
          return {
            ...job,
            interaction: null
          };
        }
      })
    );
    
    res.json({ jobs: enrichedJobs, total: enrichedJobs.length });
  } catch (error) {
    console.error('Error fetching jobs with interactions:', error.message);
    res.status(500).json({
      message: 'Failed to fetch jobs with interactions',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// === FEEDBACK ORCHESTRATED ROUTES ===

// Get service provider profile with reviews and ratings
router.get('/service-provider/:providerId/profile-with-reviews', optionalAuth, async (req, res) => {
  try {
    const { providerId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    
    // Get service provider profile
    const providerResponse = await userAPI.getServiceProvider(providerId, token);
    
    // Get provider's reviews and average rating
    let reviewsData = { reviews: [], averageRating: 0, providerId };
    try {
      const reviewsResponse = await feedbackAPI.getProviderReviews(providerId, token);
      reviewsData = reviewsResponse.data;
    } catch (error) {
      console.warn(`No reviews found for provider ${providerId}:`, error.message);
    }
    
    // Combine provider data with reviews
    const enrichedProfile = {
      ...providerResponse.data,
      reviews: reviewsData.reviews || [],
      averageRating: reviewsData.averageRating || 0,
      totalReviews: reviewsData.reviews?.length || 0
    };
    
    res.json(enrichedProfile);
  } catch (error) {
    console.error('Error fetching service provider with reviews:', error.message);
    res.status(500).json({
      message: 'Failed to fetch service provider profile with reviews',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Submit review for completed job (orchestrated to validate job completion)
router.post('/jobs/:jobId/review', authenticateToken, async (req, res) => {
  try {
    const { jobId } = req.params;
    const reviewData = req.body;
    const token = req.headers.authorization?.split(' ')[1];
    
    // Verify job exists and is completed
    const jobResponse = await jobAPI.getJob(jobId, token);
    const job = jobResponse.data;
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    if (job.status !== 'completed') {
      return res.status(400).json({ message: 'Can only review completed jobs' });
    }
    
    // Verify user is the customer who posted the job
    if (job.customerId !== req.user.userId) {
      return res.status(403).json({ message: 'Only the job customer can submit a review' });
    }
    
    // Get job interaction details to find the provider
    const interactionResponse = await jobInteractionAPI.getJobInteraction(jobId, token);
    const interaction = interactionResponse.data;
    
    if (!interaction.tradesmanId) {
      return res.status(400).json({ message: 'No service provider assigned to this job' });
    }
    
    // Prepare review data with proper logging
    const enrichedReviewData = {
      ...reviewData,
      jobId: jobId,
      reviewerId: req.user.userId,
      providerId: interaction.tradesmanId
    };
    
    console.log('Orchestrated review submission:', {
      originalJobId: jobId,
      reviewerId: req.user.userId,
      providerId: interaction.tradesmanId,
      rating: reviewData.rating,
      comment: reviewData.comment?.substring(0, 50) + '...'
    });
    
    // Submit the review (API service will handle GUID conversion)
    const reviewResponse = await feedbackAPI.submitReview(enrichedReviewData, token);
    
    res.status(201).json(reviewResponse.data);
  } catch (error) {
    console.error('Error submitting job review:', error.message);
    res.status(error.response?.status || 500).json({
      message: 'Failed to submit review',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get job with interaction details and review information
router.get('/jobs/:jobId/complete-details', optionalAuth, async (req, res) => {
  try {
    const { jobId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    
    // Get job details
    const jobResponse = await jobAPI.getJob(jobId, token);
    const job = jobResponse.data;
    
    // Get interaction details
    let interactionData = null;
    try {
      const interactionResponse = await jobInteractionAPI.getJobInteraction(jobId, token);
      interactionData = interactionResponse.data;
    } catch (error) {
      console.warn(`No interaction data found for job ${jobId}:`, error.message);
    }
    
    // Get provider details if available
    let providerData = null;
    if (interactionData?.tradesmanId) {
      try {
        const providerResponse = await userAPI.getServiceProvider(interactionData.tradesmanId, token);
        providerData = providerResponse.data;
        
        // Get provider's average rating
        try {
          const ratingResponse = await feedbackAPI.getProviderAverageRating(interactionData.tradesmanId, token);
          providerData.averageRating = ratingResponse.data.averageRating;
        } catch (error) {
          providerData.averageRating = 0;
        }
      } catch (error) {
        console.warn(`Failed to fetch provider details for ${interactionData.tradesmanId}:`, error.message);
      }
    }
    
    // Combine all data
    const completeJobDetails = {
      ...job,
      interaction: interactionData,
      provider: providerData
    };
    
    res.json(completeJobDetails);
  } catch (error) {
    console.error('Error fetching complete job details:', error.message);
    res.status(500).json({
      message: 'Failed to fetch complete job details',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
