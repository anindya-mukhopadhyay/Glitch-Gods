import {
  PrismaClient,
  UserRole,
  EnrollmentStatus,
  AttendanceStatus,
  AssignmentStatus,
  AssignmentSubmissionStatus,
  PerformanceCategory,
  EngagementType,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";

// --- CUSTOM PRNG ---
// Simple Mulberry32 deterministic PRNG
function mulberry32(a: number) {
  return function () {
    var t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let rand = mulberry32(12345); // deterministic seed

function randomInt(min: number, max: number) {
  return Math.floor(rand() * (max - min + 1)) + min;
}

function randomChoice<T>(arr: T[]): T {
  return arr[randomInt(0, arr.length - 1)];
}

function randomId() {
  // Generate a random 25-char string to mimic CUID
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let str = "c";
  for (let i = 0; i < 24; i++) {
    str += chars[Math.floor(rand() * chars.length)];
  }
  return str;
}

// --- DATA LISTS ---
const FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Ayaan", "Krishna",
  "Ishaan", "Shaurya", "Atharv", "Ananya", "Diya", "Saanvi", "Aadya",
  "Priya", "Riya", "Aarohi", "Anushka", "Avni", "Kavya", "Neha",
  "Rohan", "Rahul", "Vikram", "Siddharth", "Manish", "Amit", "Kunal",
  "Pooja", "Sneha", "Kriti", "Aditi", "Shruti", "Swati", "Nidhi",
];
const LAST_NAMES = [
  "Sharma", "Patel", "Singh", "Kumar", "Das", "Kaur", "Gupta", "Ali",
  "Mishra", "Reddy", "Rao", "Jain", "Mehta", "Bose", "Nair", "Iyer",
  "Chopra", "Yadav", "Verma", "Pandey", "Dixit", "Agarwal", "Bhatt",
];

// --- PROFILES ---
export enum BehavioralProfile {
  HEALTHY = "HEALTHY",
  LOW_STABLE = "LOW_STABLE",
  GRADUAL_DECLINE = "GRADUAL_DECLINE",
  SUDDEN_ATTENDANCE_DECLINE = "SUDDEN_ATTENDANCE_DECLINE",
  ASSIGNMENT_PROBLEM = "ASSIGNMENT_PROBLEM",
  MULTI_SIGNAL_DETERIORATION = "MULTI_SIGNAL_DETERIORATION",
  RECOVERY = "RECOVERY",
}

function generateMetricsForProfile(profile: BehavioralProfile, week: number) {
  // week goes from 1 to 12
  let attendance = 90;
  let assignments = 90;
  let engagement = 85;
  let performance = 85;

  const noise = () => randomInt(-4, 4);

  switch (profile) {
    case BehavioralProfile.HEALTHY:
      attendance = 92 + noise();
      assignments = 90 + noise();
      engagement = 85 + noise();
      performance = 88 + noise();
      break;

    case BehavioralProfile.LOW_STABLE:
      attendance = 70 + noise();
      assignments = 65 + noise();
      engagement = 60 + noise();
      performance = 55 + noise();
      break;

    case BehavioralProfile.GRADUAL_DECLINE:
      attendance = 85 - (week * 1.5) + noise();
      assignments = 85 - (week * 2.0) + noise();
      engagement = 80 - (week * 2.5) + noise();
      performance = 82 - (week * 2.0) + noise();
      break;

    case BehavioralProfile.SUDDEN_ATTENDANCE_DECLINE:
      attendance = week > 8 ? 50 + noise() : 90 + noise();
      assignments = 85 + noise();
      engagement = week > 8 ? 60 + noise() : 85 + noise();
      performance = week > 8 ? 75 + noise() : 85 + noise();
      break;

    case BehavioralProfile.ASSIGNMENT_PROBLEM:
      attendance = 88 + noise();
      assignments = week > 6 ? 40 - (week - 6) * 5 + noise() : 90 + noise();
      engagement = 80 + noise();
      performance = week > 6 ? 60 + noise() : 85 + noise();
      break;

    case BehavioralProfile.MULTI_SIGNAL_DETERIORATION:
      attendance = 90 - (week * 3.5) + noise();
      assignments = 90 - (week * 4.0) + noise();
      engagement = 85 - (week * 4.0) + noise();
      performance = 85 - (week * 4.0) + noise();
      break;

    case BehavioralProfile.RECOVERY:
      if (week <= 6) {
        attendance = 60 + noise();
        assignments = 50 + noise();
        engagement = 55 + noise();
        performance = 50 + noise();
      } else {
        const recoveryPace = (week - 6) * 5;
        attendance = Math.min(90, 60 + recoveryPace) + noise();
        assignments = Math.min(85, 50 + recoveryPace) + noise();
        engagement = Math.min(80, 55 + recoveryPace) + noise();
        performance = Math.min(80, 50 + recoveryPace) + noise();
      }
      break;
  }

  return {
    attendance: Math.max(0, Math.min(100, attendance)),
    assignments: Math.max(0, Math.min(100, assignments)),
    engagement: Math.max(0, Math.min(100, engagement)),
    performance: Math.max(0, Math.min(100, performance)),
  };
}

export class DemoDataService {
  public async loadDemoData() {
    // Reset seed to make it completely deterministic on every run
    rand = mulberry32(42);

    const targetStudents = 1200; // within 1000-1500 target
    const totalWeeks = 12;

    // 1. Setup Workspace & Wipe old demo data if exists
    // We will do everything in a massive transaction if possible, 
    // or run wipe first, then insert.
    let workspace = await prisma.workspace.findUnique({
      where: { slug: "demo-institute" },
    });

    if (!workspace) {
      workspace = await prisma.workspace.create({
        data: {
          name: "Demo Institute",
          slug: "demo-institute",
          users: {
            create: {
              email: "admin@demo.invalid",
              displayName: "Demo Admin",
              role: UserRole.ADMIN,
            },
          },
        },
      });
    }

    const wId = workspace.id;

    // Clean up existing demo data inside this workspace
    await prisma.attendance.deleteMany({ where: { workspaceId: wId } });
    await prisma.assignmentSubmission.deleteMany({ where: { workspaceId: wId } });
    await prisma.performance.deleteMany({ where: { workspaceId: wId } });
    await prisma.engagement.deleteMany({ where: { workspaceId: wId } });
    await prisma.assignment.deleteMany({ where: { workspaceId: wId } });
    await prisma.student.deleteMany({ where: { workspaceId: wId } });
    await prisma.department.deleteMany({ where: { workspaceId: wId } });

    // Ensure we have a default admin user to act as creator for assignments
    let adminUser = await prisma.user.findFirst({
      where: { workspaceId: wId, role: UserRole.ADMIN },
    });
    if (!adminUser) {
      adminUser = await prisma.user.create({
        data: {
          workspaceId: wId,
          email: "admin@demo.invalid",
          displayName: "Demo Admin",
          role: UserRole.ADMIN,
        },
      });
    }

    // 2. Create Departments
    const deptDefs = [
      { code: "CSE", name: "Computer Science" },
      { code: "IT", name: "Information Technology" },
      { code: "ECE", name: "Electronics" },
      { code: "ME", name: "Mechanical" },
      { code: "CE", name: "Civil" },
    ];

    const departments = [];
    for (const d of deptDefs) {
      const dept = await prisma.department.create({
        data: {
          workspaceId: wId,
          code: d.code,
          name: d.name,
        },
      });
      departments.push(dept);
    }

    const cseDept = departments.find((d) => d.code === "CSE")!;

    // 3. Prepare generation
    const studentsData: any[] = [];
    const profiles = Object.values(BehavioralProfile);
    
    // Inject Hero Student Ananya Sharma
    const ananyaId = randomId();
    studentsData.push({
      id: ananyaId,
      workspaceId: wId,
      studentNumber: "ST1024",
      givenName: "Ananya",
      familyName: "Sharma",
      enrollmentStatus: EnrollmentStatus.ACTIVE,
      departmentId: cseDept.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Generate remaining students
    for (let i = 1; i < targetStudents; i++) {
      const dept = randomChoice(departments);
      const studentId = randomId();
      studentsData.push({
        id: studentId,
        workspaceId: wId,
        studentNumber: `ST2000${i}`,
        givenName: randomChoice(FIRST_NAMES),
        familyName: randomChoice(LAST_NAMES),
        enrollmentStatus: EnrollmentStatus.ACTIVE,
        departmentId: dept.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    // Bulk insert students
    await prisma.student.createMany({ data: studentsData });

    // 4. Generate Assignments (1 per week per department)
    const assignmentsData: any[] = [];
    for (const dept of departments) {
      for (let week = 1; week <= totalWeeks; week++) {
        const assignmentDate = new Date();
        assignmentDate.setDate(assignmentDate.getDate() - (totalWeeks - week) * 7);
        assignmentsData.push({
          id: randomId(),
          workspaceId: wId,
          departmentId: dept.id,
          createdById: adminUser.id,
          title: `Week ${week} Assessment`,
          status: AssignmentStatus.PUBLISHED,
          dueAt: assignmentDate,
          createdAt: assignmentDate,
          updatedAt: assignmentDate,
        });
      }
    }
    await prisma.assignment.createMany({ data: assignmentsData });

    // 5. Generate Weekly Data for all students
    const attendanceData: any[] = [];
    const submissionData: any[] = [];
    const performanceData: any[] = [];
    const engagementData: any[] = [];

    // Assign a random profile to each student (except Ananya)
    const studentProfiles = new Map<string, BehavioralProfile>();
    for (const s of studentsData) {
      if (s.id !== ananyaId) {
        studentProfiles.set(s.id, randomChoice(profiles));
      }
    }

    const today = new Date();
    
    // We process weeks 1 to 12.
    // For Ananya, we have specific data for the last 4 weeks (Weeks 9-12).
    // Prompt: Week 1 (our week 9), Week 2 (our week 10), Week 3 (our week 11), Week 4 (our week 12).
    const ananyaHistory = {
      9: { attendance: 82, assignments: 90, engagement: 81, performance: 76 },
      10: { attendance: 78, assignments: 80, engagement: 74, performance: 71 },
      11: { attendance: 69, assignments: 60, engagement: 57, performance: 64 },
      12: { attendance: 61, assignments: 45, engagement: 42, performance: 58 },
    };

    for (let week = 1; week <= totalWeeks; week++) {
      const weekDate = new Date(today);
      weekDate.setDate(today.getDate() - (totalWeeks - week) * 7);

      for (const student of studentsData) {
        let metrics;

        if (student.id === ananyaId) {
          if (week >= 9 && week <= 12) {
            metrics = ananyaHistory[week as keyof typeof ananyaHistory];
          } else {
            // Give her a HEALTHY profile for weeks 1-8 before the decline
            metrics = generateMetricsForProfile(BehavioralProfile.HEALTHY, week);
          }
        } else {
          metrics = generateMetricsForProfile(studentProfiles.get(student.id)!, week);
        }

        // --- ATTENDANCE ---
        // 5 days a week. E.g. if metric is 80%, 4 days present, 1 day absent.
        const daysPresent = Math.round((metrics.attendance / 100) * 5);
        for (let day = 0; day < 5; day++) {
          const attDate = new Date(weekDate);
          attDate.setDate(weekDate.getDate() + day);
          attendanceData.push({
            id: randomId(),
            workspaceId: wId,
            studentId: student.id,
            attendanceDate: attDate,
            status: day < daysPresent ? AttendanceStatus.PRESENT : AttendanceStatus.ABSENT,
            createdAt: attDate,
            updatedAt: attDate,
          });
        }

        // --- ENGAGEMENT ---
        engagementData.push({
          id: randomId(),
          workspaceId: wId,
          studentId: student.id,
          type: EngagementType.PLATFORM_ACTIVITY,
          score: Math.round(metrics.engagement),
          observedAt: weekDate,
          createdAt: weekDate,
          updatedAt: weekDate,
        });

        // --- PERFORMANCE ---
        performanceData.push({
          id: randomId(),
          workspaceId: wId,
          studentId: student.id,
          category: PerformanceCategory.ASSESSMENT,
          score: Math.round(metrics.performance),
          maxScore: 100,
          recordedAt: weekDate,
          createdAt: weekDate,
          updatedAt: weekDate,
        });

        // --- ASSIGNMENTS ---
        // Find the assignment for this student's department in this week
        const deptAssignment = assignmentsData.find(
          (a) => a.departmentId === student.departmentId && a.title === `Week ${week} Assessment`
        );

        if (deptAssignment) {
          // If assignment score is high, it's submitted. If extremely low, maybe missing.
          const isMissing = metrics.assignments < 20;
          submissionData.push({
            id: randomId(),
            workspaceId: wId,
            studentId: student.id,
            assignmentId: deptAssignment.id,
            status: isMissing ? AssignmentSubmissionStatus.MISSING : AssignmentSubmissionStatus.SUBMITTED,
            submittedAt: isMissing ? null : weekDate,
            createdAt: weekDate,
            updatedAt: weekDate,
          });
        }
      }
    }

    // Due to the large volume, we chunk the inserts to prevent query size limit errors
    const CHUNK_SIZE = 5000;
    
    async function insertInChunks(model: any, data: any[]) {
      for (let i = 0; i < data.length; i += CHUNK_SIZE) {
        await model.createMany({
          data: data.slice(i, i + CHUNK_SIZE),
        });
      }
    }

    await insertInChunks(prisma.attendance, attendanceData);
    await insertInChunks(prisma.engagement, engagementData);
    await insertInChunks(prisma.performance, performanceData);
    await insertInChunks(prisma.assignmentSubmission, submissionData);

    return {
      success: true,
      students: studentsData.length,
      attendanceRecords: attendanceData.length,
      engagements: engagementData.length,
      performances: performanceData.length,
      submissions: submissionData.length,
    };
  }
}

export const demoDataService = new DemoDataService();
