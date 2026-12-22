# ⚽ FootballVision-AI
### Intelligent Football Analytics Powered by Computer Vision

<p align="center">
  <strong>Detect. Track. Analyze. Understand the Game.</strong>
</p>

<p align="center">
  An AI-powered football analytics platform designed to transform match videos into structured player-tracking data, visual insights, and meaningful match statistics.
</p>

<p align="center">
  <a href="https://github.com/ASWINJ1710/FootballVision-AI">GitHub Repository</a> ·
  <a href="#features">Features</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#roadmap">Roadmap</a>
</p>

---

## 📌 Overview

**FootballVision-AI** is a computer vision-based football match analysis platform that uses deep learning and video processing techniques to understand football matches.

The platform is designed to analyze uploaded football footage, identify important objects on the pitch, track players across video frames, maintain player identities, and generate visual and statistical insights.

Instead of manually reviewing every frame of a football match, FootballVision-AI aims to automate the process using computer vision, object detection, multi-object tracking, and intelligent analytics.

The project combines a modern web interface with a Python-based computer vision backend to create an integrated football analysis environment.

## 🎯 Project Objectives

- Automate football player detection and tracking.
- Maintain unique identities for tracked players.
- Identify Team A and Team B.
- Distinguish goalkeepers and referees.
- Detect and track the football.
- Analyze player movement and positioning.
- Generate annotated match videos.
- Convert visual match information into structured analytics.
- Provide an interactive dashboard for match analysis.

## ✨ Features

### 1. Player Detection

Detect football players from uploaded match videos using deep-learning-based object detection.

Planned detection categories:

| Class | Description |
|---|---|
| Team A | Players belonging to Team A |
| Team B | Players belonging to Team B |
| Goalkeeper A | Team A goalkeeper |
| Goalkeeper B | Team B goalkeeper |
| Referee | Match referee |
| Ball | Football |

The final six-class detector depends on completion and validation of ball annotations and model training.

### 2. Player Tracking and Identity Management

Track detected players across consecutive video frames.

Key capabilities:

- Persistent player identities.
- Unique player ID assignment.
- Track lifecycle management.
- Player movement history.
- Temporary occlusion handling.
- Re-identification support where implemented and validated.
- Consistent team identity across tracked frames.

Example identity format:

```text
PLAYER-001
PLAYER-002
PLAYER-003

GOALKEEPER-001
REFEREE-001

BALL-001
```

### 3. Team Identification

Identify players according to their team classification.

- Team A identification.
- Team B identification.
- Team-specific player tracking.
- Consistent team colors in visualizations.
- Team-level analytics.

### 4. Football Detection and Tracking

Detect the football and record its movement through the match.

Planned analytical capabilities:

- Ball position tracking.
- Ball trajectory visualization.
- Ball movement history.
- Timestamp-based tracking records.
- Ball speed estimation when calibration supports it.

### 5. Pitch Analysis

Use computer vision and segmentation techniques to identify the football pitch.

Potential applications:

- Pitch boundary detection.
- Pitch region segmentation.
- Player position mapping.
- On-pitch and off-pitch filtering.
- Spatial analysis.

### 6. Player Analytics

Transform tracking information into player-level insights.

Planned metrics include:

- Player movement paths.
- Position heatmaps.
- Distance covered.
- Average movement speed.
- Maximum movement speed.
- Time on pitch.
- Player activity summaries.

Real-world distance and speed calculations require appropriate pitch calibration.

### 7. Match Analytics

Combine player, team, and ball information to provide a match-level overview.

- Player tracking summaries.
- Team-level comparisons.
- Player activity statistics.
- Spatial visualizations.
- Match analysis reports.

### 8. Annotated Match Video

Generate an annotated output video containing visual tracking information.

The intended visualization includes:

- Player identification markers.
- Unique player IDs.
- Team-specific colors.
- Goalkeeper and referee markers.
- Ball tracking markers.
- Optional ball trajectory.
- Optional pitch visualization.

The visual design prioritizes readable IDs and minimal screen clutter rather than displaying unnecessary confidence scores.

---

## 🏗️ Architecture

FootballVision-AI follows a modular full-stack architecture.

```text
                 FOOTBALLVISION-AI
                         |
             React + TypeScript UI
                         |
                  REST API Layer
                         |
                Django Backend
                         |
          ---------------------------
          |            |            |
       Matches      Analysis     Tracking
          |            |            |
          ---------------------------
                         |
               Computer Vision Engine
                         |
          ---------------------------
          |            |            |
       YOLO         Tracking      OpenCV
     Detection      Engine       Processing
          |            |            |
          ---------------------------
                         |
               Analytics Engine
                         |
          ---------------------------
          |            |            |
        Player        Team          Ball
       Analytics    Analytics     Analytics
                         |
                 Database + Media
                         |
              Annotated Match Video
```

