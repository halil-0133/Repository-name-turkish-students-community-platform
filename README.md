## Muhammed Halil Adiguzel 
## NO:41806

# Turkish Students in Poland - Events Platform

A full-stack web application for Turkish students in Poland to create, find, and join events. This platform helps build a strong community among Turkish students studying in Poland.

## Features

- **Event Management**: Create, view, and join events
- **Interactive Maps**: View event locations using OpenStreetMap
- **User Authentication**: Secure login and registration system
- **Event Categories**: Social, Education, Sports, and Other
- **Search & Filter**: Find events by title or category
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Real-time Updates**: See participant counts and event details

## Tech Stack

### Frontend
- HTML5, CSS3 (Flexbox & Grid)
- Vanilla JavaScript (ES6+)
- Leaflet.js for maps
- Responsive design

### Backend
- Node.js with Express.js
- MongoDB with Mongoose
- JWT authentication
- bcrypt for password hashing

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd turkish-students-poland-events
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```
   MONGODB_URI=mongodb://localhost:27017/turkish-students-events
   JWT_SECRET=your-super-secret-jwt-key
   PORT=3000
   ```

4. **Start the application**
   ```bash
   npm start
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - API: http://localhost:3000/api

### Development Mode
```bash
npm run dev
```

## Project Structure

```
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Event.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── events.js
│   ├── middleware/
│   │   └── auth.js
│   └── server.js
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── auth.js
│   │   ├── events.js
│   │   ├── maps.js
│   │   └── utils.js
│   └── pages/
│       ├── index.html
│       ├── login.html
│       ├── register.html
│       ├── create-event.html
│       ├── event-details.html
│       └── profile.html
├── package.json
├── .env.example
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Events
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get specific event
- `POST /api/events` - Create new event
- `POST /api/events/:id/join` - Join an event

## Features in Detail

### Event Categories
- **Social**: Parties, meetups, cultural events
- **Education**: Study groups, workshops, seminars
- **Sports**: Football, basketball, fitness activities
- **Other**: Miscellaneous events

### Map Integration
- Uses OpenStreetMap with Leaflet.js
- Interactive map for event locations
- Click to set location when creating events

### User Experience
- Clean, modern UI with blue/white/gray color scheme
- Fully responsive design
- Intuitive navigation
- Real-time updates

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this project for your thesis or personal projects.

## Support

For questions or support, please contact the development team.

---

**Built with ❤️ for the Turkish student community in Poland**
 

