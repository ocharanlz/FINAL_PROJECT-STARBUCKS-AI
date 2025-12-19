Starbucks AI Chat - Coffee Assistant
A local AI chatbot project with a Python backend and a web frontend. Users can chat with the AI, save chat history, and manage conversations.

Folder Structure

PYTHON-PROJECT/
├── backend/
│   ├── server.py
│   ├── requirements.txt
│   └── venv/
├── frontend/
│   ├── index.html
│   ├── script.js
│   ├── style.css
│   └── images/
├── Modelfile
└── README.md

Quick Start (Clickable Tutorial Style)
1. Download: ⬇️ Click the repository Code → Download ZIP or use the link below.
2. Backend: 🖥️ Create and activate a virtual environment, install requirements, run Uvicorn.
3. Frontend: 🌐 Serve the frontend folder with a simple HTTP server.
4. Chat: 💬 Open the frontend in your browser, select a model and start chatting.
GitHub Repo — Download ZIP

Complete Step-by-Step Setup
Step 0: Download the Project
Go to the GitHub repository:




Click Code → Download ZIP.

Extract the ZIP file anywhere on your computer, e.g., C:\Users\Lezil Orgasa\Desktop\Final_Project-Starbucks-AI.

# TO run the backend and frontend
# first to run the venv u need
Python 3.13+ apk

it can download in microsoft store


# Modelfile to create new ai with limit
cd C:\Users\Lezil Orgasa\Desktop\Final_Project-Starbucks-AI

ollama list 

ollama create Starbucks_Assistant -f Modelfile

# To Switch in backend
type on terminal cmd: cd backend
cd C:\Users\Lezil Orgasa\Desktop\Final_Project-Starbucks-AI\backend

# Removing the existing venv
# 1. Deactivate current venv (if activated)
deactivate

# 2. Delete the venv folder
cd C:\Users\Lezil Orgasa\Desktop\Final_Project-Starbucks-AI\backend
rmdir /s venv

# When prompted "Are you sure (Y/N)?", type Y and press Enter

# 3. Create a fresh virtual environment
python -m venv venv

# 4. Activate the new venv
venv\Scripts\activate

# 5. Upgrade pip (recommended)
python -m pip install --upgrade pip

# 6. Install all dependencies
pip install fastapi uvicorn httpx pydantic

# 7. Start your server
uvicorn server:app --reload --port 3000

# The requirements.txt install and uninstall it if have error
# Make sure venv is activated
venv\Scripts\activate

output: (venv) C:\Users\Lezil Orgasa\Desktop\Final_Project-Starbucks-AI\backend>

# Install all packages from requirements.txt
pip install -r requirements.txt

# Uninstall all packages listed in requirements.txt
pip uninstall -r requirements.txt -y

# To Switch in backend
type on terminal cmd: cd backend

output: cd C:\Users\Lezil Orgasa\Desktop\Final_Project-Starbucks-AI\backend

# Create the venv name
python -m venv venv

# Activate it THE BACKEND VENV
venv\Scripts\activate

# Install packages backend
type on terminal cmd: pip install -r requirements.txt

# Run server IN BACKEND
type on terminal cmd: uvicorn server:app --reload --port 3000

# Switch in to the frontend
type on terminal cmd: cd frontend

output:cd C:\Users\Lezil Orgasa\Desktop\Final_Project-Starbucks-AI\frontend

# Run server IN FRONTEND
type on terminal cmd: python -m http.server 8000

# WHEN ALL IS BEEN WORKING
Using the Chatbot
Open your browser and go to http://localhost:8000.

Check the connection status in the top bar:

Connected → backend is running
Not connected → check backend terminal
Select a model from the dropdown and start chatting.

History Chat dropdown:

Load → previously saved conversations
Remove → deletes selected chat history
New Chat → clears current conversation and saves it to history

Tips & Notes
Backend must always run before opening the frontend.
Chat history is saved in browser localStorage (not backend).
Use Ctrl+C in terminal to stop backend or frontend server.
To add new AI models, place your model file in the Modelfile folder and select it in the frontend dropdown.

Thank You!!!
