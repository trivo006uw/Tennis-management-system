// Change a user's role from the terminal, so you don't need psql.
//
//   npm run make-organizer -- <username>          → role becomes "organizer"
//   npm run set-role -- <username> <role>         → role can be player / organizer / admin
//
// Uses the database in backend/.env (your dev database), not the test one.
require("dotenv").config();
const pool = require("../config/db");

const ROLES = ["player", "organizer", "admin"];

async function main() {
    const [username, role = "organizer"] = process.argv.slice(2);

    if (!username || !ROLES.includes(role)) {
        console.error("Usage: npm run set-role -- <username> <player|organizer|admin>");
        process.exitCode = 1;
        return;
    }

    const result = await pool.query(
        `UPDATE users SET role = $1 WHERE username = $2
         RETURNING id, username, role;`,
        [role, username]
    );

    if (result.rowCount === 0) {
        console.error(`No user found with username "${username}".`);
        process.exitCode = 1;
        return;
    }

    const user = result.rows[0];
    console.log(`✅ ${user.username} (id ${user.id}) is now: ${user.role}`);
    // The role is stored inside the JWT, so the old token still has the old role.
    console.log("Log out and log back in on the website for the new role to take effect.");
}

main()
    .catch((error) => {
        console.error("Failed to update role:", error.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end()); // close the DB connection so the script can exit
