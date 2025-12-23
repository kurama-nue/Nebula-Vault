# Nebula Vault 🌌

**Nebula Vault** is a quirky, sci-fi themed dashboard that allows users to manage three parallel universes: **Artifacts**, **Creatures**, and **Logs**. 

Built with **React** and **Firebase Realtime Database**, it features a "living" UI that reacts instantly to data changes across the multiverse.

![Nebula Vault UI](https://via.placeholder.com/800x400?text=Nebula+Vault+Dashboard+Preview)

## ✨ Features

*   **Three Parallel Universes**: Switch instantly between Artifacts, Creatures, and Logs tabs.
*   **Real-time Synchronization**: New items appear immediately across all connected clients using Firebase Realtime Database listeners.
*   **Temporal Freeze Protocol**: 
    *   **Time Flowing**: Updates happen instantly.
    *   **Temporal Freeze**: Incoming updates are buffered in stasis. Toggle to flush them all at once.
*   **Persistent State**: Remembers your page, scroll position, and freeze mode even after a refresh (powered by `localStorage`).
*   **Universe Activity Pulse**: A visual indicator that glows when new data arrives from the ether.
*   **Offline Capability**: Queue writes while offline; they sync automatically when the connection is re-established.
*   **Sci-Fi Aesthetic**: Custom scrollbars, neon glows, and a terminal-like font experience.

## 🛠️ Tech Stack

*   **Frontend**: React (Vite), Tailwind CSS, Lucide React (Icons)
*   **Backend**: Firebase Realtime Database
*   **State Management**: React Hooks (`useState`, `useEffect`, `useRef`) + LocalStorage

## 🚀 Getting Started

### Prerequisites

*   Node.js installed.
*   A Firebase project set up with **Realtime Database** enabled.

### Installation

1.  **Clone the repository** (or navigate to the project folder):
    ```bash
    cd NEBULAVAULT
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Firebase**:
    *   Create a file named `src/firebase.js` (or edit the existing one).
    *   Add your Firebase configuration object:
    ```javascript
    // src/firebase.js
    import { initializeApp } from "firebase/app";
    import { getDatabase } from "firebase/database";

    const firebaseConfig = {
      apiKey: "YOUR_API_KEY",
      authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
      databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
      projectId: "YOUR_PROJECT_ID",
      storageBucket: "YOUR_PROJECT_ID.appspot.com",
      messagingSenderId: "YOUR_SENDER_ID",
      appId: "YOUR_APP_ID"
    };

    const app = initializeApp(firebaseConfig);
    export const db = getDatabase(app);
    export default app;
    ```

4.  **Run the development server**:
    ```bash
    npm run dev
    ```

5.  **Open the portal**:
    Visit `http://localhost:5173` in your browser.

## 🎮 How to Use

1.  **Inject Data**: Use the input field at the top of a tab to add a new entity to that universe.
2.  **Observe**: Open the app in two different browser windows. Add an item in one and watch it appear instantly in the other.
3.  **Freeze Time**: Click the **"Time Flowing"** button to switch to **"Temporal Freeze"**.
    *   Add items from another window.
    *   Notice the "Updates buffered in stasis" warning.
    *   Unfreeze to see them all flood in at once.

## 📄 License

This project is for educational purposes.
