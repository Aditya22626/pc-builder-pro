const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mongoose = require('mongoose');

// Define the schema here as this script runs independently
const componentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    socket: { type: String }, 
    power: { type: Number }, 
    ramType: { type: String } // e.g., 'DDR4', 'DDR5'
});
const Component = mongoose.model('Component', componentSchema);


// --- CONFIGURATION ---
const MONGO_URI = 'mongodb://localhost:27017/pcBuilderDB';
const filesToImport = [
    { filePath: 'CPU.csv', category: 'CPU', nameColumn: 'CPU' },
    { filePath: 'MotherBoard.csv', category: 'Motherboard', nameColumn: 'motherBoard' },
    { filePath: 'GPU.csv', category: 'GPU', nameColumn: 'GPU' },
    { filePath: 'RAM.csv', category: 'RAM', nameColumn: 'Ram' },
    { filePath: 'StorageSSD.csv', category: 'Storage', nameColumn: 'SSD' },
    { filePath: 'PowerSupply.csv', category: 'Power Supply', nameColumn: 'PowerSupply' },
    { filePath: 'cabinates.csv', category: 'Cabinet', nameColumn: 'cabinates' }
];

// --- HELPER FUNCTIONS TO PARSE DATA ---
const getSocketType = (name) => {
    if (typeof name !== 'string') return null;
    const lowerCaseName = name.toLowerCase();
    const socketPatterns = ['LGA1700', 'LGA1200', 'LGA1151', 'AM5', 'AM4'];
    for (const socket of socketPatterns) {
        if (lowerCaseName.includes(socket.toLowerCase())) return socket;
    }
    return null;
};

const getPowerValue = (name, category) => {
    if (typeof name !== 'string') return null;

    if (category === 'Power Supply') {
        const match = name.match(/(\d+)\s*W/);
        if (match && match[1]) return parseInt(match[1], 10);
    }
    if (category === 'CPU' || category === 'GPU') {
        if (name.includes('i9') || name.includes('Ryzen 9') || name.includes('RTX 3080') || name.includes('RTX 3090')) return 250;
        if (name.includes('i7') || name.includes('Ryzen 7') || name.includes('RTX 3070')) return 175;
        if (name.includes('i5') || name.includes('Ryzen 5') || name.includes('RTX 3060')) return 125;
    }
    return null;
};

const getRamType = (name, category) => {
    if (typeof name !== 'string') return null;
    const lowerCaseName = name.toLowerCase();
    if (category === 'RAM' || category === 'Motherboard') {
        if (lowerCaseName.includes('ddr5')) return 'DDR5';
        if (lowerCaseName.includes('ddr4')) return 'DDR4';
        if (lowerCaseName.includes('ddr3')) return 'DDR3';
    }
    return null;
};


const importFile = (fileInfo) => {
    return new Promise((resolve, reject) => {
        const results = [];
        const filePath = path.join(__dirname, fileInfo.filePath);

        if (!fs.existsSync(filePath)) {
            console.warn(`WARNING: File not found, skipping: ${fileInfo.filePath}`);
            return resolve();
        }

        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (data) => {
                const name = data[fileInfo.nameColumn];
                const mrp = data['MRP'];

                if (name && mrp) {
                    const price = parseInt(mrp.replace(/[^0-9]/g, ''), 10);
                    if (!isNaN(price)) {
                        const componentData = {
                            name,
                            price,
                            category: fileInfo.category,
                            socket: getSocketType(name),
                            power: getPowerValue(name, fileInfo.category),
                            ramType: getRamType(name, fileInfo.category)
                        };
                        results.push(componentData);
                    }
                }
            })
            .on('end', async () => {
                try {
                    if (results.length > 0) {
                        await Component.insertMany(results);
                        console.log(`Successfully imported ${results.length} records from ${fileInfo.filePath}`);
                    }
                    resolve();
                } catch (error) {
                    reject(error);
                }
            })
            .on('error', (error) => reject(error));
    });
};

const main = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Successfully connected to MongoDB for import.');

        console.log('Clearing existing components collection...');
        await Component.deleteMany({});
        console.log('Collection cleared.');

        for (const fileInfo of filesToImport) {
            await importFile(fileInfo);
        }

        console.log('---------------------------------');
        console.log('All data has been successfully imported with new RAM data!');
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');

    } catch (error) {
        console.error('An error occurred during the import process:', error);
        await mongoose.disconnect();
    }
};

main();

