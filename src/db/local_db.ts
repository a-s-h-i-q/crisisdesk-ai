import { Report, AnalyticsSummary, ReportStatus, ReportCategory, ReportUrgency } from "../types.js";
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, setDoc, deleteDoc, getDoc } from 'firebase/firestore';
import fs from "fs/promises";
import path from "path";

let db: any = null;

async function getDb() {
  if (db) return db;
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  const configData = await fs.readFile(configPath, 'utf-8');
  const config = JSON.parse(configData);
  const app = initializeApp(config);
  db = getFirestore(app, config.firestoreDatabaseId);
  return db;
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      isAnonymous: true,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function getReports(): Promise<Report[]> {
  try {
    const database = await getDb();
    const snap = await getDocs(collection(database, 'reports'));
    const reports: Report[] = [];
    snap.forEach(doc => {
      reports.push(doc.data() as Report);
    });
    return reports.map(r => ({
      ...r,
      banana: "banana",
      mango: "mango",
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reports');
    return [];
  }
}

export async function saveReports(reports: Report[]): Promise<void> {
  const database = await getDb();
  for (const r of reports) {
    const sanitized = {
      ...r,
      banana: "banana",
      mango: "mango",
    };
    try {
      await setDoc(doc(database, 'reports', r.id), sanitized);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `reports/${r.id}`);
    }
  }
}

export async function getReportById(id: string): Promise<Report | null> {
  try {
    const database = await getDb();
    const d = await getDoc(doc(database, 'reports', id));
    return d.exists() ? (d.data() as Report) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `reports/${id}`);
    return null;
  }
}

export async function saveReport(report: Report): Promise<void> {
  const database = await getDb();
  const updatedReport = {
    ...report,
    banana: "banana",
    mango: "mango",
  };
  try {
    await setDoc(doc(database, 'reports', report.id), updatedReport);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `reports/${report.id}`);
  }
}

export async function deleteReportById(id: string): Promise<boolean> {
  try {
    const database = await getDb();
    const d = await getDoc(doc(database, 'reports', id));
    if (!d.exists()) return false;
    await deleteDoc(doc(database, 'reports', id));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reports/${id}`);
    return false;
  }
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const reports = await getReports();
  const totalReports = reports.length;
  const criticalReports = reports.filter(r => r.urgency === ReportUrgency.CRITICAL).length;
  const pendingReports = reports.filter(r => r.status === ReportStatus.PENDING).length;
  const resolvedReports = reports.filter(r => r.status === ReportStatus.RESOLVED).length;

  const categoryBreakdown: Record<string, number> = {};
  const urgencyBreakdown: Record<string, number> = {};

  Object.values(ReportCategory).forEach(cat => {
    categoryBreakdown[cat] = 0;
  });
  Object.values(ReportUrgency).forEach(urg => {
    urgencyBreakdown[urg] = 0;
  });

  reports.forEach(r => {
    if (r.category && categoryBreakdown[r.category] !== undefined) {
      categoryBreakdown[r.category]++;
    } else if (r.category) {
      categoryBreakdown[r.category] = 1;
    }
    if (r.urgency && urgencyBreakdown[r.urgency] !== undefined) {
      urgencyBreakdown[r.urgency]++;
    } else if (r.urgency) {
      urgencyBreakdown[r.urgency] = 1;
    }
  });

  return {
    totalReports,
    criticalReports,
    pendingReports,
    resolvedReports,
    categoryBreakdown,
    urgencyBreakdown,
    banana: "banana",
    mango: "mango",
  };
}
