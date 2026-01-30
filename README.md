# 📋 Pastebin Lite

![Pastebin Lite Screenshot](https://img.shields.io/badge/status-active-success)
![Node.js](https://img.shields.io/badge/Node.js-16+-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12+-blue)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

A modern, lightweight pastebin service with expiration and view limits. Built with Node.js, Express, and PostgreSQL.

## ✨ Features

- 🚀 **Quick Paste Creation** - Simple interface for creating pastes
- ⏰ **Auto-expiration** - Set custom TTL for automatic cleanup
- 👁️ **View Limits** - Control maximum view count
- 🌓 **Dark/Light Mode** - Toggle between themes
- 🔒 **Secure** - XSS protection & automatic sanitization
- 📱 **Responsive Design** - Works on all devices
- 🧪 **Test Mode** - Deterministic expiry for testing
- 🏎️ **Fast** - Optimized database queries with indexing

## 🚀 Live Demo

Visit the deployed application: [https://your-app.vercel.app](https://your-app.vercel.app)

## 📸 Screenshots

### Light Mode
![Light Mode Interface](screenshots/light-mode.png)

### Dark Mode
![Dark Mode Interface](screenshots/dark-mode.png)

### Mobile View
![Mobile View](screenshots/mobile-view.png)

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Frontend**: Vanilla HTML/CSS/JavaScript
- **ID Generation**: NanoID
- **Security**: Helmet.js, CORS, rate limiting
- **Deployment**: Vercel + Neon PostgreSQL

## 📁 Project Structure

pastebin-lite/
├── src/
│ ├── controllers/ # Route controllers
│ │ ├── healthController.js
│ │ └── pasteController.js
│ ├── models/ # Database models
│ │ ├── db.js
│ │ └── pasteModel.js
│ ├── middleware/ # Express middleware
│ │ └── validation.js
│ ├── routes/ # Route definitions
│ │ ├── api.js
│ │ └── web.js
│ └── public/ # Static files
│ ├── index.html
│ └── favicon.svg
├── schema.sql # Database schema
├── package.json
├── index.js # Entry point
└── README.md


## 🚀 Quick Start

### Prerequisites
- Node.js 16 or higher
- PostgreSQL 12 or higher
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/pastebin-lite.git
cd pastebin-lite