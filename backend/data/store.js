// Dummy in-memory data store (no database)
const users = [
  { id: 1, name: "Alice", email: "alice@example.com", password: "password123", role: "admin" },
  { id: 2, name: "Bob",   email: "bob@example.com",   password: "password123", role: "user"  },
];

const products = [
  { id: 1, name: "Laptop",     price: 999,  category: "Electronics" },
  { id: 2, name: "Headphones", price: 149,  category: "Electronics" },
  { id: 3, name: "Desk Chair", price: 299,  category: "Furniture"   },
];

// Kisaan Mazdoor Setu data
const jobs = [];
const laborers = [];

module.exports = { users, products, jobs, laborers };
