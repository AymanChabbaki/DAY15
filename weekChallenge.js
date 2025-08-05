const fs = require('fs');
const path = require('path');
const EventEmitter = require('events');
const readline = require('readline');

const USERS_FILE = path.join(__dirname, 'users.json');

function readUsers() {
    if (!fs.existsSync(USERS_FILE)) return [];
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
}

function writeUsers(users) {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

function generateAccountID(users) {
    let max = 1000;
    users.forEach(u => {
        const num = parseInt(u.accountID.replace('ACC', ''), 10);
        if (num > max) max = num;
    });
    return `ACC${max + 1}`;
}

function generatePin() {
    return Math.floor(1000 + Math.random() * 9000).toString();
}


class ATM extends EventEmitter {}
const atm = new ATM();

atm.on('checkBalance', (user) => {
    console.log(`Your current balance is: ${user.balance.toFixed(2)} DHS`);
});

atm.on('deposit', (user, amount) => {
    if (amount <= 0 || isNaN(amount)) {
        console.log('Invalid deposit amount.');
        return;
    }
    user.balance += amount;
    user.transactions.push({
        type: 'deposit',
        amount,
        date: new Date().toISOString().split('T')[0]
    });
    updateUser(user);
    console.log(`Deposit successful. New balance: ${user.balance.toFixed(2)} DHS`);
});

atm.on('withdraw', (user, amount) => {
    if (amount <= 0 || isNaN(amount)) {
        console.log('Invalid withdrawal amount.');
        return;
    }
    if (amount > user.balance) {
        console.log('Insufficient funds.');
        return;
    }
    user.balance -= amount;
    user.transactions.push({
        type: 'withdraw',
        amount,
        date: new Date().toISOString().split('T')[0]
    });
    updateUser(user);
    console.log(`Withdrawal successful. New balance: ${user.balance.toFixed(2)} DHS`);
});

atm.on('viewTransactions', (user) => {
    if (!user.transactions.length) {
        console.log('No transactions found.');
        return;
    }
    console.log('Transaction History:');
    user.transactions.forEach((t, i) => {
        console.log(`${i + 1}. ${t.date} - ${t.type} - ${t.amount} DHS`);
    });
});


function updateUser(updatedUser) {
    const users = readUsers();
    const idx = users.findIndex(u => u.accountID === updatedUser.accountID);
    if (idx !== -1) {
        users[idx] = updatedUser;
        writeUsers(users);
    }
}

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function prompt(question) {
    return new Promise(resolve => rl.question(question, answer => resolve(answer)));
}


async function registerUser() {
    const users = readUsers();
    const name = await prompt('Enter your name: ');
    const accountID = generateAccountID(users);
    const pin = generatePin();
    const newUser = {
        accountID,
        name,
        pin,
        balance: 0,
        transactions: []
    };
    users.push(newUser);
    writeUsers(users);
    console.log(`Registration successful! Your Account ID: ${accountID}, PIN: ${pin}`);
}


async function authenticateUser() {
    const users = readUsers();
    const accountID = await prompt('Enter Account ID: ');
    const pin = await prompt('Enter PIN: ');
    const user = users.find(u => u.accountID === accountID && u.pin === pin);
    if (!user) {
        console.log('Authentication failed. Invalid Account ID or PIN.');
        return null;
    }
    console.log(`Welcome, ${user.name}!`);
    return user;
}


async function atmMenu(user) {
    while (true) {
        console.log('\n1. Check Balance\n2. Deposit\n3. Withdraw\n4. View Transactions\n5. Exit');
        const choice = await prompt('Select an option: ');
        switch (choice) {
            case '1':
                atm.emit('checkBalance', user);
                break;
            case '2':
                const dep = parseFloat(await prompt('Enter deposit amount: '));
                atm.emit('deposit', user, dep);
                break;
            case '3':
                const wd = parseFloat(await prompt('Enter withdrawal amount: '));
                atm.emit('withdraw', user, wd);
                break;
            case '4':
                atm.emit('viewTransactions', user);
                break;
            case '5':
                console.log('Thank you for using the ATM!');
                rl.close();
                return;
            default:
                console.log('Invalid option.');
        }
    }
}

async function main() {
    while (true) {
        console.log('\n--- ATM System ---');
        console.log('1. Register\n2. Login\n3. Exit');
        const choice = await prompt('Select an option: ');
        if (choice === '1') {
            await registerUser();
        } else if (choice === '2') {
            const user = await authenticateUser();
            if (user) await atmMenu(user);
        } else if (choice === '3') {
            rl.close();
            break;
        } else {
            console.log('Invalid option.');
        }
    }
}

main();