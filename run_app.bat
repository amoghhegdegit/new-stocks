@echo off
echo Starting Stock Intelligence App...

echo Starting Backend...
start cmd /k "cd /d %~dp0 && .\venv\Scripts\python -m pip install -r backend\requirements.txt && $env:PYTHONPATH = '%~dp0'; .\venv\Scripts\python backend\main.py"

echo Starting Frontend...
start cmd /k "cd frontend && npm install && npm run dev"

echo App is launching! Access it at http://localhost:5173
echo Ensure Ollama is running with 'ollama serve'
pause
