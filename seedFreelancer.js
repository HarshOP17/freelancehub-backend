const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function seedFreelancer() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/freelancehub');
    console.log('Connected to MongoDB');

    // Create a sample freelancer user
    let freelancer = await User.findOne({ email: 'freelancer@example.com' });
    if (!freelancer) {
      freelancer = new User({
        username: 'freelanceruser',
        email: 'freelancer@example.com',
        password: 'password123',
        role: 'freelancer',
        profile: {
          firstName: 'Priya',
          lastName: 'Sharma',
          bio: 'Experienced full-stack developer with 5+ years of experience in React, Node.js, and Python. Passionate about creating clean, efficient code and delivering high-quality solutions.',
          skills: ['React', 'Node.js', 'Python', 'MongoDB', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Git', 'REST APIs'],
          experience: 'intermediate',
          hourlyRate: 1500,
          availability: 'available',
          languages: ['English', 'Hindi'],
          location: 'Mumbai',
          website: 'https://priyasharma.dev',
          linkedin: 'https://linkedin.com/in/priyasharma',
          github: 'https://github.com/priyasharma',
          education: 'Bachelor of Technology in Computer Science',
          currency: 'INR',
          portfolio: [
            {
              title: 'E-commerce Platform',
              description: 'Built a full-stack e-commerce platform with React and Node.js',
              url: 'https://github.com/priyasharma/ecommerce',
              technologies: ['React', 'Node.js', 'MongoDB', 'Stripe']
            },
            {
              title: 'Task Management App',
              description: 'Developed a task management application with real-time updates',
              url: 'https://github.com/priyasharma/taskmanager',
              technologies: ['React', 'Socket.io', 'Express', 'PostgreSQL']
            }
          ]
        }
      });
      await freelancer.save();
      console.log('Created freelancer user');
      console.log('Login credentials:');
      console.log('Email: freelancer@example.com');
      console.log('Password: password123');
    } else {
      console.log('Freelancer user already exists');
    }

    mongoose.connection.close();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error seeding freelancer:', error);
    process.exit(1);
  }
}

seedFreelancer();
