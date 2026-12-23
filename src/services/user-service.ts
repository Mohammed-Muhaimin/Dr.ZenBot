'use server';

import { db } from '@/lib/firebase/config';
import {
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  query,
  getDocs,
  orderBy,
  Timestamp,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import type { SymptomAnalyzerInput, SymptomAnalyzerOutput } from '@/ai/types/symptom-analyzer.types';

export interface UserProfile {
  uid: string;
  email: string;
  medicalHistory?: string;
  createdAt: Timestamp;
}

export interface SymptomHistoryEntry extends SymptomAnalyzerOutput {
  symptoms: string;
  medicalHistoryAtTimeOfAnalysis?: string;
  timestamp: Timestamp;
  userId: string;
  id?: string;
}

function requireDb() {
  if (!db) {
    throw new Error('Firebase Firestore is not configured.');
  }
  return db;
}

export async function createUserProfile(
  uid: string,
  data: { email: string; medicalHistory?: string }
): Promise<void> {
  const firestore = requireDb();
  const userDocRef = doc(firestore, 'users', uid);
  await setDoc(userDocRef, {
    uid,
    email: data.email,
    medicalHistory: data.medicalHistory || '',
    createdAt: serverTimestamp(),
  });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const firestore = requireDb();
  const userDocRef = doc(firestore, 'users', uid);
  const docSnap = await getDoc(userDocRef);
  return docSnap.exists() ? (docSnap.data() as UserProfile) : null;
}

export async function saveSymptomAnalysis(
  userId: string,
  symptomInput: SymptomAnalyzerInput,
  analysisOutput: SymptomAnalyzerOutput
): Promise<string> {
  const firestore = requireDb();
  const historyCollectionRef = collection(firestore, 'users', userId, 'symptomHistory');
  const docRef = await addDoc(historyCollectionRef, {
    userId,
    symptoms: symptomInput.symptoms,
    medicalHistoryAtTimeOfAnalysis: symptomInput.medicalHistory,
    urgencyLevel: analysisOutput.urgencyLevel,
    urgencySummary: analysisOutput.urgencySummary,
    potentialConditions: analysisOutput.potentialConditions,
    recommendations: analysisOutput.recommendations,
    timestamp: serverTimestamp(),
  });
  return docRef.id;
}

export async function getUserSymptomHistory(userId: string): Promise<SymptomHistoryEntry[]> {
  const firestore = requireDb();
  const historyCollectionRef = collection(firestore, 'users', userId, 'symptomHistory');
  const q = query(historyCollectionRef, orderBy('timestamp', 'desc'));
  const querySnapshot = await getDocs(q);

  const history: SymptomHistoryEntry[] = [];
  querySnapshot.forEach((entry) => {
    history.push({ id: entry.id, ...entry.data() } as SymptomHistoryEntry);
  });
  return history;
}

export async function deleteUserSymptomHistory(userId: string): Promise<void> {
  const firestore = requireDb();
  const historyCollectionRef = collection(firestore, 'users', userId, 'symptomHistory');
  const querySnapshot = await getDocs(historyCollectionRef);
  if (querySnapshot.empty) return;

  const batch = writeBatch(firestore);
  querySnapshot.forEach((entry) => {
    batch.delete(entry.ref);
  });
  await batch.commit();
}
