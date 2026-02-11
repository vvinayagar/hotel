# Finago Hotel Booking (Case Implementation)

Fullstack implementation of the provided hotel booking case using:
- `.NET 8 Web API` + `EF Core SQL Server`
- `React + TypeScript` (Vite)
- `Bootstrap 5`

## What Is Implemented

- Customer room search by date range and category
- Multi-step booking flow with validation
- Booking creation for a specific room (or category allocation via API)
- Double-booking prevention with overlap checks (`409 Conflict`)
- Booking cancellation endpoint
- Staff dashboard with occupancy metrics and room status
- Room audit/history timeline
- Loyalty members portal with points and lifetime value
- Seed data for categories, rooms, customers, bookings, and audit entries

## Project Structure

- `backend/Finago.HotelBooking.Api` - .NET API + SQL Server data layer
- `frontend` - React TypeScript UI

## Run Locally

### 1. Start SQL Server (Docker)

```powershell
docker run -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=vinay123ABC!@#" -p 1433:1433 -d mcr.microsoft.com/mssql/server:2022-latest
```

### 2. Edit Seed Data Before Migration

- Seed source: `backend/Finago.HotelBooking.Api/Data/Seed/HotelSeedData.cs`
- Update records there before generating the first migration.

### 3. Create/Apply Migration

```powershell
cd C:\Projects\finago\backend\Finago.HotelBooking.Api
dotnet restore
dotnet ef migrations add InitialSqlServer
dotnet ef database update
```

### 4. Start Backend

```powershell
cd C:\Projects\finago\backend\Finago.HotelBooking.Api
dotnet run
```

API base URL:
- `http://localhost:5265`

Default staff credentials (development):
- Username: `staff`
- Password: `staff123`
- Config file: `backend/Finago.HotelBooking.Api/appsettings.json`

Swagger:
- `http://localhost:5265/swagger`

### 5. Start Frontend

```powershell
cd C:\Projects\finago\frontend
npm.cmd install
npm.cmd run dev
```

Frontend URL:
- `http://localhost:5173`

Optional API override:
- Create `frontend/.env.local` with `VITE_API_BASE_URL=http://localhost:5265`

## Key API Endpoints

- `GET /api/rooms/categories`
- `GET /api/rooms/availability`
- `GET /api/rooms/{roomId}/history` (staff auth required)
- `GET /api/bookings`
- `POST /api/bookings`
- `POST /api/bookings/{bookingId}/cancel`
- `POST /api/staff/login`
- `GET /api/staff/dashboard` (staff auth required)
- `GET /api/customers/loyalty`
