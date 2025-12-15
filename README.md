# Football Online Manager - Flairstech

A Football Fantasy Manager system built with NestJS that allows users to manage their teams and trade players.

## Features

- **Single-Flow Authentication**: Register and login using the same endpoint
- **Automatic Team Generation**: Each user gets a team with 20 players and $5M budget
- **Asynchronous Processing**: Team creation handled via Bull queue
- **Transfer Market**: Buy and sell players with filtering capabilities
- **Validation**: Team size constraints (15-25 players) and budget management

## Tech Stack

- **Backend**: NestJS (Node.js)
- **Database**: PostgreSQL with TypeORM
- **Queue**: Bull (Redis-based)
- **Authentication**: JWT + bcrypt
- **Validation**: class-validator & class-transformer

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- Redis (v6 or higher)

## Installation

1. **Clone the repository**

```bash
git clone <your-repo-url>
cd football-manager
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

Create a `.env` file in the root directory:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=football_manager

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d

# App
PORT=3000
```

4. **Start PostgreSQL and Redis**

Make sure both services are running on your machine.

5. **Run the application**

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The API will be available at `http://localhost:3000/swagger`

## API Endpoints

### Authentication

**POST** `/auth/login`

- Single endpoint for both registration and login
- Body: `{ "email": "user@example.com", "password": "password123" }`
- Returns: JWT token

### Teams

**GET** `/teams/my-team`

- Get the authenticated user's team
- Headers: `Authorization: Bearer <token>`
- Returns: Team details with players

### Players

**GET** `/players/my-players`

- Get all players in the authenticated user's team
- Headers: `Authorization: Bearer <token>`
- Returns: Array of players

### Transfers

**GET** `/transfers`

- Get all active transfers with optional filtering
- Query params: `?search=<player_or_team_name>&minPrice=<value>&maxPrice=<value>`
- Returns: Array of available transfers

**POST** `/transfers/list`

- List your player on the transfer market
- Headers: `Authorization: Bearer <token>`
- Body: `{ "playerId": "uuid", "askingPrice": 1000000 }`
- Returns: Created transfer listing

**DELETE** `/transfers/:playerId/remove`

- Remove your player from the transfer market
- Headers: `Authorization: Bearer <token>`
- Returns: Success message

**POST** `/transfers/:transferId/buy`

- Buy a player from the transfer market (at 95% of asking price)
- Headers: `Authorization: Bearer <token>`
- Returns: Transaction details

## Usage Flow

1. **Register/Login**

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

2. **Wait for team creation** (usually takes 5-10 seconds)

3. **View your team**

```bash
curl -X GET http://localhost:3000/teams/my-team \
  -H "Authorization: Bearer <your_token>"
```

4. **List a player for transfer**

```bash
curl -X POST http://localhost:3000/transfers/list \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json" \
  -d '{"playerId":"player-uuid","askingPrice":1500000}'
```

5. **Browse transfer market**

```bash
curl -X GET "http://localhost:3000/transfers?search=Silva&minPrice=500000&maxPrice=2000000"
```

6. **Buy a player**

```bash
curl -X POST http://localhost:3000/transfers/transfer-uuid/buy \
  -H "Authorization: Bearer <your_token>"
```

## Database Schema

### Users Table

- `id` (UUID, PK)
- `email` (VARCHAR, UNIQUE)
- `password` (VARCHAR, hashed)
- `createdAt` (TIMESTAMP)

### Teams Table

- `id` (UUID, PK)
- `name` (VARCHAR)
- `budget` (DECIMAL, default: 5000000)
- `userId` (UUID, FK → users.id)
- `createdAt` (TIMESTAMP)

### Players Table

- `id` (UUID, PK)
- `firstName` (VARCHAR)
- `lastName` (VARCHAR)
- `position` (ENUM: GK, DEF, MID, ATT)
- `value` (DECIMAL)
- `teamId` (UUID, FK → teams.id, nullable)
- `createdAt` (TIMESTAMP)

### Transfers Table

- `id` (UUID, PK)
- `playerId` (UUID, FK → players.id)
- `askingPrice` (DECIMAL)
- `isActive` (BOOLEAN, default: true)
- `createdAt` (TIMESTAMP)

## Key Design Decisions

1. **Single Auth Flow**: Combined register/login endpoints check if email exists, create user if not, always return JWT
2. **Async Team Creation**: Used Bull queue to prevent blocking during player generation
3. **Player Naming**: Generated random names from predefined lists for realistic data
4. **Transfer Pricing**: Buyers pay 95% of asking price; 5% represents market fees
5. **Team Size Validation**: Enforced 15-25 player constraint before any transfer

## License

@Hassan-Elsherbiny
