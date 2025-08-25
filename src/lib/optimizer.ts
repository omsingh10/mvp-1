import { 
  TimetableEntry, 
  Course, 
  Faculty, 
  Room, 
  TimeSlot, 
  Student,
  TimetableConstraints,
  OptimizationParameters,
  Conflict,
  TimetableStatistics
} from '../types';

export class TimetableOptimizer {
  private courses: Course[];
  private faculty: Faculty[];
  private rooms: Room[];
  private timeSlots: TimeSlot[];
  private students: Student[];
  private constraints: TimetableConstraints;

  constructor(
    courses: Course[],
    faculty: Faculty[],
    rooms: Room[],
    timeSlots: TimeSlot[],
    students: Student[],
    constraints: TimetableConstraints
  ) {
    this.courses = courses;
    this.faculty = faculty;
    this.rooms = rooms;
    this.timeSlots = timeSlots;
    this.students = students;
    this.constraints = constraints;
  }

  /**
   * Main optimization function using Genetic Algorithm
   */
  async optimizeWithGeneticAlgorithm(params: OptimizationParameters): Promise<TimetableEntry[]> {
    const populationSize = params.populationSize || 50;
    const maxGenerations = params.maxIterations;
    const mutationRate = params.mutationRate || 0.1;

    // Initialize population
    let population = this.initializePopulation(populationSize);
    
    for (let generation = 0; generation < maxGenerations; generation++) {
      // Evaluate fitness for each individual
      const fitnessScores = population.map(individual => this.calculateFitness(individual, params.weights));
      
      // Selection
      const parents = this.tournamentSelection(population, fitnessScores);
      
      // Crossover
      const offspring = this.crossover(parents);
      
      // Mutation
      this.mutate(offspring, mutationRate);
      
      // Replacement
      population = this.selectSurvivors(population, offspring, fitnessScores);
      
      // Check convergence
      if (generation % 10 === 0) {
        const bestFitness = Math.max(...fitnessScores);
        console.log(`Generation ${generation}: Best fitness = ${bestFitness}`);
        
        if (bestFitness > 0.95) { // Good enough solution
          break;
        }
      }
    }

    // Return best solution
    const finalFitnessScores = population.map(individual => this.calculateFitness(individual, params.weights));
    const bestIndex = finalFitnessScores.indexOf(Math.max(...finalFitnessScores));
    return population[bestIndex];
  }

  /**
   * Constraint Satisfaction Problem solver
   */
  async optimizeWithCSP(): Promise<TimetableEntry[]> {
    const assignments: TimetableEntry[] = [];
    const domains = this.generateDomains();
    
    // Arc consistency preprocessing
    this.enforceArcConsistency(domains);
    
    // Backtracking search with constraint propagation
    if (this.backtrackSearch(assignments, domains, 0)) {
      return assignments;
    }
    
    throw new Error('No solution found with current constraints');
  }

  /**
   * Simulated Annealing optimization
   */
  async optimizeWithSimulatedAnnealing(params: OptimizationParameters): Promise<TimetableEntry[]> {
    let currentSolution = this.generateRandomSolution();
    let currentCost = this.calculateCost(currentSolution, params.weights);
    let bestSolution = [...currentSolution];
    let bestCost = currentCost;
    
    let temperature = 1000;
    const coolingRate = params.coolingRate || 0.95;
    const minTemperature = 0.1;
    
    while (temperature > minTemperature) {
      for (let i = 0; i < 100; i++) {
        const newSolution = this.generateNeighborSolution(currentSolution);
        const newCost = this.calculateCost(newSolution, params.weights);
        
        if (this.acceptSolution(currentCost, newCost, temperature)) {
          currentSolution = newSolution;
          currentCost = newCost;
          
          if (newCost < bestCost) {
            bestSolution = [...newSolution];
            bestCost = newCost;
          }
        }
      }
      temperature *= coolingRate;
    }
    
    return bestSolution;
  }

  /**
   * Initialize random population for genetic algorithm
   */
  private initializePopulation(size: number): TimetableEntry[][] {
    const population: TimetableEntry[][] = [];
    
    for (let i = 0; i < size; i++) {
      population.push(this.generateRandomSolution());
    }
    
    return population;
  }

