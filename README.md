# AI-Based Timetable Generation System

A comprehensive web-based timetable generation system aligned with NEP 2020 guidelines for multidisciplinary education structures.

## Features

### 🎯 NEP 2020 Compliance
- Support for multidisciplinary course structures
- Flexible credit system integration
- Multiple program types (B.Ed, M.Ed, FYUP, ITEP)
- Theory and practical session management

### 🤖 AI-Powered Optimization
- Advanced constraint satisfaction algorithms
- Genetic algorithm optimization
- Simulated annealing for conflict resolution
- Intelligent resource allocation

### 📊 Comprehensive Dashboard
- Interactive timetable generation
- Real-time conflict detection
- Statistical analysis and reporting
- Multi-program support

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation & Running

1. Install dependencies
```bash
npm install
```

2. Start the development server
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:3000`

## System Architecture

```
├── src/
│   ├── types/index.ts          # NEP 2020 data models
│   ├── lib/optimizer.ts        # AI optimization algorithms
│   ├── components/             # React UI components
│   │   └── TimetableDashboard.tsx
│   └── app/
│       ├── api/                # Backend API routes
│       │   ├── courses/
│       │   └── timetable/
│       └── page.tsx           # Main application page
```

## Educational Programs Supported

- **B.Ed**: Bachelor of Education (2-year program)
- **M.Ed**: Master of Education (Advanced research)
- **FYUP**: Four Year Undergraduate Programme (Multidisciplinary)
- **ITEP**: Integrated Teacher Education Programme (4-year integrated)

## Current Status

✅ **Completed Features:**
- Project scaffolding with Next.js 15.5.0
- NEP 2020 compliant data models
- AI optimization algorithm structure
- API endpoints for courses and timetable generation
- Interactive dashboard with tabbed interface
- Mock data for testing and demonstration

⚠️ **In Progress:**
- Advanced AI optimizer integration
- Database connectivity
- Enhanced UI components

## Technical Stack

- **Framework**: Next.js 15.5.0 with TypeScript
- **Styling**: Tailwind CSS
- **Architecture**: RESTful API with React frontend
- **Algorithms**: Genetic Algorithm, Simulated Annealing, CSP

---

**Built with ❤️ for the future of education in India**
