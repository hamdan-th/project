# 📖 Yemen Qaa'at Booking System - Complete User Guide

## 🎯 **System Overview**

Yemen Qaa'at is a comprehensive venue booking system designed for the Yemeni market, supporting Arabic language and local business practices.

### **System Features:**
- 🏢 Venue management and browsing
- 📅 Real-time booking system
- 👥 Multi-user role management
- 💳 Payment tracking
- 📊 Analytics and reporting
- 🔒 Secure authentication
- 📱 Mobile-responsive design

---

## 👥 **User Types & Access Levels**

### 1. **🌐 Public Users (No Registration)**
**Access:** Anyone can browse without creating an account

**Features Available:**
- Browse all active venues
- View venue details (photos, amenities, pricing)
- Search and filter venues by location, capacity, price
- View contact information
- See venue ratings and reviews

**Limitations:**
- Cannot make bookings
- Cannot save favorites
- No booking history

### 2. **👤 Registered Clients**
**Access:** Users who create an account

**Registration Requirements:**
- Full name
- Email address
- Phone number
- Password

**Features Available:**
- All public user features
- Create and manage bookings
- View booking history and status
- Update profile information
- Cancel bookings (within policy)
- Receive booking confirmations via email

**Booking Process:**
1. Browse venues
2. Select desired venue
3. Choose date and time
4. Fill booking details
5. Submit booking request
6. Wait for admin confirmation
7. Receive confirmation notification

### 3. **🔧 Admin Users**
**Access:** System administrators only

**Admin Credentials:**
- **Email:** admin@yemenqaat.com
- **Password:** YemenQaat2025!
- **Admin Panel URL:** `/admin`

**Features Available:**
- All client features
- Venue management (CRUD operations)
- Booking management and approval
- User management
- System analytics
- Revenue tracking
- Venue availability management

---

## 🚀 **Getting Started Guide**

### **For Public Users:**
1. Visit the website
2. Browse available venues
3. Use search and filters to find suitable venues
4. View venue details and contact information
5. Contact venue directly or register to book online

### **For Clients:**
1. **Registration:**
   - Click "تسجيل الدخول" (Login) button
   - Select "إنشاء حساب" (Create Account)
   - Fill in required information
   - Verify email address
   - Login to your account

2. **Making a Booking:**
   - Browse venues and select one
   - Click "احجز الآن" (Book Now)
   - Fill booking form:
     - Date and time
     - Duration (hours)
     - Event type
     - Special requests
   - Submit booking request
   - Wait for admin confirmation

3. **Managing Bookings:**
   - Go to "حجوزاتي" (My Bookings) tab
   - View all your bookings
   - Check booking status
   - Contact admin for changes

### **For Admins:**
1. **Login:**
   - Go to `/admin` URL
   - Use admin credentials
   - Access admin dashboard

2. **Venue Management:**
   - Add new venues with complete details
   - Edit existing venue information
   - Activate/deactivate venues
   - Upload venue photos
   - Set pricing and availability

3. **Booking Management:**
   - Review pending bookings
   - Approve or reject bookings
   - Update booking status
   - Contact customers
   - Track payments

4. **User Management:**
   - View all registered users
   - Monitor user activity
   - Handle user issues

---

## 💻 **Technical Setup Instructions**

### **Prerequisites:**
- Node.js (v16 or higher)
- Visual Studio Code
- Git
- Modern web browser

### **Local Development Setup:**

1. **Clone Repository:**
```bash
git clone <repository-url>
cd yemen-qaat-booking
```

2. **Install Dependencies:**
```bash
npm install
```

3. **Environment Configuration:**
Create `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL=https://foelqsbcbnsyolwijywn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZvZWxxc2JjYm5zeW9sd2lqeXduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYyNTU1MDUsImV4cCI6MjA4MTgzMTUwNX0.WrlSc2hTfVxDQs28oB2jOLE_WxnpVRn0V_D5X16VEu0
```

4. **Run Development Server:**
```bash
npm run dev
```

5. **Access Application:**
- Main site: `http://localhost:3000`
- Admin panel: `http://localhost:3000/admin`

### **Database Setup:**

The system uses Supabase as the backend. The database schema includes:

1. **venues_2025_12_20_19_03** - Venue information
2. **bookings_2025_12_20_19_03** - Booking records
3. **user_profiles_2025_12_20_19_03** - User profiles
4. **venue_availability_2025_12_20_19_03** - Availability tracking

