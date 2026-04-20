const mongoose = require('mongoose');
const User = require('./models/User');
const Job = require('./models/Job');
require('dotenv').config();

// Sample jobs in Indian Rupees
const sampleJobs = [
  {
    title: 'E-commerce Website Development',
    description: 'Looking for an experienced React developer to build a modern e-commerce platform with payment gateway integration, user authentication, and admin dashboard. The project requires responsive design and SEO optimization.',
    category: 'web-development',
    skills: ['React', 'Node.js', 'MongoDB', 'Stripe API', 'Tailwind CSS'],
    budget: {
      type: 'fixed',
      min: 50000,
      max: 80000,
      currency: 'INR'
    },
    duration: '1-3-months',
    experience: 'intermediate',
    location: 'remote'
  },
  {
    title: 'Mobile App UI/UX Design',
    description: 'Need a talented UI/UX designer to create modern and intuitive designs for a fitness tracking mobile application. Should have experience with mobile design patterns and user research.',
    category: 'ui-ux-design',
    skills: ['Figma', 'Adobe XD', 'Mobile Design', 'User Research', 'Prototyping'],
    budget: {
      type: 'fixed',
      min: 25000,
      max: 40000,
      currency: 'INR'
    },
    duration: '1-3-months',
    experience: 'intermediate',
    location: 'remote'
  },
  {
    title: 'Content Writing for Tech Blog',
    description: 'Seeking experienced content writers to create high-quality technical articles for our programming blog. Topics include JavaScript, React, Node.js, and web development best practices.',
    category: 'content-writing',
    skills: ['Technical Writing', 'JavaScript', 'React', 'SEO', 'English'],
    budget: {
      type: 'hourly',
      min: 500,
      max: 1000,
      currency: 'INR'
    },
    duration: 'more-than-6-months',
    experience: 'intermediate',
    location: 'remote'
  },
  {
    title: 'Python Data Analysis Project',
    description: 'Looking for a Python developer to analyze large datasets and create visualizations for a business intelligence project. Experience with pandas, matplotlib, and data cleaning required.',
    category: 'web-development',
    skills: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Data Analysis'],
    budget: {
      type: 'fixed',
      min: 35000,
      max: 60000,
      currency: 'INR'
    },
    duration: '1-3-months',
    experience: 'expert',
    location: 'hybrid'
  },
  {
    title: 'WordPress Website Development',
    description: 'Need a WordPress developer to create a professional business website with custom theme development, plugin integration, and e-commerce functionality using WooCommerce.',
    category: 'web-development',
    skills: ['WordPress', 'PHP', 'WooCommerce', 'MySQL', 'CSS'],
    budget: {
      type: 'fixed',
      min: 20000,
      max: 35000,
      currency: 'INR'
    },
    duration: '1-3-months',
    experience: 'intermediate',
    location: 'remote'
  },
  {
    title: 'Social Media Marketing Campaign',
    description: 'Looking for a digital marketing specialist to create and manage social media campaigns for a new product launch. Must have experience with Facebook, Instagram, and LinkedIn advertising.',
    category: 'digital-marketing',
    skills: ['Social Media Marketing', 'Facebook Ads', 'Instagram', 'Content Strategy', 'Analytics'],
    budget: {
      type: 'hourly',
      min: 800,
      max: 1500,
      currency: 'INR'
    },
    duration: '3-6-months',
    experience: 'intermediate',
    location: 'remote'
  },
  {
    title: 'Video Editing for YouTube Channel',
    description: 'Seeking a skilled video editor to create engaging content for a tech YouTube channel. Must have experience with Adobe Premiere Pro, After Effects, and motion graphics.',
    category: 'video-editing',
    skills: ['Adobe Premiere Pro', 'After Effects', 'Video Editing', 'Motion Graphics', 'YouTube'],
    budget: {
      type: 'hourly',
      min: 600,
      max: 1200,
      currency: 'INR'
    },
    duration: 'more-than-6-months',
    experience: 'intermediate',
    location: 'remote'
  },
  {
    title: 'Data Entry and Virtual Assistant',
    description: 'Need a reliable virtual assistant for data entry, email management, and administrative tasks. Must be detail-oriented and have good communication skills.',
    category: 'data-entry',
    skills: ['Data Entry', 'Microsoft Office', 'Email Management', 'Administrative Tasks', 'Communication'],
    budget: {
      type: 'hourly',
      min: 300,
      max: 600,
      currency: 'INR'
    },
    duration: 'more-than-6-months',
    experience: 'entry',
    location: 'remote'
  },
  {
    title: 'Logo and Brand Identity Design',
    description: 'Looking for a creative graphic designer to develop a complete brand identity including logo, color palette, and brand guidelines for a new startup.',
    category: 'graphic-design',
    skills: ['Adobe Illustrator', 'Photoshop', 'Brand Design', 'Logo Design', 'Creative Direction'],
    budget: {
      type: 'fixed',
      min: 15000,
      max: 30000,
      currency: 'INR'
    },
    duration: 'less-than-1-month',
    experience: 'intermediate',
    location: 'remote'
  },
  {
    title: 'Hindi to English Translation',
    description: 'Need experienced translators to convert technical documents from Hindi to English. Must have excellent command of both languages and experience with technical terminology.',
    category: 'translation',
    skills: ['Hindi', 'English', 'Translation', 'Technical Writing', 'Documentation'],
    budget: {
      type: 'hourly',
      min: 400,
      max: 800,
      currency: 'INR'
    },
    duration: '1-3-months',
    experience: 'intermediate',
    location: 'remote'
  }
];

async function seedJobs() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/freelancehub');
    console.log('Connected to MongoDB');

    // Find or create a client user
    let client = await User.findOne({ email: 'client@example.com' });
    if (!client) {
      client = new User({
        username: 'clientuser',
        email: 'client@example.com',
        password: 'password123',
        role: 'client',
        profile: {
          firstName: 'John',
          lastName: 'Doe',
          bio: 'Experienced business owner looking for talented freelancers'
        }
      });
      await client.save();
      console.log('Created client user');
    }

    // Clear existing jobs
    await Job.deleteMany({});
    console.log('Cleared existing jobs');

    // Create sample jobs
    const createdJobs = [];
    for (const jobData of sampleJobs) {
      const job = new Job({
        ...jobData,
        client: client._id,
        status: 'open'
      });
      await job.save();
      createdJobs.push(job);
    }

    console.log(`Successfully created ${createdJobs.length} sample jobs in INR`);
    console.log('Jobs created:');
    createdJobs.forEach((job, index) => {
      console.log(`${index + 1}. ${job.title} - ${job.budget.currency} ${job.budget.min}-${job.budget.max}`);
    });

    mongoose.connection.close();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error seeding jobs:', error);
    process.exit(1);
  }
}

seedJobs();
