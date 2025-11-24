PC Builder Pro - AI-Powered Custom PC Builder

PC Builder Pro is a full-stack web application designed to simplify the complex process of building a custom PC. It combines a comprehensive database of real-world components with an intelligent compatibility engine and Google's Gemini AI to help users—from beginners to experts—create their dream machines effortlessly.

🚀 Features

🧠 AI Smart Search (Powered by Gemini)

Natural Language Processing: Users can describe their needs in plain English (e.g., "I need a white-themed gaming PC for 4K streaming under ₹2 Lakh").

Automated Selection: The AI analyzes the request, determines the ideal specifications, and automatically selects the best matching components from the database to create a complete build instantly.

🛡️ Intelligent Compatibility Engine

Real-Time Validation: The system runs background checks every time a component is added.

Socket Matching: Prevents CPU and Motherboard mismatches (e.g., Intel LGA1700 vs. AMD AM5).

Power Safety: Calculates total TDP (Thermal Design Power) and alerts users if their chosen Power Supply Unit (PSU) is insufficient.

Memory Checks: Ensures the correct RAM generation (DDR4/DDR5) is selected for the motherboard.

🛠️ Full Custom Builder

Manual Selection: Users can manually browse and select parts from categorized lists (CPU, GPU, RAM, Storage, etc.).

Live Pricing: The "My Build" summary updates the total cost in real-time as components are added or removed.

👤 User Accounts & "My Builds"

Secure Authentication: Complete sign-up and login system using JWT (JSON Web Tokens) and bcrypt for password hashing.

Save & Manage: Logged-in users can save their custom configurations to their profile, view them later on the "My Builds" dashboard, and delete old builds.

📚 Educational Guides

A dedicated section with tutorials and articles to help beginners understand PC components and the building process.

🏗️ Tech Stack

Frontend

HTML5: Semantic structure for all web pages.

Tailwind CSS: Utility-first CSS framework for a responsive, modern, and dark-themed UI.

Vanilla JavaScript: Handles dynamic UI updates, API calls, and client-side interactivity.

Backend

Node.js: JavaScript runtime environment.

Express.js: Web framework for handling API routes and server logic.

MongoDB: NoSQL database for storing user data, component catalogs, and saved builds.

Mongoose: ODM (Object Data Modeling) library for MongoDB interaction.

External APIs & Tools

Google Gemini API: For AI-powered natural language processing and build suggestions.

csv-parser: Used for the initial ETL (Extract, Transform, Load) pipeline to import component data from Kaggle datasets.

⚙️ Setup & Installation

Follow these steps to run the project locally.

1. Prerequisites

Node.js (v14 or higher) installed.

MongoDB installed and running locally (or use a MongoDB Atlas connection string).

2. Clone the Repository

git clone [https://github.com/your-username/pc-builder-pro.git](https://github.com/your-username/pc-builder-pro.git)
cd pc-builder-pro


3. Backend Setup

Navigate to the backend folder and install dependencies:

cd backend
npm install


Create a .env file in the backend directory and add your Gemini API key:

GEMINI_API_KEY=your_actual_api_key_here


Note: You may also need to configure your MongoDB URI in server.js if it differs from the default mongodb://localhost:27017/pcBuilderDB.

4. Import Data (First Run Only)

If your database is empty, you will need to populate it with component data. (Ensure your importData.js script and CSV files are in the correct location).

node importData.js


5. Run the Server

Start the backend server:

node server.js


You should see: Server is running on http://localhost:3000 and Successfully connected to MongoDB.

6. Launch the Application

Open index.html in your web browser. You can do this by double-clicking the file or using a live server extension.

📸 Project Screenshots

Landing Page

The main entry point with navigation and project demo video.

AI Smart Search

The Gemini AI interface processing a natural language request.

Builder Interface

The manual part picker with real-time compatibility checks.

🤝 Acknowledgements

Special thanks to my faculty mentor, Mr. Mudrik Kaushik, for his guidance throughout this project.

Project by: Aditya Kaushik

Roll No: 2410998508

Chitkara University, Rajpura