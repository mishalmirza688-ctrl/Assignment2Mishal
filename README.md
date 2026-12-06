# Assignment 2 – Testing POST /users

The registration API accepts a name and email. It saves the user in PostgreSQL and returns HTTP 201 with the new user's ID.

The test sends a POST request with Supertest, checks the response, and runs a SELECT query to check that PostgreSQL stored the same record. It uses a different email on each run and deletes that record after the test, even if an assertion fails.

## Run locally

Create a separate PostgreSQL database called `assignment_test`. The test creates the users table on its first run. In PowerShell, replace the username and password in the URL with your local PostgreSQL details, then run:

```powershell
npm.cmd install
$env:TEST_DATABASE_URL = 'postgresql://postgres:YOUR_PASSWORD@127.0.0.1:5432/assignment_test'
npm.cmd test
```

## GitHub Actions

The workflow runs on every push. It starts a PostgreSQL 16 service, waits for it to become ready, then runs `npm install` and `npm test`.
