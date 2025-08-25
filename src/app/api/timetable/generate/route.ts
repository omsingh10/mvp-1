import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request
    if (!body.academicYear || !body.semester || !body.programs) {
      return NextResponse.json(
        { error: 'Missing required fields: academicYear, semester, or programs' },
        { status: 400 }
      );
    }

    const startTime = Date.now();

    // Mock timetable generation for demonstration
    const mockTimetable = [
      {
        id: '1',
        courseId: 'EDU101',
        facultyId: 'FAC001',
        roomId: 'ROOM001',
        timeSlotId: 'TIME001',
        students: ['STU001', 'STU002', 'STU003'],
        semester: `${body.semester}`,
        academicYear: body.academicYear,
        type: 'Theory'
      },
      {
        id: '2',
        courseId: 'PSY102',
        facultyId: 'FAC002',
        roomId: 'ROOM002',
        timeSlotId: 'TIME002',
        students: ['STU001', 'STU004', 'STU005'],
        semester: `${body.semester}`,
        academicYear: body.academicYear,
        type: 'Theory'
      }
    ];

    // Mock conflicts (empty for demo)
    const conflicts: any[] = [];
    
    // Mock statistics
    const statistics = {
      totalClasses: mockTimetable.length,
      facultyUtilization: {
        'FAC001': 25,
        'FAC002': 30
      },
      roomUtilization: {
        'ROOM001': 20,
        'ROOM002': 25
      },
      averageClassSize: 35,
      peakHours: [],
      distributionByDay: {
        'Monday': 1,
        'Tuesday': 1,
        'Wednesday': 0,
        'Thursday': 0,
        'Friday': 0
      },
      unscheduledCourses: []
    };
    
    const generationTime = Date.now() - startTime;
    const optimizationScore = 0.95; // High score for demo

    const result = {
      success: true,
      timetable: mockTimetable,
      conflicts,
      statistics,
      optimizationScore,
      generationTime,
      warnings: []
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Timetable generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error during timetable generation' },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Return sample configuration for testing
  return NextResponse.json({
    sampleRequest: {
      academicYear: '2024-25',
      semester: 1,
      programs: ['B.Ed', 'FYUP'],
      constraints: {
        maxConsecutiveHours: 3,
        minBreakDuration: 15,
        maxDailyHours: 8,
        avoidBackToBackPracticals: true,
        facultyRestrictionsEnabled: true,
        roomOptimizationEnabled: true,
        studentPreferencesWeight: 0.3
      },
      optimizationParams: {
        algorithm: 'genetic',
        maxIterations: 100,
        populationSize: 50,
        mutationRate: 0.1,
        weights: {
          facultyWorkload: 0.3,
          roomUtilization: 0.25,
          studentSatisfaction: 0.25,
          timeDistribution: 0.2
        }
      }
    },
    availableAlgorithms: ['genetic', 'simulated_annealing', 'constraint_satisfaction'],
    supportedPrograms: ['FYUP', 'B.Ed', 'M.Ed', 'ITEP']
  });
}
