const bcrypt = require('bcryptjs');

const password = 'admin123';
const hash = bcrypt.hashSync(password, 10);

console.log('Password Hash:', hash);
console.log('\nSQL Insert Statement:');
console.log(`INSERT INTO users (username, email, password, full_name, role, phone) 
VALUES ('admin', 'admin@example.com', '${hash}', 'System Admin', 'admin', '1234567890');`);