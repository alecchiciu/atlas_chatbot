# Atlas CNB Customer Support Chatbot

## Overview

This is a customer support chatbot web application for the Atlas CNB team designed to provide a ChatGPT-like interface. The application features a sidebar with conversation management, a main chat panel with streaming replies, file upload capabilities, voice recording, and user authentication. The backend architecture proxies all AI/automation requests to n8n via a single webhook endpoint, making it a lightweight frontend-focused solution.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with Vite (or Next.js in SPA mode) and TypeScript
- **Styling**: Tailwind CSS with CSS variables for theming support
- **State Management**: Zustand for global state management with localStorage for data persistence
- **Component Structure**: Modular design with sidebar, main chat panel, login page, and settings components

### Backend Architecture
- **Hosting**: Node.js web server on Replit serving static build files via Express
- **AI Processing**: All AI and automation logic is externalized to n8n workflows
- **API Design**: Single webhook endpoint pattern for all backend communication
- **Data Flow**: Frontend → n8n webhook → AI processing → streaming response back to frontend

### Authentication System
- **Type**: Simple client-side authentication storing user name and email
- **Storage**: localStorage for session persistence
- **Security Model**: Minimal authentication suitable for internal team use

### File Handling
- **Upload Method**: HTML5 file input with fetch API for multipart POST requests
- **Audio Recording**: MediaRecorder API capturing audio in `audio/webm` format
- **Processing**: Files sent directly to n8n webhook for server-side processing

### User Interface Design
- **Layout**: ChatGPT-inspired interface with collapsible sidebar and main chat area
- **Responsive Design**: Mobile-first approach with drawer-style sidebar on smaller screens
- **Theme System**: CSS custom properties for dynamic theming based on provided brand colors
- **Interaction Patterns**: Keyboard shortcuts, context menus, and quick action buttons

### Data Management
- **Conversations**: Stored locally with metadata (title, timestamp, messages)
- **State Persistence**: Automatic saving of chat history and user preferences
- **Data Operations**: CRUD operations for conversation management (rename, duplicate, archive, delete)

## External Dependencies

### Core Framework Dependencies
- **React**: Frontend framework for component-based UI development
- **Vite/Next.js**: Build tooling and development server
- **TypeScript**: Static typing for enhanced development experience
- **Tailwind CSS**: Utility-first CSS framework for styling

### State and Storage
- **Zustand**: Lightweight state management library
- **localStorage**: Browser-native storage for data persistence

### Communication and Media
- **n8n Webhook**: External automation platform handling all AI processing
- **MediaRecorder API**: Native browser API for audio recording
- **Fetch API**: Native browser API for HTTP requests

### Environment Configuration
- **N8N_WEBHOOK_URL**: Webhook endpoint for AI processing
- **APP_NAME**: Application branding ("Atlas CNB Chat")
- **TEAM_NAME**: Team identification ("Atlas CNB")

### Development and Hosting
- **Express.js**: Static file serving for production deployment
- **Replit**: Cloud hosting platform and development environment
- **Node.js**: Runtime environment for server operations