### Backend Components

| Component | Responsibility |
|---|---|
| Django | Backend application framework |
| Django REST Framework | API development |
| Analysis | Computer vision analysis |
| Detection | Object detection services |
| Tracking | Player tracking and identity management |
| Matches | Match and video management |
| OpenCV | Video processing |
| PyTorch / Ultralytics | Deep learning model inference |
| NumPy | Numerical operations |

### Frontend Components

| Technology | Responsibility |
|---|---|
| React | User interface |
| TypeScript | Type-safe development |
| Vite | Development and build tooling |
| Tailwind CSS | Interface styling |
| Framer Motion | UI animations |
| Lucide Icons | Interface icons |
| Recharts | Analytics visualizations |

---

## 🛠️ Technology Stack

**Programming Languages**

- Python
- TypeScript
- JavaScript

**Computer Vision and Machine Learning**

- YOLO
- PyTorch
- OpenCV
- NumPy
- Object Detection
- Image Segmentation
- Multi-Object Tracking
- Re-Identification

**Backend**

- Django
- Django REST Framework
- REST APIs

**Frontend**

- React
- Vite
- Tailwind CSS
- Framer Motion
- Recharts

**Development Tools**

- Visual Studio Code
- Google Colab
- Git
- GitHub
- Google Antigravity

---

## 📁 Project Structure

```text
FootballVision-AI/
│
├── backend/
│   ├── config/
│   │
│   ├── analysis/
│   │   ├── migrations/
│   │   ├── cv_engine.py
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   └── urls.py
│   │
│   ├── detection/
│   │   └── services/
│   │       ├── pitch_filter.py
│   │       └── yolo26_detector.py
│   │
│   ├── matches/
│   │   ├── migrations/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── video_utils.py
│   │   └── views.py
│   │
│   ├── tracking/
│   │
│   └── manage.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
│
├── requirements/
│
├── .gitignore
├── README.md
└── ...
```

*The structure above highlights the main project components. Additional files and modules may be present in the repository.*

---

## 💻 Installation

### Prerequisites

Install the following:

- Python 3.11 or a compatible project-supported version.
- Node.js and npm.
- Git.
- Visual Studio Code or another code editor.
- NVIDIA GPU and compatible CUDA environment (optional, for GPU acceleration).

### 1. Clone the Repository

```powershell
git clone https://github.com/ASWINJ1710/FootballVision-AI.git

cd FootballVision-AI
```

### 2. Set Up Python Environment

```powershell
python -m venv .venv

.\.venv\Scripts\Activate.ps1
```

### 3. Install Backend Dependencies

Inspect the available dependency files:

```powershell
Get-ChildItem .\requirements -Recurse
```

Install the appropriate backend requirements file:

```powershell
python -m pip install -r .\requirements\<backend-requirements-file>.txt
```

Use the actual dependency filename present in the repository.

### 4. Configure the Backend

Navigate to the backend:

```powershell
cd backend
```

Configure the environment variables using the project's environment template, if provided.

Apply database migrations:

```powershell
python manage.py migrate
```

Start the Django development server:

```powershell
python manage.py runserver
```

Backend development server:

```text
http://127.0.0.1:8000/
```

### 5. Set Up the Frontend

Open another terminal:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

Open the local URL displayed by Vite in the terminal.

> Follow the actual environment configuration and scripts defined in the repository. The commands above assume a standard Django and Vite development setup.

---

## 🧠 Machine Learning Models

FootballVision-AI is designed to support custom-trained computer vision models.

The intended model components are:

| Model | Purpose |
|---|---|
| Player Detection | Detect players and their team/role classes |
| Ball Detection | Detect the football |
| Pitch Segmentation | Identify pitch boundaries |
| Tracking Engine | Maintain identities across frames |

### Dataset Classes

The current annotated player dataset contains five classes:

```python
{
    0: "goalkeeper_A",
    1: "goalkeeper_B",
    2: "referee",
    3: "team_A",
    4: "team_B"
}
```

The planned six-class model adds:

```python
5: "ball"
```

The six-class mapping must be used only after ball annotations, training, and model validation are complete.

### Model Training

Google Colab can be used for GPU-based training.

The trained model weights must be configured in the backend before real inference can run.

Do not commit large model weights or private datasets directly to Git. Use suitable model storage or Git LFS where necessary.

---

## 🎬 Video Processing Workflow

The intended match-analysis workflow:

