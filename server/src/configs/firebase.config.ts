import { cert, getApps, initializeApp } from 'firebase-admin/app';

const getFirebaseCredential = () => {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
        return null;
    }

    return cert({
        projectId,
        clientEmail,
        privateKey,
    });
};

export const getFirebaseApp = () => {
    if (getApps().length > 0) {
        return getApps()[0];
    }

    const credential = getFirebaseCredential();
    if (!credential) {
        return null;
    }

    return initializeApp({ credential });
};
