// Database schema for NEP 2020 Timetable Generation System

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  program: 'FYUP' | 'B.Ed' | 'M.Ed' | 'ITEP';
  year: number;
  semester: number;
  majorSubject: string;
  minorSubject?: string;
  enrolledCourses: CourseEnrollment[];
  totalCredits: number;
  preferences?: StudentPreferences;
}

export interface Course {
  id: string;
  courseCode: string;
  courseName: string;
  credits: number;
  courseType: 'Major' | 'Minor' | 'Skill-Based' | 'Ability Enhancement' | 'Value-Added' | 'Core';
  program: string[];
  year: number;
  semester: number;
  isTheory: boolean;
  isPractical: boolean;
  duration: number; // in hours
  maxStudents: number;
  prerequisites?: string[];
  description?: string;
}

export interface Faculty {
  id: string;
  name: string;
  employeeId: string;
  department: string;
  designation: string;
  expertise: string[];
  maxWorkload: number; // hours per week
  currentWorkload: number;
  availability: FacultyAvailability[];
  qualifications: string[];
  experience: number;
}

export interface Room {
  id: string;
  roomNumber: string;
  roomType: 'Classroom' | 'Laboratory' | 'Auditorium' | 'Seminar Hall' | 'Computer Lab' | 'Teaching Practice Room';
  capacity: number;
  equipment: string[];
  building: string;
  floor: number;
  isAvailable: boolean;
  restrictions?: string[];
}

export interface TimeSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string; // HH:MM format
  endTime: string;
  duration: number; // in minutes
  period: number;
  isBreak?: boolean;
}

export interface TimetableEntry {
  id: string;
  courseId: string;
  facultyId: string;
  roomId: string;
  timeSlotId: string;
  students: string[]; // student IDs
  semester: string;
  academicYear: string;
  batchGroup?: string;
  type: 'Theory' | 'Practical' | 'Tutorial' | 'Seminar';
  notes?: string;
}

export interface CourseEnrollment {
  studentId: string;
  courseId: string;
  enrollmentType: 'Major' | 'Minor' | 'Elective' | 'Mandatory';
  academicYear: string;
  semester: number;
  grade?: string;
  status: 'Active' | 'Completed' | 'Dropped';
}

export interface FacultyAvailability {
  day: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  notes?: string;
}

export interface StudentPreferences {
  preferredTimeSlots?: string[];
  avoidTimeSlots?: string[];
  preferredFaculty?: string[];
  notes?: string;
}

export interface TimetableConstraints {
  maxConsecutiveHours: number;
  minBreakDuration: number;
  maxDailyHours: number;
  avoidBackToBackPracticals: boolean;
  facultyRestrictionsEnabled: boolean;
  roomOptimizationEnabled: boolean;
  studentPreferencesWeight: number; // 0-1
}

export interface OptimizationParameters {
  algorithm: 'genetic' | 'simulated_annealing' | 'constraint_satisfaction';
  maxIterations: number;
  populationSize?: number; // for genetic algorithm
  mutationRate?: number; // for genetic algorithm
  coolingRate?: number; // for simulated annealing
  weights: {
    facultyWorkload: number;
    roomUtilization: number;
    studentSatisfaction: number;
    timeDistribution: number;
  };
}

export interface TimetableGenerationRequest {
  academicYear: string;
  semester: number;
  programs: string[];
  constraints: TimetableConstraints;
  optimizationParams: OptimizationParameters;
  regenerateExisting?: boolean;
}

export interface TimetableGenerationResult {
  success: boolean;
  timetable: TimetableEntry[];
  conflicts: Conflict[];
  statistics: TimetableStatistics;
  optimizationScore: number;
  generationTime: number; // in milliseconds
  warnings?: string[];
}

export interface Conflict {
  type: 'Faculty' | 'Room' | 'Student' | 'Course';
  description: string;
  severity: 'High' | 'Medium' | 'Low';
  affectedEntries: string[]; // timetable entry IDs
  suggestions?: string[];
}

export interface TimetableStatistics {
  totalClasses: number;
  facultyUtilization: { [facultyId: string]: number };
  roomUtilization: { [roomId: string]: number };
  averageClassSize: number;
  peakHours: TimeSlot[];
  distributionByDay: { [day: string]: number };
  unscheduledCourses: string[];
}

// Academic Calendar related interfaces
export interface AcademicCalendar {
  id: string;
  academicYear: string;
  startDate: Date;
  endDate: Date;
  semesters: SemesterInfo[];
  holidays: Holiday[];
  examPeriods: ExamPeriod[];
  teachingPracticePeriods?: TeachingPracticePeriod[];
}

export interface SemesterInfo {
  semester: number;
  startDate: Date;
  endDate: Date;
  teachingWeeks: number;
  examWeeks: number;
  type: 'Odd' | 'Even' | 'Summer';
}

export interface Holiday {
  date: Date;
  name: string;
  type: 'National' | 'Regional' | 'Institutional';
}

export interface ExamPeriod {
  startDate: Date;
  endDate: Date;
  type: 'Mid-term' | 'End-term' | 'Practical' | 'Viva';
}

export interface TeachingPracticePeriod {
  startDate: Date;
  endDate: Date;
  schools: string[];
  supervisors: string[];
  batches: string[];
}

// NEP 2020 specific structures
export interface NEPCurriculum {
  programCode: string;
  programName: string;
  duration: number; // in years
  totalCredits: number;
  structure: {
    majorCredits: number;
    minorCredits: number;
    skillBasedCredits: number;
    abilityEnhancementCredits: number;
    valueAddedCredits: number;
    researchProjectCredits?: number;
    internshipCredits?: number;
  };
  flexibilityOptions: FlexibilityOption[];
}

export interface FlexibilityOption {
  type: 'Multi-disciplinary' | 'Exit-Entry' | 'Credit Transfer' | 'Skill Certification';
  description: string;
  eligibilityCriteria: string[];
  creditRequirements: number;
}