  /**
   * Generate a random valid timetable solution
   */
  private generateRandomSolution(): TimetableEntry[] {
    const solution: TimetableEntry[] = [];
    const usedSlots = new Set<string>();
    
    for (const course of this.courses) {
      const availableFaculty = this.faculty.filter(f => 
        f.expertise.some(exp => course.courseName.toLowerCase().includes(exp.toLowerCase()))
      );
      
      if (availableFaculty.length === 0) continue;
      
      const faculty = availableFaculty[Math.floor(Math.random() * availableFaculty.length)];
      const availableRooms = this.rooms.filter(r => this.isRoomSuitable(r, course));
      
      if (availableRooms.length === 0) continue;
      
      const room = availableRooms[Math.floor(Math.random() * availableRooms.length)];
      const availableTimeSlots = this.timeSlots.filter(ts => 
        !usedSlots.has(`${faculty.id}-${ts.id}`) && 
        !usedSlots.has(`${room.id}-${ts.id}`)
      );
      
      if (availableTimeSlots.length === 0) continue;
      
      const timeSlot = availableTimeSlots[Math.floor(Math.random() * availableTimeSlots.length)];
      
      const entry: TimetableEntry = {
        id: `${course.id}-${faculty.id}-${room.id}-${timeSlot.id}`,
        courseId: course.id,
        facultyId: faculty.id,
        roomId: room.id,
        timeSlotId: timeSlot.id,
        students: this.getEnrolledStudents(course.id),
        semester: `${course.year}-${course.semester}`,
        academicYear: '2024-25',
        type: course.isTheory ? 'Theory' : 'Practical'
      };
      
      solution.push(entry);
      usedSlots.add(`${faculty.id}-${timeSlot.id}`);
      usedSlots.add(`${room.id}-${timeSlot.id}`);
    }
    
    return solution;
  }

  /**
   * Calculate fitness score for a timetable solution
   */
  private calculateFitness(solution: TimetableEntry[], weights: any): number {
    const conflicts = this.detectConflicts(solution);
    const hardConflicts = conflicts.filter(c => c.severity === 'High').length;
    const softConflicts = conflicts.filter(c => c.severity === 'Medium' || c.severity === 'Low').length;
    
    // Base fitness (penalty for conflicts)
    let fitness = 1.0 - (hardConflicts * 0.1 + softConflicts * 0.02);
    
    // Faculty workload distribution
    const facultyWorkloadScore = this.calculateFacultyWorkloadScore(solution);
    fitness += weights.facultyWorkload * facultyWorkloadScore * 0.2;
    
    // Room utilization
    const roomUtilizationScore = this.calculateRoomUtilizationScore(solution);
    fitness += weights.roomUtilization * roomUtilizationScore * 0.2;
    
    // Student satisfaction (based on preferences)
    const studentSatisfactionScore = this.calculateStudentSatisfactionScore(solution);
    fitness += weights.studentSatisfaction * studentSatisfactionScore * 0.2;
    
    // Time distribution
    const timeDistributionScore = this.calculateTimeDistributionScore(solution);
    fitness += weights.timeDistribution * timeDistributionScore * 0.2;
    
    return Math.max(0, Math.min(1, fitness));
  }

  /**
   * Calculate cost for simulated annealing (lower is better)
   */
  private calculateCost(solution: TimetableEntry[], weights: any): number {
    return 1.0 - this.calculateFitness(solution, weights);
  }

  /**
   * Detect conflicts in the timetable
   */
  detectConflicts(solution: TimetableEntry[]): Conflict[] {
    const conflicts: Conflict[] = [];
    
    // Faculty conflicts
    const facultySchedule = new Map<string, Set<string>>();
    
    // Room conflicts
    const roomSchedule = new Map<string, Set<string>>();
    
    // Student conflicts
    const studentSchedule = new Map<string, Set<string>>();
    
    for (const entry of solution) {
      const timeKey = `${entry.timeSlotId}`;
      
      // Check faculty conflicts
      if (!facultySchedule.has(entry.facultyId)) {
        facultySchedule.set(entry.facultyId, new Set());
      }
      if (facultySchedule.get(entry.facultyId)!.has(timeKey)) {
        conflicts.push({
          type: 'Faculty',
          description: `Faculty ${entry.facultyId} has multiple classes at the same time`,
          severity: 'High',
          affectedEntries: [entry.id]
        });
      }
      facultySchedule.get(entry.facultyId)!.add(timeKey);
      
      // Check room conflicts
      if (!roomSchedule.has(entry.roomId)) {
        roomSchedule.set(entry.roomId, new Set());
      }
      if (roomSchedule.get(entry.roomId)!.has(timeKey)) {
        conflicts.push({
          type: 'Room',
          description: `Room ${entry.roomId} is double-booked`,
          severity: 'High',
          affectedEntries: [entry.id]
        });
      }
      roomSchedule.get(entry.roomId)!.add(timeKey);
      
      // Check student conflicts
      for (const studentId of entry.students) {
        if (!studentSchedule.has(studentId)) {
          studentSchedule.set(studentId, new Set());
        }
        if (studentSchedule.get(studentId)!.has(timeKey)) {
          conflicts.push({
            type: 'Student',
            description: `Student ${studentId} has multiple classes at the same time`,
            severity: 'High',
            affectedEntries: [entry.id]
          });
        }
        studentSchedule.get(studentId)!.add(timeKey);
      }
    }
    
    return conflicts;
  }

