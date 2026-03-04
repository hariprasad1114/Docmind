# 📄 DocuMind AI

DocuMind AI is a modern, intelligent document management and analysis platform. Built with React, TypeScript, and powered by InsForge, it allows users to effortlessly upload, view, and manage their documents with AI-enhanced capabilities.

## ✨ Features

- **🔐 Secure Authentication**: Robust user login and registration system integrated with InsForge Auth.
- **📊 Intuitive Dashboard**: A sleek overview of all your uploaded documents with quick access to details.
- **📁 Advanced PDF Support**: High-performance PDF rendering using `react-pdf` and `pdfjs-dist`.
- **🚀 Seamless Uploads**: Easy-to-use document upload interface with real-time status updates.
- **🔍 Detailed Analysis**: Deep dive into individual documents with a rich, interactive viewing experience.
- **🎨 Modern UI/UX**: Clean, responsive design built with Tailwind CSS and Lucide icons.

## 🛠️ Tech Stack

- **Frontend**: [React 19](https://reactjs.org/), [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Backend Services**: [InsForge](https://insforge.com/) (Auth, Database, SDK)
- **PDF Rendering**: [React-PDF](https://projects.wojtekmaj.pl/react-pdf/)
- **Icons**: [Lucide React](https://lucide.dev/)

## 🚀 Getting Started

### Prerequisites

- Node.js (Latest LTS recommended)
- npm or yarn

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/hariprasad1114/Docmind.git
   cd Docmind
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up Environment Variables**:
   Create a `.env` file in the root directory and add your InsForge credentials:
   ```env
   VITE_INSFORGE_PROJECT_ID=your_project_id
   VITE_INSFORGE_ANON_KEY=your_anon_key
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Build for production**:
   ```bash
   npm run build
   ```

## 📄 License

This project is private. All rights reserved.