```text
Upload Match Video
        |
        v
Extract Video Metadata
        |
        v
Read Video Frames
        |
        v
Object Detection
        |
        v
Player and Ball Tracking
        |
        v
Player Identity Assignment
        |
        v
Team and Role Identification
        |
        v
Position and Movement Analysis
        |
        v
Generate Match Analytics
        |
        v
Generate Annotated Video
        |
        v
Display Results in Dashboard
```

The processing engine should operate frame by frame to support long match videos without loading the entire video into memory.

---

## 📊 Expected Analytics

The platform is designed to support the following analytics:

| Analytics | Description |
|---|---|
| Player Tracking | Player positions across frames |
| Player Heatmaps | Spatial distribution of player positions |
| Movement Paths | Player movement trajectories |
| Team Analysis | Team-level player and movement summaries |
| Ball Trajectory | Ball movement through the match |
| Match Overview | Aggregated match information |
| Annotated Video | Visual representation of detections and tracking |

Only metrics supported by actual detections, tracking records, and valid calibration should be presented as measured results.

---

## 🔌 API Integration

The frontend communicates with the backend through REST APIs.

The API layer is responsible for:

- Match management.
- Video upload.
- Video processing.
- Processing status.
- Player information.
- Tracking data.
- Team statistics.
- Ball tracking information.
- Match analytics.
- Annotated video retrieval.

Refer to the Django URL configuration and API implementation for the current endpoint definitions.

---

## 🔬 Development Approach

The project follows a modular development workflow:

1. Dataset preparation and annotation.
2. Custom model training.
3. Model evaluation.
4. Backend computer vision integration.
5. Player tracking and identity management.
6. Analytics development.
7. Frontend integration.
8. Full-match testing.
9. Performance optimization.

Each component should be tested independently before full pipeline integration.

---

## 🗺️ Roadmap

- [x] FootballVision-AI repository foundation.
- [x] Django backend foundation.
- [x] React frontend foundation.
- [x] Match management and analysis modules.
- [x] Initial computer vision engine integration.
- [x] Initial detection and tracking implementation.
- [ ] Complete six-class player and ball dataset.
- [ ] Final player and ball model training.
- [ ] Validate long-duration player identity continuity.
- [ ] Complete goalkeeper and referee identification.
- [ ] Improve pitch segmentation across camera views.
- [ ] Complete ball trajectory analysis.
- [ ] Validate player movement and distance calculations.
- [ ] Complete match-level analytics.
- [ ] Full-match performance testing.
- [ ] Production deployment.

*Roadmap status should be updated as each capability is implemented and validated.*

---

## ⚙️ Performance and Hardware

Computer vision workloads can be computationally intensive.

Recommended development environment:

- Modern multi-core CPU.
- 16 GB RAM or more recommended.
- NVIDIA GPU with CUDA support for accelerated inference.
- SSD storage for match videos and model files.

CPU inference may be supported, but processing speed will depend on video resolution, model size, and hardware.

---

## 🔐 Security and Data Management

- Keep secret keys and credentials in environment variables.
- Do not commit `.env` files.
- Exclude local databases from version control.
- Avoid committing uploaded match videos.
- Store trained model weights separately when appropriate.
- Validate uploaded video files.
- Protect authenticated API endpoints.
- Restrict access to match data and generated media.

---

## 🚀 Future Vision

FootballVision-AI aims to evolve into a comprehensive football intelligence platform.

Potential future capabilities include:

- Tactical formation recognition.
- Automatic player position classification.
- Pass detection and pass-network analysis.
- Ball possession estimation.
- Team shape analysis.
- Player comparison.
- Event detection.
- Tactical heatmaps.
- Automated match reports.
- Advanced player re-identification.
- Real-time match analytics.

These capabilities require dedicated implementation, appropriate training data, and validation.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test your implementation.
5. Submit a pull request.

Please include relevant test results and documentation for new computer vision features.

---

## ⚠️ Project Status

FootballVision-AI is an actively developed computer vision project.

Some capabilities are implemented, while others remain under development or require additional model training and validation.

Detection accuracy, tracking continuity, and analytical measurements depend on the quality of the input footage, trained models, calibration, and processing configuration.

This project should not be considered a fully validated professional match-analysis or officiating system.

---

## 👨‍💻 Author

**ASWIN J**

GitHub: [@ASWINJ1710](https://github.com/ASWINJ1710)

Project: [FootballVision-AI](https://github.com/ASWINJ1710/FootballVision-AI)

---

## ⭐ Support

If you find FootballVision-AI interesting, consider giving the repository a star on GitHub.

Your support and feedback help improve the project.

<p align="center">
  <strong>FootballVision-AI</strong><br/>
  <em>See the Game. Track Every Move. Understand Football.</em>
</p>
