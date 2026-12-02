const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
const Blog = require('./models/Blog');

dotenv.config();

const seedData = async () => {
  try {
    const isProduction = process.env.NODE_ENV === 'production';
    const mongoUri = process.env.MONGO_URI || (isProduction ? '' : 'mongodb://127.0.0.1:27017/blogsphere');
    if (!mongoUri) {
      throw new Error('MONGO_URI environment variable is required in production');
    }
    console.log('Connecting to MongoDB for seeding...');
    await mongoose.connect(mongoUri);

    // Helper to find or create user safely
    const getOrCreateUser = async (name, email, plainPassword) => {
      let user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        try {
          const salt = await bcrypt.genSalt(10);
          const hashedPassword = await bcrypt.hash(plainPassword, salt);
          user = await User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword
          });
          console.log(`✅ Created User: ${email}`);
        } catch (err) {
          if (err.code === 11000) {
            user = await User.findOne({ email: email.toLowerCase() });
            console.log(`ℹ️ User already exists: ${email}`);
          } else {
            throw err;
          }
        }
      } else {
        console.log(`ℹ️ User already exists: ${email}`);
      }
      return user;
    };

    // 1. Create or Find User A & B
    const userA = await getOrCreateUser('User A', 'usera@test.com', 'Password@123');
    const userB = await getOrCreateUser('User B', 'userb@test.com', 'Password@123');

    // 2. Create Sample Blogs
    const initialBlogs = [
      {
        title: 'Getting Started with MERN Stack',
        content: 'The MERN stack (MongoDB, Express, React, Node) is a powerful combination for building modern, full-stack web applications. In this article, we explore the architectural benefits of decoupling frontend and backend services while enforcing secure JWT authentication and role-based permissions.',
        author: userA._id
      },
      {
        title: 'Introduction to React & Tailwind CSS',
        content: 'React component architecture combined with Tailwind CSS utility classes enables rapid, responsive web interface design. Learn how to create glassmorphism cards, dynamic navigation drawers, and reusable modal components with clean styling.',
        author: userB._id
      },
      {
        title: 'Building REST APIs with Express & Mongoose',
        content: 'Designing production-ready RESTful APIs requires robust validation, proper HTTP status codes, structured error handling middleware, and secure password hashing with bcryptjs. Discover best practices for MongoDB schema modeling.',
        author: userA._id
      }
    ];

    let seededCount = 0;
    for (const blogData of initialBlogs) {
      const existingBlog = await Blog.findOne({ title: blogData.title });
      if (!existingBlog) {
        await Blog.create(blogData);
        console.log(`✅ Seeded Blog: "${blogData.title}"`);
        seededCount++;
      } else {
        console.log(`ℹ️ Blog already exists: "${blogData.title}"`);
      }
    }

    console.log(`\n🎉 Database Seeding Complete! (${seededCount} new blogs created)`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
