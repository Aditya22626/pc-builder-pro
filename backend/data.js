const productData = {
    'CPU': [
        { name: 'Intel Core i9-13900K', price: 58900, details: '24 Cores, 32 Threads, 5.8 GHz Boost' },
        { name: 'AMD Ryzen 9 7950X', price: 57500, details: '16 Cores, 32 Threads, 5.7 GHz Boost' },
        { name: 'Intel Core i5-13600K', price: 31000, details: '14 Cores, 20 Threads, 5.1 GHz Boost' }
    ],
    'Motherboard': [
        { name: 'ASUS ROG Maximus Z790 Hero', price: 62000, details: 'ATX, LGA1700, DDR5' },
        { name: 'Gigabyte X670 Aorus Elite AX', price: 30000, details: 'ATX, AM5, DDR5' },
    ],
    'GPU': [
        { name: 'NVIDIA GeForce RTX 4090', price: 170000, details: '24GB GDDR6X' },
        { name: 'AMD Radeon RX 7900 XTX', price: 110000, details: '24GB GDDR6' },
    ],
    'RAM': [ 
        { name: 'Corsair Vengeance 32GB', price: 11000, details: 'DDR5, 5600MHz' } 
    ],
    'Storage': [ 
        { name: 'Samsung 980 Pro 2TB', price: 15000, details: 'NVMe SSD' } 
    ],
    'PSU': [ 
        { name: 'Corsair RM1000x', price: 18000, details: '1000W, 80+ Gold' } 
    ],
    'Case': [ 
        { name: 'Lian Li PC-O11 Dynamic', price: 14000, details: 'ATX Mid Tower' } 
    ]
};

// Export the data so it can be used in other files
module.exports = productData;
