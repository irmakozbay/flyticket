const express = require('express');
const cors = require('cors');
require('dotenv').config();

const sequelize = require('./config/database');
const City = require('./models/City');
const Flight = require('./models/Flight');
const Ticket = require('./models/Ticket');
const Admin = require('./models/Admin');
const User = require('./models/User'); // 1. YENİ: User modelini ekledik

// Associations
Flight.belongsTo(City, { foreignKey: 'from_city', as: 'fromCity' });
Flight.belongsTo(City, { foreignKey: 'to_city', as: 'toCity' });
Ticket.belongsTo(Flight, { foreignKey: 'flight_id', as: 'flight' });

// Routes
const flightRoutes = require('./routes/flights');
const ticketRoutes = require('./routes/tickets');
const adminRoutes = require('./routes/admin');
const cityRoutes = require('./routes/cities');
const authRoutes = require('./routes/auth'); // 2. YENİ: Auth rotasını çağırdık

const app = express();
app.use(cors());
app.use(express.json());

app.use('/flights', flightRoutes);
app.use('/tickets', ticketRoutes);
app.use('/admin', adminRoutes);
app.use('/cities', cityRoutes);
app.use('/api/auth', authRoutes); // 3. YENİ: API yolunu tanımladık

const PORT = process.env.PORT || 5000;

sequelize.sync({ alter: true }).then(async () => {
  console.log('✅ Database connected and tables created!');

  // Create default admin if not exists
  const bcrypt = require('bcryptjs');
  const adminExists = await Admin.findOne({ where: { username: 'admin' } });
  if (!adminExists) {
    const hashed = await bcrypt.hash('admin123', 10);
    await Admin.create({ username: 'admin', password: hashed });
    console.log('✅ Admin created: admin / admin123');
  }

  // Seed cities if not exists
  const cityCount = await City.count();
  if (cityCount === 0) {
    const cities = [
      'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Amasya',
      'Ankara', 'Antalya', 'Artvin', 'Aydın', 'Balıkesir',
      'Bilecik', 'Bingöl', 'Bitlis', 'Bolu', 'Burdur',
      'Bursa', 'Çanakkale', 'Çankırı', 'Çorum', 'Denizli',
      'Diyarbakır', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum',
      'Eskişehir', 'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkari',
      'Hatay', 'Isparta', 'Mersin', 'İstanbul', 'İzmir',
      'Kars', 'Kastamonu', 'Kayseri', 'Kırklareli', 'Kırşehir',
      'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa',
      'Kahramanmaraş', 'Mardin', 'Muğla', 'Muş', 'Nevşehir',
      'Niğde', 'Ordu', 'Rize', 'Sakarya', 'Samsun',
      'Siirt', 'Sinop', 'Sivas', 'Tekirdağ', 'Tokat',
      'Trabzon', 'Tunceli', 'Şanlıurfa', 'Uşak', 'Van',
      'Yozgat', 'Zonguldak', 'Aksaray', 'Bayburt', 'Karaman',
      'Kırıkkale', 'Batman', 'Şırnak', 'Bartın', 'Ardahan',
      'Iğdır', 'Yalova', 'Karabük', 'Kilis', 'Osmaniye', 'Düzce'
    ];
    await City.bulkCreate(cities.map(name => ({ city_name: name })));
    console.log('✅ 81 cities seeded successfully!');
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
  });
}).catch(err => {
  console.error('❌ Database connection error:', err);
});