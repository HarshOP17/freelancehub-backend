const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();

// Middleware
app.use(cors({
  origin: ['https://tssrx.netlify.app', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());

// Mock data for quick testing
const mockUsers = [
  {
    _id: '1',
    username: 'client',
    email: 'client@example.com',
    password: '$2a$10$example',
    role: 'client',
    profile: {
      firstName: 'John',
      lastName: 'Doe',
      currency: 'INR'
    }
  },
  {
    _id: '2',
    username: 'freelancer',
    email: 'freelancer@example.com',
    password: '$2a$10$example',
    role: 'freelancer',
    profile: {
      firstName: 'Jane',
      lastName: 'Smith',
      currency: 'INR'
    }
  }
];

// Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, role, profile } = req.body;
    
    console.log('Registration request:', { username, email, role, profile });
    
    // Check if user exists
    const existingUser = mockUsers.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }
    
    // Create new user (mock)
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      _id: Date.now().toString(),
      username,
      email,
      password: hashedPassword,
      role: role || 'freelancer',
      profile: {
        firstName: profile?.firstName || username,
        lastName: profile?.lastName || 'User',
        currency: 'INR'
      }
    };
    
    mockUsers.push(newUser);
    
    console.log('User created successfully:', newUser.username);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: newUser._id,
          username: newUser.username,
          email: newUser.email,
          role: newUser.role,
          profile: newUser.profile
        },
        token: jwt.sign({ id: newUser._id }, 'quick-secret-key', { expiresIn: '7d' })
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = mockUsers.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Check password (for demo, accept any password)
    let isValid = false;
    if (email === 'client@example.com' && password === 'password123') {
      isValid = true;
    } else if (email === 'freelancer@example.com' && password === 'password123') {
      isValid = true;
    } else {
      // For new users, check actual password
      isValid = await bcrypt.compare(password, user.password);
    }
    
    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          profile: user.profile
        },
        token: jwt.sign({ id: user._id }, 'quick-secret-key', { expiresIn: '7d' })
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

app.get('/api/auth/me', (req, res) => {
  // Mock user data
  res.json({
    success: true,
    data: {
      id: '1',
      username: 'client',
      email: 'client@example.com',
      role: 'client',
      profile: {
        firstName: 'John',
        lastName: 'Doe',
        currency: 'INR'
      }
    }
  });
});

// Mock jobs data
let mockJobs = [
  {
    id: '1',
    title: 'E-commerce Website Development',
    description: 'Need a full-stack developer to build an e-commerce website with React and Node.js',
    category: 'web-development',
    skills: ['React', 'Node.js', 'MongoDB', 'Express'],
    budget: {
      type: 'fixed',
      min: 50000,
      max: 80000,
      currency: 'INR'
    },
    duration: '1-3-months',
    experience: 'intermediate',
    location: 'remote',
    status: 'open',
    client: {
      id: '1',
      username: 'client',
      profile: {
        firstName: 'John',
        lastName: 'Doe'
      }
    },
    createdAt: new Date().toISOString(),
    bidCount: 0,
    views: 0
  }
];

// Job creation endpoint
app.post('/api/jobs', async (req, res) => {
  try {
    const jobData = req.body;
    
    // Create new job
    const newJob = {
      id: Date.now().toString(),
      title: jobData.title,
      description: jobData.description,
      category: jobData.category,
      skills: jobData.skills,
      budget: jobData.budget,
      duration: jobData.duration,
      experience: jobData.experience,
      location: jobData.location,
      status: 'open',
      client: {
        id: '1',
        username: 'client',
        profile: {
          firstName: 'John',
          lastName: 'Doe'
        }
      },
      createdAt: new Date().toISOString(),
      bidCount: 0,
      views: 0
    };
    
    mockJobs.push(newJob);
    
    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: newJob
    });
  } catch (error) {
    console.error('Job creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create job'
    });
  }
});

// Get jobs endpoint
app.get('/api/jobs', (req, res) => {
  res.json({
    success: true,
    data: {
      items: mockJobs,
      pagination: {
        page: 1,
        limit: 10,
        total: mockJobs.length,
        pages: 1
      }
    }
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Quick backend running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Quick backend server running on port ${PORT}`);
});
