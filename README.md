# Singaporean Floating Bridge (Browser Edition)

A production-ready, SPA implementation of Singaporean Floating Bridge featuring "The Wash" evaluator, strict Bidding logic, and the "Broken Trump" rule. 

## 1. Firebase Setup (For Online Multiplayer)
To enable the "Host/Join Online Game" feature, you must configure a Firebase Realtime Database.

1. Go to the [Firebase Console](https://console.firebase.google.com/) and click **Add Project**. Name it "Floating-Bridge".
2. On the left dashboard, click **Build > Realtime Database**, then **Create Database**.
3. Start in **Test Mode** (this allows read/write access without auth for testing).
4. Go to Project Settings (the gear icon top-left) > **General**. 
5. Scroll down to "Your apps" and click the **Web icon (`</>`)** to register your web app.
6. Firebase will generate a `firebaseConfig` object that looks like this:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "floating-bridge-xyz.firebaseapp.com",
     databaseURL: "[https://floating-bridge-xyz-default-rtdb.firebaseio.com](https://floating-bridge-xyz-default-rtdb.firebaseio.com)",
     projectId: "floating-bridge-xyz",
     // ...
   };
