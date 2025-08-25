import { NextRequest, NextResponse } from 'next/server';

interface Course {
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
  duration: number;
  maxStudents: number;
  prerequisites?: string[];
  description?: string;
}

// Mock database - In production, replace with actual database calls
let courses: Course[] = [
  {
    id: '1',
    courseCode: 'EDU101',
    courseName: 'Foundations of Education',
    credits: 4,
    courseType: 'Core',
    program: ['B.Ed'],
    year: 1,
    semester: 1,
    isTheory: true,
    isPractical: false,
    duration: 60,
    maxStudents: 50,
    prerequisites: [],
    description: 'Introduction to basic educational theories and practices'
  },
  {
    id: '2',
    courseCode: 'PSY102',
    courseName: 'Educational Psychology',
    credits: 4,
    courseType: 'Core',
    program: ['B.Ed'],
    year: 1,
    semester: 1,
    isTheory: true,
    isPractical: false,
    duration: 60,
    maxStudents: 50,
    prerequisites: [],
    description: 'Understanding psychological principles in educational contexts'
  },
  {
    id: '3',
    courseCode: 'MATH201',
    courseName: 'Advanced Mathematics',
    credits: 6,
    courseType: 'Major',
    program: ['FYUP'],
    year: 2,
    semester: 1,
    isTheory: true,
    isPractical: true,
    duration: 90,
    maxStudents: 40,
    prerequisites: ['MATH101'],
    description: 'Advanced topics in mathematics including calculus and algebra'
  },
  {
    id: '4',
    courseCode: 'CS101',
    courseName: 'Introduction to Computer Science',
    credits: 4,
    courseType: 'Minor',
    program: ['FYUP'],
    year: 1,
    semester: 1,
    isTheory: true,
    isPractical: true,
    duration: 75,
    maxStudents: 35,
    prerequisites: [],
    description: 'Basic concepts of computer science and programming'
  },
  {
    id: '5',
    courseCode: 'ENG201',
    courseName: 'Advanced English Literature',
    credits: 5,
    courseType: 'Major',
    program: ['FYUP'],
    year: 2,
    semester: 1,
    isTheory: true,
    isPractical: false,
    duration: 60,
    maxStudents: 45,
    prerequisites: ['ENG101'],
    description: 'Study of major works in English literature'
  }
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const program = searchParams.get('program');
  const year = searchParams.get('year');
  const semester = searchParams.get('semester');
  const courseType = searchParams.get('courseType');

  let filteredCourses = courses;

  if (program) {
    filteredCourses = filteredCourses.filter(course => 
      course.program.includes(program)
    );
  }

  if (year) {
    filteredCourses = filteredCourses.filter(course => 
      course.year === parseInt(year)
    );
  }

  if (semester) {
    filteredCourses = filteredCourses.filter(course => 
      course.semester === parseInt(semester)
    );
  }

  if (courseType) {
    filteredCourses = filteredCourses.filter(course => 
      course.courseType === courseType
    );
  }

  return NextResponse.json({
    courses: filteredCourses,
    total: filteredCourses.length
  });
}

export async function POST(request: NextRequest) {
  try {
    const newCourse: Omit<Course, 'id'> = await request.json();
    
    // Validate required fields
    if (!newCourse.courseCode || !newCourse.courseName || !newCourse.credits) {
      return NextResponse.json(
        { error: 'Missing required fields: courseCode, courseName, or credits' },
        { status: 400 }
      );
    }

    // Check if course code already exists
    const existingCourse = courses.find(c => c.courseCode === newCourse.courseCode);
    if (existingCourse) {
      return NextResponse.json(
        { error: 'Course code already exists' },
        { status: 409 }
      );
    }

    // Create new course
    const course: Course = {
      ...newCourse,
      id: Date.now().toString() // Simple ID generation
    };

    courses.push(course);

    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    console.error('Error creating course:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