### **Production Deployment:**

1. **Build Application:**
```bash
npm run build
```

2. **Deploy to Hosting Service:**
- Vercel (recommended)
- Netlify
- AWS Amplify
- Custom server

3. **Environment Variables:**
Set production environment variables in hosting platform

---

## 🔐 **Security Features**

### **Authentication:**
- JWT-based authentication via Supabase
- Email verification required
- Secure password requirements
- Session management

### **Authorization:**
- Role-based access control
- Row Level Security (RLS) policies
- API endpoint protection
- Admin-only routes

### **Data Protection:**
- Encrypted data transmission (HTTPS)
- Secure database connections
- Input validation and sanitization
- SQL injection prevention

---

## 📊 **Database Schema Details**

### **Venues Table:**
```sql
- id (UUID, Primary Key)
- name (VARCHAR, Required)
- description (TEXT)
- location (VARCHAR, Required)
- city (VARCHAR, Required)
- capacity (INTEGER, Required)
- price_per_hour (DECIMAL, Required)
- rating (DECIMAL, 0-5)
- amenities (TEXT ARRAY)
- images (TEXT ARRAY)
- contact_phone (VARCHAR)
- contact_email (VARCHAR)
- is_active (BOOLEAN, Default: true)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### **Bookings Table:**
```sql
- id (UUID, Primary Key)
- venue_id (UUID, Foreign Key)
- user_id (UUID, Foreign Key)
- booking_date (DATE, Required)
- start_time (TIME, Required)
- end_time (TIME, Required)
- duration_hours (INTEGER, Required)
- total_price (DECIMAL, Required)
- status (ENUM: pending, confirmed, cancelled, completed)
- customer_name (VARCHAR, Required)
- customer_phone (VARCHAR, Required)
- customer_email (VARCHAR)
- event_type (VARCHAR)
- special_requests (TEXT)
- payment_status (ENUM: pending, paid, refunded)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

---

## 🛠️ **API Endpoints**

### **Public Endpoints:**
- `GET /api/venues` - List all active venues
- `GET /api/venues/:id` - Get venue details

### **Authenticated Endpoints:**
- `POST /api/bookings` - Create new booking
- `GET /api/bookings/user` - Get user bookings
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Cancel booking

### **Admin Endpoints:**
- `GET /api/admin/bookings` - Get all bookings
- `PUT /api/admin/bookings/:id/status` - Update booking status
- `POST /api/admin/venues` - Create venue
- `PUT /api/admin/venues/:id` - Update venue
- `DELETE /api/admin/venues/:id` - Delete venue

---

## 🎨 **UI/UX Features**

### **Design Principles:**
- Arabic-first design (RTL support)
- Mobile-responsive layout
- Accessible color schemes
- Intuitive navigation
- Fast loading times

### **User Experience:**
- Simple booking process
- Clear status indicators
- Real-time updates
- Error handling with user-friendly messages
- Loading states and feedback

---

## 📱 **Mobile Compatibility**

The system is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones
- Various screen sizes

### **Mobile Features:**
- Touch-friendly interface
- Optimized forms
- Fast loading
- Offline capability (limited)

---

## 🔧 **Troubleshooting**

### **Common Issues:**

1. **Login Problems:**
   - Check email verification
   - Reset password if needed
   - Clear browser cache

2. **Booking Issues:**
   - Ensure venue is available
   - Check date/time conflicts
   - Verify all required fields

3. **Admin Access:**
   - Use correct admin credentials
   - Check URL path (/admin)
   - Verify admin permissions

### **Support Contact:**
- **Email:** support@yemenqaat.com
- **Phone:** +967-1-234567
- **Website:** www.yemenqaat.com

---

## 📈 **Future Enhancements**

### **Planned Features:**
- Payment gateway integration
- SMS notifications
- Advanced reporting
- Mobile app
- Multi-language support
- Venue reviews and ratings
- Automated pricing
- Calendar integration

---

## 📄 **License & Terms**

This system is proprietary software for Yemen Qaa'at booking platform. All rights reserved.

### **Usage Terms:**
- For authorized users only
- No unauthorized distribution
- Data privacy compliance
- Regular security updates

---

**Last Updated:** December 20, 2025
**Version:** 1.0.0
**Support:** Available 24/7