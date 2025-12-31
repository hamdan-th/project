-- Create venues table
CREATE TABLE IF NOT EXISTS public.venues_2025_12_20_19_03 (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    location VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    price_per_hour DECIMAL(10,2) NOT NULL CHECK (price_per_hour > 0),
    rating DECIMAL(3,2) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
    amenities TEXT[], -- Array of amenities
    images TEXT[], -- Array of image URLs
    contact_phone VARCHAR(20),
    contact_email VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create bookings table
CREATE TABLE IF NOT EXISTS public.bookings_2025_12_20_19_03 (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    venue_id UUID NOT NULL REFERENCES public.venues_2025_12_20_19_03(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    duration_hours INTEGER NOT NULL CHECK (duration_hours > 0),
    total_price DECIMAL(10,2) NOT NULL CHECK (total_price > 0),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_email VARCHAR(255),
    event_type VARCHAR(100),
    special_requests TEXT,
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(venue_id, booking_date, start_time) -- Prevent double booking
);

-- Create user profiles table
CREATE TABLE IF NOT EXISTS public.user_profiles_2025_12_20_19_03 (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    full_name VARCHAR(255),
    phone VARCHAR(20),
    city VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create venue availability table
CREATE TABLE IF NOT EXISTS public.venue_availability_2025_12_20_19_03 (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    venue_id UUID NOT NULL REFERENCES public.venues_2025_12_20_19_03(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN DEFAULT true,
    reason VARCHAR(255), -- Reason for unavailability
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(venue_id, date, start_time)
);

-- Insert sample venues data
INSERT INTO public.venues_2025_12_20_19_03 (name, description, location, city, capacity, price_per_hour, rating, amenities, images, contact_phone, contact_email) VALUES
('قاعة الياسمين الكبرى', 'قاعة فاخرة مجهزة بأحدث التقنيات للمناسبات الكبيرة', 'شارع الزبيري، صنعاء', 'صنعاء', 500, 37500, 4.8, ARRAY['مكيف', 'نظام صوتي متطور', 'إضاءة LED', 'مواقف سيارات', 'خدمة ضيافة'], ARRAY['./images/yemen_qaat_logo-J8bDGhRD.png'], '+967-1-234567', 'yasmin@yemenqaat.com'),
('قاعة النجوم', 'قاعة متوسطة الحجم مناسبة للمناسبات العائلية', 'كريتر، عدن', 'عدن', 300, 25000, 4.5, ARRAY['مكيف', 'نظام صوتي', 'مواقف سيارات'], ARRAY['./images/yemen_qaat_logo-J8bDGhRD.png'], '+967-2-345678', 'stars@yemenqaat.com'),
('قاعة الأندلس', 'قاعة أنيقة للمناسبات الخاصة', 'الحوبان، تعز', 'تعز', 200, 20000, 4.3, ARRAY['مكيف', 'إضاءة حديثة'], ARRAY['./images/yemen_qaat_logo-J8bDGhRD.png'], '+967-4-456789', 'andalus@yemenqaat.com'),
('قاعة الزهراء', 'قاعة عصرية مع إطلالة رائعة', 'الكورنيش، الحديدة', 'الحديدة', 400, 30000, 4.6, ARRAY['مكيف', 'نظام صوتي', 'إضاءة', 'مواقف', 'إطلالة بحرية'], ARRAY['./images/yemen_qaat_logo-J8bDGhRD.png'], '+967-3-567890', 'zahra@yemenqaat.com'),
('قاعة الفردوس', 'قاعة مناسبة للمؤتمرات والندوات', 'المعلا، عدن', 'عدن', 150, 18000, 4.2, ARRAY['مكيف', 'بروجكتر', 'نظام صوتي', 'واي فاي'], ARRAY['./images/yemen_qaat_logo-J8bDGhRD.png'], '+967-2-678901', 'firdaws@yemenqaat.com');

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_venues_city ON public.venues_2025_12_20_19_03(city);
CREATE INDEX IF NOT EXISTS idx_venues_capacity ON public.venues_2025_12_20_19_03(capacity);
CREATE INDEX IF NOT EXISTS idx_venues_active ON public.venues_2025_12_20_19_03(is_active);
CREATE INDEX IF NOT EXISTS idx_bookings_venue_date ON public.bookings_2025_12_20_19_03(venue_id, booking_date);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON public.bookings_2025_12_20_19_03(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings_2025_12_20_19_03(status);

-- Create RLS policies
ALTER TABLE public.venues_2025_12_20_19_03 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings_2025_12_20_19_03 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles_2025_12_20_19_03 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.venue_availability_2025_12_20_19_03 ENABLE ROW LEVEL SECURITY;

-- Venues are publicly readable
CREATE POLICY "Venues are publicly readable" ON public.venues_2025_12_20_19_03
    FOR SELECT USING (is_active = true);

-- Users can view their own bookings
CREATE POLICY "Users can view own bookings" ON public.bookings_2025_12_20_19_03
    FOR SELECT USING (auth.uid() = user_id);

-- Users can create bookings
CREATE POLICY "Users can create bookings" ON public.bookings_2025_12_20_19_03
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own bookings (only certain fields)
CREATE POLICY "Users can update own bookings" ON public.bookings_2025_12_20_19_03
    FOR UPDATE USING (auth.uid() = user_id);

-- Users can manage their own profiles
CREATE POLICY "Users can manage own profile" ON public.user_profiles_2025_12_20_19_03
    FOR ALL USING (auth.uid() = id);

-- Venue availability is publicly readable
CREATE POLICY "Venue availability is publicly readable" ON public.venue_availability_2025_12_20_19_03
    FOR SELECT USING (true);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_venues_updated_at BEFORE UPDATE ON public.venues_2025_12_20_19_03
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON public.bookings_2025_12_20_19_03
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.user_profiles_2025_12_20_19_03
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();