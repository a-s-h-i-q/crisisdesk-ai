import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({
  projectId: "angular-continuum-p2gpt"
});
const db = getFirestore("ai-studio-crisisdeskai-2a0dd9c5-bbe3-4441-a583-c4d766934b06");
db.collection('test').limit(1).get().then(() => console.log('Admin SDK works!')).catch(e => console.error('Admin SDK error:', e));
