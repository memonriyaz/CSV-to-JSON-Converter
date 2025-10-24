# CSV to JSON Converter API

A NestJS application that converts CSV files to JSON format and stores data in a PostgreSQL database. Features custom CSV parsing logic with support for nested properties using dot notation.

## Features

- ✅ Custom CSV parser (no external CSV parsing libraries)
- ✅ Support for nested properties with dot notation (e.g., `name.firstName`, `address.city`)
- ✅ PostgreSQL database integration with TypeORM
- ✅ Batch insert for high-performance processing (handles 50,000+ records)
- ✅ Age distribution calculator with console report
- ✅ Configurable CSV file location via environment variables
- ✅ RESTful API endpoints
- ✅ Proper error handling

## Requirements

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd csv-to-json-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up PostgreSQL database**
   
   Create a new PostgreSQL database:
   ```sql
   CREATE DATABASE csv_db;
   ```

4. **Configure environment variables**
   
   Copy `.env.example` to `.env` and update the values:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` file:
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=your_password
   DB_DATABASE=csv_db
   DB_SYNCHRONIZE=true

   # CSV File Configuration
   CSV_FILE_PATH=./data/sample.csv

   # Application Configuration
   PORT=3000
   ```

5. **Prepare your CSV file**
   
   Place your CSV file in the location specified in `CSV_FILE_PATH`. The first line must be headers.

## Database Schema

The application automatically creates the following table:

```sql
CREATE TABLE public.users (
  id serial4 NOT NULL PRIMARY KEY,
  "name" varchar NOT NULL,
  age int4 NOT NULL,
  address jsonb NULL,
  additional_info jsonb NULL
);
```

### Field Mapping

- **name**: Concatenation of `name.firstName` and `name.lastName`
- **age**: Extracted from `age` column
- **address**: All `address.*` fields stored as JSONB
- **additional_info**: All other fields (except mandatory ones) stored as JSONB

## CSV File Format

### Requirements

- First line must contain headers
- Mandatory fields: `name.firstName`, `name.lastName`, `age`
- Complex properties use dot notation (e.g., `address.line1`, `address.city`)
- All sub-properties of a complex property should be placed together

### Example CSV

```csv
name.firstName,name.lastName,age,address.line1,address.line2,address.city,address.state,gender
Rohit,Prasad,35,A-563 Rakshak Society,New Pune Road,Pune,Maharashtra,male
Priya,Sharma,28,B-101 Green Valley,MG Road,Bangalore,Karnataka,female
```

### JSON Output

```json
{
  "name": {
    "firstName": "Rohit",
    "lastName": "Prasad"
  },
  "age": 35,
  "address": {
    "line1": "A-563 Rakshak Society",
    "line2": "New Pune Road",
    "city": "Pune",
    "state": "Maharashtra"
  },
  "gender": "male"
}
```

## Running the Application

### Development Mode

```bash
npm run start:dev
```

### Production Mode

```bash
npm run build
npm run start:prod
```

The application will start on `http://localhost:3000` (or the port specified in `.env`).

## API Endpoints

### 1. Upload and Process CSV File

**Endpoint:** `POST /csv/upload`

**Description:** Reads the CSV file from the configured location, parses it, inserts records into the database, and prints the age distribution report to the console.

**Request:**
```bash
curl -X POST http://localhost:3000/csv/upload
```

**Response:**
```json
{
  "success": true,
  "recordsProcessed": 15,
  "message": "Successfully processed 15 records"
}
```

**Console Output:**
```
========================================
       Age Distribution Report
========================================
Age-Group          % Distribution
----------------------------------------
< 20               7
20 to 40           53
40 to 60           33
> 60               7
========================================
```

### 2. Get Age Distribution

**Endpoint:** `GET /csv/age-distribution`

**Description:** Returns the age distribution of all users in the database.

**Request:**
```bash
curl http://localhost:3000/csv/age-distribution
```

**Response:**
```json
{
  "success": true,
  "distribution": {
    "lessThan20": 7,
    "between20And40": 53,
    "between40And60": 33,
    "greaterThan60": 7
  }
}
```

### 3. Get All Users

**Endpoint:** `GET /csv/users`

**Description:** Returns all users stored in the database.

**Request:**
```bash
curl http://localhost:3000/csv/users
```

**Response:**
```json
{
  "success": true,
  "count": 15,
  "users": [
    {
      "id": 1,
      "name": "Rohit Prasad",
      "age": 35,
      "address": {
        "line1": "A-563 Rakshak Society",
        "line2": "New Pune Road",
        "city": "Pune",
        "state": "Maharashtra"
      },
      "additionalInfo": {
        "gender": "male"
      }
    }
  ]
}
```

## Project Structure

```
csv-to-json-api/
├── src/
│   ├── controllers/
│   │   └── csv.controller.ts          # API endpoints
│   ├── entities/
│   │   └── user.entity.ts             # User database entity
│   ├── services/
│   │   ├── csv-upload.service.ts      # CSV processing service
│   │   └── age-distribution.service.ts # Age distribution calculator
│   ├── utils/
│   │   └── csv-parser.util.ts         # Custom CSV parser
│   ├── app.module.ts                   # Main application module
│   └── main.ts                         # Application entry point
├── data/
│   └── sample.csv                      # Sample CSV file
├── .env                                # Environment configuration
├── .env.example                        # Environment template
└── README.md                           # Documentation
```

## Custom CSV Parser

The application includes a custom CSV parser that:

- Handles quoted values with commas
- Supports escaped quotes
- Parses nested properties using dot notation
- Automatically converts numeric values
- Supports infinite nesting depth (e.g., `a.b.c.d.e.f`)
- Efficiently processes large files (50,000+ records)

## Performance Considerations

- **Batch Insertion**: Records are inserted in batches of 1,000 for optimal database performance
- **Memory Efficiency**: File is read once and processed in chunks
- **Connection Pooling**: TypeORM handles database connection pooling automatically
- **Indexing**: Primary key auto-indexed; consider adding indexes on frequently queried fields

## Testing

Sample CSV file is provided in `data/sample.csv` with 15 records for testing.

To test the application:

1. Start the application: `npm run start:dev`
2. Trigger CSV upload: `curl -X POST http://localhost:3000/csv/upload`
3. Check console for age distribution report
4. View users: `curl http://localhost:3000/csv/users`

## Assumptions

1. **CSV Format**: 
   - First line always contains headers
   - Fields are comma-separated
   - Values containing commas are properly quoted

2. **Mandatory Fields**: 
   - `name.firstName`, `name.lastName`, and `age` are always present in every record
   - Missing mandatory fields will cause the record to be rejected

3. **Data Types**:
   - Age is always a valid number
   - Numeric strings are automatically converted to numbers
   - Boolean strings ("true"/"false") are converted to boolean values

4. **Nested Properties**:
   - Dot notation represents nested objects
   - All sub-properties of a parent property are grouped together
   - Supports infinite nesting depth

5. **Database**:
   - PostgreSQL is running and accessible
   - Database user has permissions to create tables
   - `DB_SYNCHRONIZE=true` for development (auto-creates tables)

6. **File Access**:
   - Application has read permissions for the CSV file path
   - File path can be absolute or relative to project root

7. **Age Distribution**:
   - Calculated after each CSV upload
   - Percentages are rounded to nearest integer
   - Age ranges: <20, 20-39, 40-59, ≥60

## Error Handling

The application handles:
- Missing or invalid CSV file paths
- Malformed CSV data
- Database connection errors
- Missing mandatory fields
- Large file processing

Errors are logged to console and returned in API responses with appropriate HTTP status codes.


