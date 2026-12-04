# TubeAcademy — Backend

The Node.js + Express backend API for **TubeAcademy**, a role-based learning management web application supporting **Admin**, **Teacher**, and **Student** workflows.

## Tech Stack

- **Node.js** (ES Modules via `"type": "module"`)
- **Express** `5.1.0` (HTTP server & routing)
- **MongoDB** & **Mongoose** `8.15.1` (database & ODM)
- **mongoose-aggregate-paginate-v2** `1.1.4` (pagination plugin on video schema)
- **JSON Web Token (`jsonwebtoken`)** `9.0.2` (authentication tokens)
- **Bcrypt** `6.0.0` (password hashing dependency)
- **Multer** `2.0.0` (multipart form-data file upload handling)
- **Cloudinary** `2.6.1` (cloud storage for avatars, thumbnails, and videos)
- **Nodemailer** `7.0.3` (registration confirmation emails via Gmail)
- **CORS** `2.8.5` & **cookie-parser** `1.4.7`
- **dotenv** `16.5.0` & **nodemon** `3.1.10` (environment config & dev auto-reload)

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm
- MongoDB database (e.g., MongoDB Atlas)
- Cloudinary account (for avatar, thumbnail, and video uploads)
- Gmail account with an App Password (for sending signup emails via Nodemailer)

### 1. Install Dependencies

From the `Backend` directory:

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```env
PORT=your_port_number

MONGODB_URI=your_atlas_mongodb_connection_string
CORS_ORIGIN=your_client_side_link

ACCESS_TOKEN=your_access_token

CLOUD_NAME=your_cloudinary_cloud_name
API_KEY=your_cloudinary_api_key
API_SECRET=your_cloudinary_api_secret

MAIL_FROM=your_working_email
APP_PASSWORD=your_app_password
```

| Variable | Description |
| --- | --- |
| `PORT` | Port the Express server listens on (defaults to `3000` if unset) |
| `MONGODB_URI` | MongoDB connection URI |
| `CORS_ORIGIN` | Allowed frontend origin for CORS with credentials |
| `ACCESS_TOKEN` | Secret key used to sign and verify JWT tokens |
| `CLOUD_NAME` | Cloudinary cloud name |
| `API_KEY` | Cloudinary API key |
| `API_SECRET` | Cloudinary API secret |
| `MAIL_FROM` | Gmail address used by Nodemailer for signup emails |
| `APP_PASSWORD` | Gmail App Password for `MAIL_FROM` |

### 3. Run the Server

```bash
npm start
```

The server starts at `http://localhost:<PORT>` (or `http://localhost:3000` if `PORT` is not set).

## Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| `start` | `nodemon -r dotenv/config --experimental-json-modules index.js` | Start the backend server with `nodemon` and `.env` preloaded |

## API Endpoints

Defined in `index.js` and `Routes/userRoutes.js`:

### Health Check

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Returns `"Server Running"` |

### Authentication & Profile

| Method | Endpoint | Controller / Handler | Description |
| --- | --- | --- | --- |
| `POST` | `/api/signup` | `Signup` | Register a new user (`admin`, `Teacher`, or `Student`), generate a unique `Registration_ID`, and send a welcome email |
| `POST` | `/api/login` | `Login` | Authenticate by `Reg_ID`, `password`, and `role`; returns a JWT `token`, `roleAction`, and `RegID` |
| `POST` | `/api/profile` | `Profile` | Fetch authenticated user profile (`Authorization: Bearer <token>` and `role` header) |
| `POST` | `/api/update` | `ProfileUpdate` | Update user profile details and optional `avatar` file (`multipart/form-data`) |
| `POST` | `/api/usercheck` | `UserCheck` | Verify user existence by `regis`, `fpnumber`, and `frole` before password reset |
| `POST` | `/api/passwordupdate` | `PasswordUpdate` | Update user password by `regis` and `urole` |

### Users & Staff

| Method | Endpoint | Controller / Handler | Description |
| --- | --- | --- | --- |
| `POST` | `/api/teacherDetails` | `TeacherDetail` | Fetch all registered teachers |
| `POST` | `/api/studentDetails` | `StudentDetail` | Fetch all registered students |
| `POST` | `/api/staff` | `StaffDetail` | Fetch all teachers, students, and pending support queries |

### Video Management