  /**
   * Generate timetable statistics
   */
  generateStatistics(solution: TimetableEntry[]): TimetableStatistics {
    const facultyUtilization: { [key: string]: number } = {};
    const roomUtilization: { [key: string]: number } = {};
    const distributionByDay: { [key: string]: number } = {};
    
    // Calculate utilization rates
    for (const entry of solution) {
      facultyUtilization[entry.facultyId] = (facultyUtilization[entry.facultyId] || 0) + 1;
      roomUtilization[entry.roomId] = (roomUtilization[entry.roomId] || 0) + 1;
      
      const timeSlot = this.timeSlots.find(ts => ts.id === entry.timeSlotId);
      if (timeSlot) {
        distributionByDay[timeSlot.day] = (distributionByDay[timeSlot.day] || 0) + 1;
      }
    }
    
    // Convert to percentages
    const totalSlots = this.timeSlots.length;
    Object.keys(facultyUtilization).forEach(key => {
      facultyUtilization[key] = (facultyUtilization[key] / totalSlots) * 100;
    });
    Object.keys(roomUtilization).forEach(key => {
      roomUtilization[key] = (roomUtilization[key] / totalSlots) * 100;
    });
    
    return {
      totalClasses: solution.length,
      facultyUtilization,
      roomUtilization,
      averageClassSize: this.calculateAverageClassSize(solution),
      peakHours: this.findPeakHours(solution),
      distributionByDay,
      unscheduledCourses: this.findUnscheduledCourses(solution)
    };
  }

  // Helper methods
  private isRoomSuitable(room: Room, course: Course): boolean {
    if (course.isPractical && room.roomType === 'Classroom') return false;
    if (course.isTheory && room.roomType === 'Laboratory') return false;
    return room.capacity >= course.maxStudents;
  }

  private getEnrolledStudents(courseId: string): string[] {
    return this.students
      .filter(s => s.enrolledCourses.some(ec => ec.courseId === courseId))
      .map(s => s.id);
  }

  private calculateFacultyWorkloadScore(solution: TimetableEntry[]): number {
    // Implementation for faculty workload scoring
    return 0.8; // Placeholder
  }

  private calculateRoomUtilizationScore(solution: TimetableEntry[]): number {
    // Implementation for room utilization scoring
    return 0.7; // Placeholder
  }

  private calculateStudentSatisfactionScore(solution: TimetableEntry[]): number {
    // Implementation for student satisfaction scoring
    return 0.6; // Placeholder
  }

  private calculateTimeDistributionScore(solution: TimetableEntry[]): number {
    // Implementation for time distribution scoring
    return 0.75; // Placeholder
  }

  private tournamentSelection(population: TimetableEntry[][], fitnessScores: number[]): TimetableEntry[][] {
    // Tournament selection implementation
    return population.slice(0, Math.floor(population.length / 2));
  }

  private crossover(parents: TimetableEntry[][]): TimetableEntry[][] {
    // Crossover implementation
    return parents;
  }

  private mutate(offspring: TimetableEntry[][], rate: number): void {
    // Mutation implementation
  }

  private selectSurvivors(population: TimetableEntry[][], offspring: TimetableEntry[][], fitnessScores: number[]): TimetableEntry[][] {
    // Survivor selection implementation
    return population;
  }

  private generateDomains(): Map<string, any[]> {
    // Generate domains for CSP
    return new Map();
  }

  private enforceArcConsistency(domains: Map<string, any[]>): void {
    // Arc consistency implementation
  }

  private backtrackSearch(assignments: TimetableEntry[], domains: Map<string, any[]>, depth: number): boolean {
    // Backtracking search implementation
    return false;
  }

  private generateNeighborSolution(solution: TimetableEntry[]): TimetableEntry[] {
    // Generate neighbor solution for simulated annealing
    return [...solution];
  }

  private acceptSolution(currentCost: number, newCost: number, temperature: number): boolean {
    if (newCost < currentCost) return true;
    const probability = Math.exp(-(newCost - currentCost) / temperature);
    return Math.random() < probability;
  }

  private calculateAverageClassSize(solution: TimetableEntry[]): number {
    if (solution.length === 0) return 0;
    const totalStudents = solution.reduce((sum, entry) => sum + entry.students.length, 0);
    return totalStudents / solution.length;
  }

  private findPeakHours(solution: TimetableEntry[]): TimeSlot[] {
    const hourCounts = new Map<string, number>();
    
    for (const entry of solution) {
      const timeSlot = this.timeSlots.find(ts => ts.id === entry.timeSlotId);
      if (timeSlot) {
        const key = `${timeSlot.day}-${timeSlot.startTime}`;
        hourCounts.set(key, (hourCounts.get(key) || 0) + 1);
      }
    }
    
    const maxCount = Math.max(...Array.from(hourCounts.values()));
    const peakHours: TimeSlot[] = [];
    
    for (const [key, count] of hourCounts.entries()) {
      if (count === maxCount) {
        const [day, time] = key.split('-');
        const timeSlot = this.timeSlots.find(ts => ts.day === day && ts.startTime === time);
        if (timeSlot) peakHours.push(timeSlot);
      }
    }
    
    return peakHours;
  }

  private findUnscheduledCourses(solution: TimetableEntry[]): string[] {
    const scheduledCourses = new Set(solution.map(entry => entry.courseId));
    return this.courses
      .filter(course => !scheduledCourses.has(course.id))
      .map(course => course.id);
  }
}
