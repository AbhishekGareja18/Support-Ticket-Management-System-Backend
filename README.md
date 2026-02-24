# Support Ticket Management Project

This is my backend project for support ticket management. I used Node.js and Express with MongoDB database.

## How to run it:

1. Install all the packages first:
   ```
   npm install
   ```

2. Setup your .env file with your MONGO_URI.

3. To start the server, use:
   ```
   npm start
   ```

4. You can see the API documentation and test it here:
   `http://localhost:3000/docs`

## Admin login for testing:
- **Email:** admin@helpdesk.com
- **Password:** admin123

## Notes:
- I used MongoDB Atlas for database operations.
- There are 3 roles: MANAGER, SUPPORT, and USER.
- All relationships and nested data are handled using Mongoose.
- Status flow is fixed: OPEN -> IN_PROGRESS -> RESOLVED -> CLOSED.