| Method | Endpoint | Controller / Handler | Description |
| --- | --- | --- | --- |
| `POST` | `/api/uploadVideo` | `UploadVideo` | Upload a video and thumbnail (`multipart/form-data` fields `thumbnail` and `video`) to Cloudinary and link to the teacher |
| `POST` | `/api/editvideo` | `EditVideo` | Update video metadata and optionally replace `thumbnail` / `video` files on Cloudinary |
| `POST` | `/api/deletevideo` | `DeleteVideo` | Delete a video record by `Video_ID` and remove its assets from Cloudinary |
| `POST` | `/api/allvideo` | Inline handler | Fetch all videos uploaded by the authenticated teacher (`Authorization: Bearer <token>`) |
| `POST` | `/api/slider` | Inline handler | Fetch up to 4 videos for the homepage slider |
| `POST` | `/api/classNine` | `ClassNine` | Fetch videos for Class IX (`forClass: "IX"`) |
| `POST` | `/api/classTen` | `ClassTen` | Fetch videos for Class X (`forClass: "X"`) |
| `POST` | `/api/classEleven` | `ClassEleven` | Fetch videos for Class XI (`forClass: "XI"`) |
| `POST` | `/api/classTwelve` | `ClassTwelve` | Fetch videos for Class XII (`forClass: "XII"`) |

### Support Queries

| Method | Endpoint | Controller / Handler | Description |
| --- | --- | --- | --- |
| `POST` | `/api/email` | `EmailSend` | Submit a new client support query (`status: "pending"`) |
| `POST` | `/api/queryDetails` | `QueryDetail` | Fetch support queries for a specific `Registration_ID` |
| `POST` | `/api/queryAll` | `GetAllQuery` | Fetch all support queries |
| `POST` | `/api/replyingquery` | `ReplyQuery` | Reply to a query by `query_ID` and mark it as `"resolved"` |

## Data Models

Defined in `Modal/`:

- **`adminUserData`** (`Modal/adminUserData.js`) — Admin accounts (`Registration_ID` 2-digit, `avatar`, `avatarID`, `fName`, `lName`, `pNumber`, `role`, `password`, `email`, `address`, timestamps).
- **`teacherUserData`** (`Modal/teacherUserData.js`) — Teacher accounts (same core fields plus `videosOwn` references to `uploadVideo`).
- **`studentUserData`** (`Modal/studentUserData.js`) — Student accounts (same core fields plus `watchHistory` references to `uploadVideo`).
- **`uploadVideo`** (`Modal/uploadVideo.js`) — Uploaded course videos (`Video_ID`, `Registration_ID`, `thumbnail`, `thumbnailID`, `title`, `subjectName`, `forClass`, `teacherName`, `duration`, `video`, `videoID`, `views`, timestamps) with `mongoose-aggregate-paginate-v2`.
- **`email_from_client`** (`Modal/email_from_client.js`) — Support queries (`query_ID`, `Registration_ID`, `fullname`, `email`, `message`, `queryDate`, `replyMessage`, `resolveDate`, `status`).

## Media Uploads

`Routes/multer.js` stores uploaded files temporarily in `./Images` with a unique filename suffix. `Routes/cloudinary.js` uploads the local file to Cloudinary (`resource_type: "auto"`) and deletes the temporary local file via `fs.unlinkSync`.

## Project Structure

```text
Backend/
├── Controller/                     # Request handlers for routes
│   ├── EmailSendController.js
│   ├── LoginController.js
│   ├── PasswordUpdateController.js
│   ├── ProfileController.js
│   ├── ProfileUpdateController.js
│   ├── QueryActionController.js
│   ├── SignupController.js
│   ├── StaffDetailController.js
│   ├── UserCheckController.js
│   ├── UserDetailsController.js
│   ├── VideoActionController.js
│   └── VideoFetchController.js
├── Images/                         # Temporary local upload directory (before Cloudinary upload)
│   └── Info.txt
├── Modal/                          # Mongoose schemas & models
│   ├── adminUserData.js
│   ├── email_from_client.js
│   ├── studentUserData.js
│   ├── teacherUserData.js
│   └── uploadVideo.js
├── Routes/                         # Express routes & upload utilities
│   ├── cloudinary.js               # Cloudinary configuration & upload helper
│   ├── multer.js                   # Multer disk storage configuration
│   └── userRoutes.js               # API route definitions
├── .env.example                    # Environment variable template
├── .prettierrc                     # Prettier formatting configuration
├── index.js                        # Express app setup, MongoDB connection, & server entry point
├── package.json
└── Readme.md
```
