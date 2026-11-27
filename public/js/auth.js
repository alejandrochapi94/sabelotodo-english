import {firebaseConfig,allowProduction} from './account-config.js';
let auth, sdk, app;
export const getFirebaseApp=()=>app;
export const verifyEmail=()=>sdk.sendEmailVerification(auth.currentUser);
export async function initAuth(callback){
  if(!firebaseConfig)return false;
  if(firebaseConfig.projectId==='alejandro-chapi-portal'&&!allowProduction)throw new Error('Producción deshabilitada en esta versión de pruebas.');
  const appSdk=await import('https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js');
  sdk=await import('https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js');
  app=appSdk.initializeApp(firebaseConfig,'sabelotodo-english');
  auth=sdk.getAuth(app);
  await sdk.setPersistence(auth,sdk.browserLocalPersistence);
  await new Promise((resolve,reject)=>{let first=true;sdk.onAuthStateChanged(auth,u=>{callback(u);if(first){first=false;resolve()}},reject)});
  return true;
}
export const register=(email,password)=>sdk.createUserWithEmailAndPassword(auth,email,password);
export const login=(email,password)=>sdk.signInWithEmailAndPassword(auth,email,password);
export const logout=()=>sdk.signOut(auth);
export const reset=email=>sdk.sendPasswordResetEmail(auth,email);
