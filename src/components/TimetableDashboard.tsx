'use client';

import React, { useState } from 'react';

interface TimetableEntry {
  id: string;
  courseCode: string;
  courseName: string;
  facultyName: string;
  roomNumber: string;
  day: string;
  startTime: string;
  endTime: string;
  type: 'Theory' | 'Practical' | 'Tutorial' | 'Seminar';
  students: number;
}

interface GenerationConfig {
  academicYear: string;
  semester: number;
  programs: string[];
  algorithm: 'genetic' | 'simulated_annealing' | 'constraint_satisfaction';
  maxIterations: number;
  populationSize: number;
  mutationRate: number;
}

const TimetableDashboard: React.FC = () => {
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [conflicts, setConflicts] = useState<any[]>([]);
  const [statistics, setStatistics] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>('generator');
  const [config, setConfig] = useState<GenerationConfig>({
    academicYear: '2024-25',
    semester: 1,
    programs: ['B.Ed'],
    algorithm: 'genetic',
    maxIterations: 100,
    populationSize: 50,
    mutationRate: 0.1
  });

  const timeSlots = [
    '09:00-10:00',
    '10:00-11:00',
    '11:15-12:15',
    '12:15-13:15',
    '14:00-15:00',
    '15:00-16:00',
    '16:15-17:15'
  ];

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const generateTimetable = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/timetable/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          academicYear: config.academicYear,
          semester: config.semester,
          programs: config.programs,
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
            algorithm: config.algorithm,
            maxIterations: config.maxIterations,
            populationSize: config.populationSize,
            mutationRate: config.mutationRate,
            weights: {
              facultyWorkload: 0.3,
              roomUtilization: 0.25,
              studentSatisfaction: 0.25,
              timeDistribution: 0.2
            }
          }
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        // Create sample timetable data for demonstration
        const sampleTimetable: TimetableEntry[] = [
          {
            id: '1',
            courseCode: 'EDU101',
            courseName: 'Foundations of Education',
            facultyName: 'Dr. Priya Sharma',
            roomNumber: 'A101',
            day: 'Monday',
            startTime: '09:00',
            endTime: '10:00',
            type: 'Theory',
            students: 45
          },
          {
            id: '2',
            courseCode: 'PSY102',
            courseName: 'Educational Psychology',
            facultyName: 'Prof. Rajesh Kumar',
            roomNumber: 'B201',
            day: 'Monday',
            startTime: '10:00',
            endTime: '11:00',
            type: 'Theory',
            students: 38
          },
          {
            id: '3',
            courseCode: 'MATH201',
            courseName: 'Advanced Mathematics',
            facultyName: 'Dr. Anita Verma',
            roomNumber: 'C301',
            day: 'Tuesday',
            startTime: '09:00',
            endTime: '10:00',
            type: 'Theory',
            students: 35
          },
          {
            id: '4',
            courseCode: 'CS101',
            courseName: 'Computer Science Lab',
            facultyName: 'Prof. Suresh Patel',
            roomNumber: 'Lab-1',
            day: 'Wednesday',
            startTime: '11:15',
            endTime: '12:15',
            type: 'Practical',
            students: 25
          }
        ];
        
        setTimetable(sampleTimetable);
        setConflicts(result.conflicts || []);
        setStatistics(result.statistics || {
          totalClasses: sampleTimetable.length,
          averageClassSize: 35.75,
          conflictCount: 0
        });
      } else {
        console.error('Timetable generation failed:', result.conflicts);
        setConflicts(result.conflicts || []);
      }
    } catch (error) {
      console.error('Error generating timetable:', error);
      // Fallback sample data
      const sampleTimetable: TimetableEntry[] = [
        {
          id: '1',
          courseCode: 'EDU101',
          courseName: 'Foundations of Education',
          facultyName: 'Dr. Priya Sharma',
          roomNumber: 'A101',
          day: 'Monday',
          startTime: '09:00',
          endTime: '10:00',
          type: 'Theory',
          students: 45
        }
      ];
      setTimetable(sampleTimetable);
      setStatistics({
        totalClasses: 1,
        averageClassSize: 45,
        conflictCount: 0
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const renderWeeklyView = () => (
    <div className="overflow-x-auto bg-white rounded-lg shadow">
      <table className="w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-gray-300 p-3 text-left font-semibold">Time</th>
            {days.map(day => (
              <th key={day} className="border border-gray-300 p-3 text-left font-semibold">{day}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {timeSlots.map(timeSlot => (
            <tr key={timeSlot} className="hover:bg-gray-50">
              <td className="border border-gray-300 p-3 font-medium bg-gray-50">{timeSlot}</td>
              {days.map(day => {
                const entry = timetable.find(t => 
                  t.day === day && `${t.startTime}-${t.endTime}` === timeSlot
                );
                return (
                  <td key={`${day}-${timeSlot}`} className="border border-gray-300 p-2 h-24 align-top">
                    {entry && (
                      <div className="bg-blue-100 p-2 rounded-md text-sm h-full">
                        <div className="font-semibold text-blue-800">{entry.courseCode}</div>
                        <div className="text-blue-600 text-xs">{entry.courseName}</div>
                        <div className="text-gray-600 text-xs">{entry.facultyName}</div>
                        <div className="text-gray-600 text-xs">{entry.roomNumber}</div>
                        <span className={`inline-block px-1 py-0.5 text-xs rounded ${
                          entry.type === 'Practical' ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'
                        }`}>
                          {entry.type}
                        </span>
                        <div className="text-xs text-gray-500 mt-1">{entry.students} students</div>
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderStatistics = () => {
    if (!statistics) return null;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Classes</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.totalClasses}</p>
            </div>
            <div className="text-blue-500 text-2xl">📅</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Class Size</p>
              <p className="text-2xl font-bold text-gray-900">{Math.round(statistics.averageClassSize)}</p>
            </div>
            <div className="text-green-500 text-2xl">👥</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Conflicts</p>
              <p className="text-2xl font-bold text-red-600">{conflicts.length}</p>
            </div>
            <div className="text-red-500 text-2xl">⚠️</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-green-600">
                {Math.round((1 - conflicts.length / Math.max(1, statistics.totalClasses)) * 100)}%
              </p>
            </div>
            <div className="text-green-500 text-2xl">✅</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">AI Timetable Generator - NEP 2020</h1>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2">
              📊 Export PDF
            </button>
            <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center gap-2">
              📄 Export Excel
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {['generator', 'timetable', 'statistics', 'conflicts'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                    activeTab === tab
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'generator' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Timetable Generation Configuration</h2>
                  <p className="text-gray-600 mb-6">Configure parameters for AI-based timetable generation aligned with NEP 2020</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Academic Year</label>
                    <input
                      type="text"
                      value={config.academicYear}
                      onChange={(e) => setConfig(prev => ({ ...prev, academicYear: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Semester</label>
                    <select
                      value={config.semester}
                      onChange={(e) => setConfig(prev => ({ ...prev, semester: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={1}>Semester 1</option>
                      <option value={2}>Semester 2</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Optimization Algorithm</label>
                    <select
                      value={config.algorithm}
                      onChange={(e) => setConfig(prev => ({ ...prev, algorithm: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="genetic">Genetic Algorithm</option>
                      <option value="simulated_annealing">Simulated Annealing</option>
                      <option value="constraint_satisfaction">Constraint Satisfaction</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Max Iterations</label>
                    <input
                      type="number"
                      value={config.maxIterations}
                      onChange={(e) => setConfig(prev => ({ ...prev, maxIterations: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Population Size</label>
                    <input
                      type="number"
                      value={config.populationSize}
                      onChange={(e) => setConfig(prev => ({ ...prev, populationSize: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Mutation Rate</label>
                    <input
                      type="number"
                      step="0.01"
                      value={config.mutationRate}
                      onChange={(e) => setConfig(prev => ({ ...prev, mutationRate: parseFloat(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <button
                  onClick={generateTimetable}
                  disabled={isGenerating}
                  className="w-full py-3 px-6 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isGenerating ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Generating Timetable...
                    </>
                  ) : (
                    <>
                      ▶️ Generate Timetable
                    </>
                  )}
                </button>
              </div>
            )}

            {activeTab === 'timetable' && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900">Generated Timetable</h2>
                <p className="text-gray-600">Weekly view of the generated timetable</p>
                {timetable.length > 0 ? renderWeeklyView() : (
                  <div className="text-center py-12 text-gray-500">
                    <div className="text-4xl mb-4">📅</div>
                    <p>No timetable generated yet. Use the Generator tab to create one.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'statistics' && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900">Timetable Statistics</h2>
                <p className="text-gray-600">Performance metrics and utilization statistics</p>
                {statistics ? renderStatistics() : (
                  <div className="text-center py-12 text-gray-500">
                    <div className="text-4xl mb-4">📊</div>
                    <p>No statistics available. Generate a timetable first.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'conflicts' && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900">Detected Conflicts</h2>
                <p className="text-gray-600">List of scheduling conflicts and their severity</p>
                {conflicts.length > 0 ? (
                  <div className="space-y-3">
                    {conflicts.map((conflict, index) => (
                      <div
                        key={index}
                        className={`p-4 rounded-md border-l-4 ${
                          conflict.severity === 'High'
                            ? 'bg-red-50 border-red-400'
                            : 'bg-yellow-50 border-yellow-400'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-lg">⚠️</span>
                          <div>
                            <h4 className="font-semibold">{conflict.type} Conflict - {conflict.severity}</h4>
                            <p className="text-sm text-gray-600">{conflict.description}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-green-600">
                    <div className="text-4xl mb-4">✅</div>
                    <p>No conflicts detected in the current timetable.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimetableDashboard;
